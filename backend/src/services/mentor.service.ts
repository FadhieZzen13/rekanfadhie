import prisma from '../config/database';
import { cacheService } from '../config/redis';
import { AppError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';

interface MentorFilters {
  page: number;
  limit: number;
  skills?: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  isVerified?: boolean;
}

interface UpdateMentorData {
  expertise?: string[];
  hourlyRate?: number;
  yearsExperience?: number;
  linkedinUrl?: string;
  portfolioUrl?: string;
  languages?: string[];
  education?: any;
  certifications?: any;
}

export class MentorService {
  async getMentors(filters: MentorFilters) {
    const { page, limit, skills, minPrice, maxPrice, minRating, isVerified } = filters;
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {
      isVerified: isVerified !== undefined ? isVerified : undefined,
    };

    if (skills && skills.length > 0) {
      where.expertise = {
        hasSome: skills,
      };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.hourlyRate = {};
      if (minPrice !== undefined) where.hourlyRate.gte = minPrice;
      if (maxPrice !== undefined) where.hourlyRate.lte = maxPrice;
    }

    if (minRating !== undefined) {
      where.rating = {
        gte: minRating,
      };
    }

    // Check cache
    const cacheKey = `mentors:${JSON.stringify({ page, limit, ...where })}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) {
      logger.debug('Mentors cache hit');
      return cached;
    }

    // Query database
    const [mentors, total] = await Promise.all([
      prisma.mentor.findMany({
        where,
        skip,
        take: limit,
        orderBy: [
          { rating: 'desc' },
          { totalReviews: 'desc' },
        ],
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
      }),
      prisma.mentor.count({ where }),
    ]);

    const result = {
      mentors: mentors.map(mentor => ({
        id: mentor.id,
        userId: mentor.userId,
        expertise: mentor.expertise,
        hourlyRate: mentor.hourlyRate,
        currency: mentor.currency,
        yearsExperience: mentor.yearsExperience,
        rating: mentor.rating,
        totalReviews: mentor.totalReviews,
        totalSessions: mentor.totalSessions,
        isVerified: mentor.isVerified,
        languages: mentor.languages,
        responseTime: mentor.responseTime,
        profile: mentor.user.profile,
      })),
      total,
    };

    // Cache for 10 minutes
    await cacheService.set(cacheKey, result, 600);

    return result;
  }

  async getMentorById(mentorId: string) {
    // Check cache
    const cacheKey = `mentor:${mentorId}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) {
      return cached;
    }

    // Query database
    const mentor = await prisma.mentor.findUnique({
      where: { id: mentorId },
      include: {
        user: {
          include: {
            profile: true,
            feedbackReceived: {
              where: { isPublic: true },
              orderBy: { createdAt: 'desc' },
              take: 10,
              include: {
                student: {
                  select: {
                    profile: {
                      select: {
                        fullName: true,
                        avatarUrl: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!mentor) {
      throw new AppError('Mentor not found', 404);
    }

    const result = {
      id: mentor.id,
      userId: mentor.userId,
      expertise: mentor.expertise,
      hourlyRate: mentor.hourlyRate,
      currency: mentor.currency,
      yearsExperience: mentor.yearsExperience,
      availability: mentor.availability,
      rating: mentor.rating,
      totalReviews: mentor.totalReviews,
      totalSessions: mentor.totalSessions,
      isVerified: mentor.isVerified,
      linkedinUrl: mentor.linkedinUrl,
      portfolioUrl: mentor.portfolioUrl,
      education: mentor.education,
      certifications: mentor.certifications,
      languages: mentor.languages,
      responseTime: mentor.responseTime,
      profile: mentor.user.profile,
      reviews: mentor.user.feedbackReceived.map(feedback => ({
        id: feedback.id,
        rating: feedback.rating,
        comment: feedback.comment,
        createdAt: feedback.createdAt,
        student: feedback.student.profile,
      })),
    };

    // Cache for 30 minutes
    await cacheService.set(cacheKey, result, 1800);

    return result;
  }

  async updateMentorProfile(userId: string, data: UpdateMentorData) {
    // Verify user is a mentor
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { mentor: true },
    });

    if (!user || !user.mentor) {
      throw new AppError('Mentor profile not found', 404);
    }

    // Update mentor profile
    const updatedMentor = await prisma.mentor.update({
      where: { userId },
      data: {
        ...(data.expertise && { expertise: data.expertise }),
        ...(data.hourlyRate && { hourlyRate: data.hourlyRate }),
        ...(data.yearsExperience !== undefined && { yearsExperience: data.yearsExperience }),
        ...(data.linkedinUrl && { linkedinUrl: data.linkedinUrl }),
        ...(data.portfolioUrl && { portfolioUrl: data.portfolioUrl }),
        ...(data.languages && { languages: data.languages }),
        ...(data.education && { education: data.education }),
        ...(data.certifications && { certifications: data.certifications }),
      },
    });

    // Invalidate caches
    await cacheService.delPattern('mentors:*');
    await cacheService.del(`mentor:${updatedMentor.id}`);
    await cacheService.del(`user:${userId}`);

    logger.info(`Mentor profile updated for user ${userId}`);

    return updatedMentor;
  }

  async updateAvailability(userId: string, availability: any) {
    const updatedMentor = await prisma.mentor.update({
      where: { userId },
      data: { availability },
    });

    // Invalidate caches
    await cacheService.del(`mentor:${updatedMentor.id}`);
    await cacheService.del(`user:${userId}`);

    logger.info(`Availability updated for mentor ${userId}`);

    return updatedMentor;
  }

  async verifyMentor(mentorId: string) {
    const mentor = await prisma.mentor.findUnique({
      where: { id: mentorId },
    });

    if (!mentor) {
      throw new AppError('Mentor not found', 404);
    }

    await prisma.mentor.update({
      where: { id: mentorId },
      data: {
        isVerified: true,
        verifiedAt: new Date(),
      },
    });

    // Invalidate caches
    await cacheService.delPattern('mentors:*');
    await cacheService.del(`mentor:${mentorId}`);

    // Create notification for mentor
    await prisma.notification.create({
      data: {
        userId: mentor.userId,
        type: 'mentor_verified',
        title: 'Congratulations!',
        message: 'Your mentor profile has been verified.',
      },
    });

    logger.info(`Mentor ${mentorId} verified`);
  }
}
