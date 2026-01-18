import prisma from '../config/database';
import { cacheService } from '../config/redis';
import { AppError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

interface MatchingPreferences {
  skills?: string[];
  availability?: any;
  experienceLevel?: string;
  languages?: string[];
  // Onboarding data for enhanced matching
  faculty?: string;
  interests?: string[];
  challenges?: string[];
  personality?: string;
  commStyle?: string;
  availableDays?: string[];
  timeSlots?: string[];
}

export class MatchingService {
  async getRecommendations(userId: string, preferences: MatchingPreferences, isMentor: boolean = false) {
    // First, try to get user's onboarding data from profile
    const userProfile = await prisma.profile.findFirst({
      where: { userId: userId },
    }) as any; // Type assertion for extended fields

    // Merge onboarding data with passed preferences
    const enhancedPreferences: MatchingPreferences = {
      ...preferences,
      faculty: preferences.faculty || userProfile?.faculty || undefined,
      interests: preferences.interests || userProfile?.interests || [],
      challenges: preferences.challenges || userProfile?.challenges || [],
      personality: preferences.personality || userProfile?.personality || undefined,
      commStyle: preferences.commStyle || userProfile?.commStyle || undefined,
      availableDays: preferences.availableDays || userProfile?.availableDays || [],
      timeSlots: preferences.timeSlots || userProfile?.timeSlots || [],
      skills: preferences.skills || userProfile?.interests || [],
    };

    // Store preferences
    await this.savePreferences(userId, enhancedPreferences);

    if (isMentor) {
      // Mentor looking for mentees
      return this.getMenteeRecommendations(userId, enhancedPreferences);
    } else {
      // Student looking for mentors
      return this.getMentorRecommendations(userId, enhancedPreferences);
    }
  }

  private async getMentorRecommendations(studentId: string, preferences: MatchingPreferences) {
    const mentors = await prisma.mentor.findMany({
      where: {
        isVerified: true,
        rating: { gte: 4.0 },
      },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
    });

    // Calculate match scores with sentiment analysis
    const mentorsWithScores = await Promise.all(mentors.map(async (mentor) => {
      const mentorProfile = mentor.user.profile as any;
      const score = await this.calculateMatchScore(mentor, mentorProfile, preferences);
      
      return {
        mentor: {
          id: mentor.id,
          userId: mentor.userId,
          expertise: mentor.expertise,
          yearsExperience: mentor.yearsExperience,
          rating: mentor.rating,
          totalReviews: mentor.totalReviews,
          languages: mentor.languages,
          profile: {
            fullName: mentorProfile?.fullName,
            bio: mentorProfile?.bio,
            avatarUrl: mentorProfile?.avatarUrl,
            location: mentorProfile?.location,
            faculty: mentorProfile?.faculty,
          },
        },
        matchScore: score.total,
        matchFactors: {
          skillsMatch: score.skillsMatch,
          facultyMatch: score.facultyMatch,
          interestsMatch: score.interestsMatch,
          personalityMatch: score.personalityMatch,
          languageMatch: score.languageMatch,
          ratingScore: score.ratingScore,
        },
      };
    }));

    // Sort by match score and return top 10
    const recommendations = mentorsWithScores
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 10);

    logger.info(`Generated ${recommendations.length} recommendations for student ${studentId}`);

    return recommendations;
  }

  private async getMenteeRecommendations(mentorId: string, preferences: MatchingPreferences) {
    // Get all verified students who have completed onboarding
    const students = await prisma.user.findMany({
      where: {
        role: 'STUDENT',
        isVerified: true,
        // profile: { isNot: null }, // Temporarily remove profile requirement
      },
      include: {
        profile: true,
      },
    });

    // Calculate match scores with sentiment analysis
    const studentsWithScores = await Promise.all(students.map(async (student) => {
      const studentProfile = student.profile as any;
      const score = await this.calculateMenteeMatchScore(student, studentProfile, preferences);
      
      return {
        mentor: {
          id: student.id,
          userId: student.id,
          expertise: studentProfile?.interests || [], // Use interests as expertise for students
          yearsExperience: 0, // Students don't have experience years
          rating: 0, // Students don't have ratings
          totalReviews: 0, // Students don't have reviews
          languages: ['English'], // Default language
          profile: {
            fullName: studentProfile?.fullName,
            bio: studentProfile?.bio,
            avatarUrl: studentProfile?.avatarUrl,
            location: studentProfile?.location,
            faculty: studentProfile?.faculty,
          },
        },
        matchScore: score.total,
        matchFactors: {
          skillsMatch: score.skillsMatch,
          facultyMatch: score.facultyMatch,
          interestsMatch: score.interestsMatch,
          personalityMatch: score.personalityMatch,
          languageMatch: score.languageMatch,
          ratingScore: score.ratingScore,
        },
      };
    }));

    // Sort by match score and return top 10
    const recommendations = studentsWithScores
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 10);

    logger.info(`Generated ${recommendations.length} recommendations for mentor ${mentorId}`);

    return recommendations;
  }

  private async calculateMatchScore(
    mentor: any, 
    mentorProfile: any,
    preferences: MatchingPreferences
  ): Promise<{
    total: number;
    skillsMatch: number;
    facultyMatch: number;
    interestsMatch: number;
    personalityMatch: number;
    languageMatch: number;
    ratingScore: number;
  }> {
    let totalScore = 0;
    let weights = 0;

    // Skills match (25% weight)
    const skillsScore = this.calculateSkillsMatch(mentor.expertise, preferences.skills || []);
    totalScore += skillsScore * 25;
    weights += 25;

    // Interests match (20% weight)
    const interestsScore = this.calculateSkillsMatch(mentor.expertise, preferences.interests || []);
    totalScore += interestsScore * 20;
    weights += 20;

    // Faculty match (15% weight)
    const facultyScore = this.calculateFacultyMatch(mentorProfile?.faculty, preferences.faculty);
    totalScore += facultyScore * 15;
    weights += 15;

    // Personality compatibility using sentiment analysis (25% weight)
    let personalityScore = 0.5; // Default neutral
    if (preferences.personality || preferences.challenges?.length) {
      personalityScore = await this.analyzePersonalityMatch(
        preferences.personality,
        preferences.challenges || [],
        preferences.commStyle,
        mentorProfile?.bio || '',
        mentor.expertise
      );
    }
    totalScore += personalityScore * 25;
    weights += 25;

    // Language match (5% weight)
    const languageScore = this.calculateLanguageMatch(mentor.languages, preferences.languages || []);
    totalScore += languageScore * 5;
    weights += 5;

    // Rating (10% weight)
    const ratingScore = mentor.rating / 5;
    totalScore += ratingScore * 10;
    weights += 10;

    // Normalize to 0-100
    const total = weights > 0 ? (totalScore / weights) * 100 : 0;

    return {
      total,
      skillsMatch: skillsScore,
      facultyMatch: facultyScore,
      interestsMatch: interestsScore,
      personalityMatch: personalityScore,
      languageMatch: languageScore,
      ratingScore,
    };
  }

  private async calculateMenteeMatchScore(
    student: any, 
    studentProfile: any,
    preferences: MatchingPreferences
  ): Promise<{
    total: number;
    skillsMatch: number;
    facultyMatch: number;
    interestsMatch: number;
    personalityMatch: number;
    languageMatch: number;
    ratingScore: number;
  }> {
    let totalScore = 0;
    let weights = 0;

    // Skills match (25% weight) - mentor's expertise vs student's interests
    const skillsScore = this.calculateSkillsMatch(preferences.skills || [], studentProfile?.interests || []);
    totalScore += skillsScore * 25;
    weights += 25;

    // Interests match (20% weight) - mentor's expertise vs student's interests
    const interestsScore = this.calculateSkillsMatch(preferences.skills || [], studentProfile?.interests || []);
    totalScore += interestsScore * 20;
    weights += 20;

    // Faculty match (15% weight)
    const facultyScore = this.calculateFacultyMatch(studentProfile?.faculty, preferences.faculty);
    totalScore += facultyScore * 15;
    weights += 15;

    // Personality compatibility using sentiment analysis (25% weight)
    let personalityScore = 0.5; // Default neutral
    if (preferences.personality || preferences.challenges?.length) {
      personalityScore = await this.analyzePersonalityMatch(
        preferences.personality,
        preferences.challenges || [],
        preferences.commStyle,
        studentProfile?.bio || '',
        preferences.skills || [] // Use mentor's expertise as skills
      );
    }
    totalScore += personalityScore * 25;
    weights += 25;

    // Language match (5% weight) - assume English for now
    const languageScore = 1.0; // Full match for English
    totalScore += languageScore * 5;
    weights += 5;

    // Rating (10% weight) - students don't have ratings, so use 0.8 as default
    const ratingScore = 0.8;
    totalScore += ratingScore * 10;
    weights += 10;

    // Normalize to 0-100
    const total = weights > 0 ? (totalScore / weights) * 100 : 0;

    return {
      total,
      skillsMatch: skillsScore,
      facultyMatch: facultyScore,
      interestsMatch: interestsScore,
      personalityMatch: personalityScore,
      languageMatch: languageScore,
      ratingScore,
    };
  }

  /**
   * Use Gemini AI to analyze personality compatibility between student and mentor
   * based on student's personality type, challenges, and communication style
   * compared to mentor's bio and expertise
   */
  private async analyzePersonalityMatch(
    studentPersonality: string | undefined,
    studentChallenges: string[],
    studentCommStyle: string | undefined,
    mentorBio: string,
    mentorExpertise: string[]
  ): Promise<number> {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `You are an AI analyzing mentor-student compatibility for a university mentoring platform.

Student Profile:
- Personality Type: ${studentPersonality || 'Not specified'}
- Challenges: ${studentChallenges.length > 0 ? studentChallenges.join(', ') : 'None specified'}
- Preferred Communication Style: ${studentCommStyle || 'Not specified'}

Mentor Profile:
- Bio: ${mentorBio || 'No bio available'}
- Expertise: ${mentorExpertise.join(', ')}

Analyze the compatibility between this student and mentor based on:
1. Whether the mentor's expertise aligns with the student's challenges
2. Whether the mentor's communication style (inferred from bio) matches the student's preference
3. Overall personality compatibility

Return ONLY a single number between 0.0 and 1.0 representing the compatibility score.
- 0.0-0.3: Poor match
- 0.4-0.6: Average match
- 0.7-0.8: Good match
- 0.9-1.0: Excellent match

Return ONLY the number, nothing else.`;

      const result = await model.generateContent(prompt);
      const response = result.response.text().trim();
      
      const score = parseFloat(response);
      if (isNaN(score) || score < 0 || score > 1) {
        logger.warn('Invalid personality match score from AI, using default', { response });
        return 0.5;
      }

      logger.debug('Personality match analysis completed', { 
        studentPersonality, 
        studentChallenges, 
        score 
      });

      return score;
    } catch (error) {
      logger.error('Failed to analyze personality match', { error });
      return 0.5; // Return neutral score on error
    }
  }

  private calculateFacultyMatch(mentorFaculty?: string | null, studentFaculty?: string): number {
    if (!studentFaculty || !mentorFaculty) return 0.5; // Neutral if no faculty data
    return mentorFaculty.toLowerCase() === studentFaculty.toLowerCase() ? 1 : 0.3;
  }

  private calculateSkillsMatch(mentorSkills: string[], studentSkills: string[]): number {
    if (studentSkills.length === 0) return 0.5; // Neutral if no skills

    const mentorSkillsLower = mentorSkills.map(s => s.toLowerCase());
    const studentSkillsLower = studentSkills.map(s => s.toLowerCase());

    // Calculate similarity with partial matching
    const intersection = studentSkillsLower.filter(skill =>
      mentorSkillsLower.some(ms => ms.includes(skill) || skill.includes(ms))
    );

    return intersection.length / studentSkills.length;
  }

  private calculateLanguageMatch(mentorLanguages: string[], studentLanguages: string[]): number {
    if (studentLanguages.length === 0) return 1;

    const mentorLanguagesLower = mentorLanguages.map(l => l.toLowerCase());
    const studentLanguagesLower = studentLanguages.map(l => l.toLowerCase());

    const matches = studentLanguagesLower.filter(lang =>
      mentorLanguagesLower.includes(lang)
    );

    return matches.length / studentLanguages.length;
  }

  private async savePreferences(studentId: string, preferences: MatchingPreferences) {
    await prisma.matchingPreference.upsert({
      where: { userId: studentId },
      update: {
        preferredSkills: preferences.skills || [],
        availability: preferences.availability || {
          days: preferences.availableDays || [],
          timeSlots: preferences.timeSlots || [],
        },
        preferredLanguages: preferences.languages || [],
        experienceLevel: preferences.experienceLevel,
        learningGoals: preferences.interests || [], // Use interests as learning goals
      },
      create: {
        userId: studentId,
        preferredSkills: preferences.skills || [],
        availability: preferences.availability || {
          days: preferences.availableDays || [],
          timeSlots: preferences.timeSlots || [],
        },
        preferredLanguages: preferences.languages || [],
        experienceLevel: preferences.experienceLevel,
        learningGoals: preferences.interests || [], // Use interests as learning goals
      },
    });

    logger.info(`Saved matching preferences for student ${studentId}`, {
      faculty: preferences.faculty,
      interests: preferences.interests,
      challenges: preferences.challenges,
      personality: preferences.personality,
    });
  }
}
