import prisma from '../config/database';
import { cacheService } from '../config/redis';
import { AppError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';

interface MatchingPreferences {
  skills?: string[];
  budget?: {
    min: number;
    max: number;
  };
  availability?: any;
  experienceLevel?: string;
  languages?: string[];
}

export class MatchingService {
  async getRecommendations(studentId: string, preferences: MatchingPreferences) {
    // Store preferences
    await this.savePreferences(studentId, preferences);

    // Get all verified mentors
    const mentors = await prisma.mentor.findMany({
      where: {
        isVerified: true,
        rating: { gte: 4.0 },
        ...(preferences.budget && {
          hourlyRate: {
            gte: preferences.budget.min,
            lte: preferences.budget.max,
          },
        }),
      },
      include: {
        user: {
          include: {
            profile: {
              select: {
                fullName: true,
                bio: true,
                avatarUrl: true,
                location: true,
              },
            },
          },
        },
      },
    });

    // Calculate match scores
    const mentorsWithScores = mentors.map(mentor => {
      const score = this.calculateMatchScore(mentor, preferences);
      return {
        mentor: {
          id: mentor.id,
          userId: mentor.userId,
          expertise: mentor.expertise,
          hourlyRate: mentor.hourlyRate,
          currency: mentor.currency,
          yearsExperience: mentor.yearsExperience,
          rating: mentor.rating,
          totalReviews: mentor.totalReviews,
          languages: mentor.languages,
          profile: mentor.user.profile,
        },
        matchScore: score,
        matchFactors: {
          skillsMatch: this.calculateSkillsMatch(mentor.expertise, preferences.skills || []),
          priceCompatibility: this.calculatePriceCompatibility(mentor.hourlyRate, preferences.budget),
          languageMatch: this.calculateLanguageMatch(mentor.languages, preferences.languages || []),
          ratingScore: mentor.rating / 5,
        },
      };
    });

    // Sort by match score and return top 10
    const recommendations = mentorsWithScores
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 10);

    logger.info(`Generated ${recommendations.length} recommendations for student ${studentId}`);

    return recommendations;
  }

  private calculateMatchScore(mentor: any, preferences: MatchingPreferences): number {
    let totalScore = 0;
    let weights = 0;

    // Skills match (50% weight)
    if (preferences.skills && preferences.skills.length > 0) {
      const skillsScore = this.calculateSkillsMatch(mentor.expertise, preferences.skills);
      totalScore += skillsScore * 50;
      weights += 50;
    }

    // Price compatibility (15% weight)
    if (preferences.budget) {
      const priceScore = this.calculatePriceCompatibility(mentor.hourlyRate, preferences.budget);
      totalScore += priceScore * 15;
      weights += 15;
    }

    // Language match (10% weight)
    if (preferences.languages && preferences.languages.length > 0) {
      const languageScore = this.calculateLanguageMatch(mentor.languages, preferences.languages);
      totalScore += languageScore * 10;
      weights += 10;
    }

    // Rating (25% weight)
    const ratingScore = mentor.rating / 5;
    totalScore += ratingScore * 25;
    weights += 25;

    // Normalize to 0-100
    return weights > 0 ? totalScore / weights * 100 : 0;
  }

  private calculateSkillsMatch(mentorSkills: string[], studentSkills: string[]): number {
    if (studentSkills.length === 0) return 1;

    const mentorSkillsLower = mentorSkills.map(s => s.toLowerCase());
    const studentSkillsLower = studentSkills.map(s => s.toLowerCase());

    // Calculate cosine similarity
    const intersection = studentSkillsLower.filter(skill =>
      mentorSkillsLower.some(ms => ms.includes(skill) || skill.includes(ms))
    );

    return intersection.length / studentSkills.length;
  }

  private calculatePriceCompatibility(mentorRate: number, budget?: { min: number; max: number }): number {
    if (!budget) return 1;

    if (mentorRate < budget.min) {
      // Mentor is cheaper than minimum - still good
      return 0.9;
    } else if (mentorRate > budget.max) {
      // Mentor is more expensive - reduce score
      const overBudget = mentorRate - budget.max;
      const percentOver = overBudget / budget.max;
      return Math.max(0, 1 - percentOver);
    } else {
      // Within budget - perfect
      return 1;
    }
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
        budget: preferences.budget || {},
        availability: preferences.availability || {},
        preferredLanguages: preferences.languages || [],
        experienceLevel: preferences.experienceLevel,
      },
      create: {
        userId: studentId,
        preferredSkills: preferences.skills || [],
        budget: preferences.budget || {},
        availability: preferences.availability || {},
        preferredLanguages: preferences.languages || [],
        experienceLevel: preferences.experienceLevel,
      },
    });

    logger.info(`Saved matching preferences for student ${studentId}`);
  }
}
