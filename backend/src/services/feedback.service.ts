import prisma from '../config/database';
import { cacheService } from '../config/redis';
import { AppError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';

export class FeedbackService {
  // Submit feedback for a completed booking
  async submitFeedback(
    bookingId: string,
    studentId: string,
    mentorId: string,
    rating: number,
    comment?:  string,
    isPublic:  boolean = true
  ) {
    // Verify booking exists and is COMPLETED
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { feedback: true },
    });

    if (!booking) {
      throw new AppError('Booking not found', 404);
    }

    if (booking.status !== 'COMPLETED') {
      throw new AppError('Can only submit feedback for completed bookings', 400);
    }

    if (booking.studentId !== studentId) {
      throw new AppError('You can only submit feedback for your own bookings', 403);
    }

    // Check for duplicate feedback
    if (booking.feedback) {
      throw new AppError('Feedback already submitted for this booking', 409);
    }

    // Create feedback and update mentor rating in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const feedback = await tx.feedback.create({
        data: {
          bookingId,
          studentId,
          mentorId,
          rating,
          comment,
          isPublic,
        },
        include: {
          student: { include: { profile: true } },
          mentor: { include: { profile: true } },
        },
      });

      // Update mentor rating
      await this.updateMentorRatingInTransaction(tx, mentorId);

      return feedback;
    });

    // Invalidate cache
    await Promise.all([
      cacheService.del(`mentor-feedback:${mentorId}`),
      cacheService.del(`student-feedback:${studentId}`),
    ]);

    logger.info(`Feedback submitted for booking ${bookingId} by student ${studentId}`);

    return result;
  }

  // Get public feedback for a mentor (with pagination and caching)
  async getMentorFeedback(mentorId: string, page: number = 1, limit: number = 10) {
    const cacheKey = `mentor-feedback:${mentorId}: ${page}:${limit}`;
    const cached = await cacheService.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const skip = (page - 1) * limit;

    const [feedbacks, total] = await Promise.all([
      prisma.feedback.findMany({
        where: {
          mentorId,
          isPublic: true,
          isReported: false,
        },
        include: {
          student: {
            include: { profile: { select: { fullName: true, avatarUrl: true } } },
          },
          booking: { select: { topic: true, sessionDate: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.feedback. count({
        where: { mentorId, isPublic:  true, isReported: false },
      }),
    ]);

    const result = {
      feedbacks,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };

    // Cache for 5 minutes
    await cacheService.set(cacheKey, JSON.stringify(result), 300);

    return result;
  }

  // Get student's own feedback (with pagination)
  async getStudentFeedback(studentId: string, page: number = 1, limit:  number = 10) {
    const skip = (page - 1) * limit;

    const [feedbacks, total] = await Promise.all([
      prisma.feedback. findMany({
        where: { studentId },
        include: {
          mentor: {
            include: { profile: { select: { fullName: true, avatarUrl: true } } },
          },
          booking: { select: { topic: true, sessionDate: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.feedback.count({ where: { studentId } }),
    ]);

    return {
      feedbacks,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  // Update feedback (only owner, within 7 days)
  async updateFeedback(
    feedbackId: string,
    userId: string,
    updates: { rating?: number; comment?: string; isPublic?: boolean }
  ) {
    const feedback = await prisma.feedback.findUnique({
      where: { id:  feedbackId },
    });

    if (!feedback) {
      throw new AppError('Feedback not found', 404);
    }

    if (feedback. studentId !== userId) {
      throw new AppError('You can only update your own feedback', 403);
    }

    // Check if within 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    if (feedback.createdAt < sevenDaysAgo) {
      throw new AppError('Cannot update feedback after 7 days', 400);
    }

    const updatedFeedback = await prisma.feedback.update({
      where: { id: feedbackId },
      data: updates,
    });

    // Recalculate mentor rating if rating changed
    if (updates.rating !== undefined) {
      await this.calculateMentorRating(feedback.mentorId);
    }

    // Invalidate cache
    await cacheService.del(`mentor-feedback:${feedback.mentorId}`);

    logger.info(`Feedback ${feedbackId} updated by user ${userId}`);

    return updatedFeedback;
  }

  // Report feedback
  async reportFeedback(feedbackId: string, userId: string, reportReason: string) {
    const feedback = await prisma.feedback.findUnique({
      where: { id: feedbackId },
    });

    if (!feedback) {
      throw new AppError('Feedback not found', 404);
    }

    const updatedFeedback = await prisma.feedback.update({
      where: { id: feedbackId },
      data: {
        isReported: true,
        reportReason,
      },
    });

    // Invalidate cache
    await cacheService.del(`mentor-feedback:${feedback.mentorId}`);

    logger.info(`Feedback ${feedbackId} reported by user ${userId}:  ${reportReason}`);

    return updatedFeedback;
  }

  // Calculate and update mentor rating
  async calculateMentorRating(mentorId: string) {
    const aggregation = await prisma.feedback.aggregate({
      where: { mentorId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    const avgRating = aggregation._avg. rating || 0;
    const totalReviews = aggregation._count. rating || 0;

    await prisma.user.update({
      where: { id: mentorId },
      data: {
        mentor: {
          update: {
            rating: Math.round(avgRating * 10) / 10,
            totalReviews,
          },
        },
      },
    });

    logger.info(`Updated mentor ${mentorId} rating to ${avgRating} (${totalReviews} reviews)`);
  }

  private async updateMentorRatingInTransaction(tx: any, mentorId: string) {
    const aggregation = await tx.feedback.aggregate({
      where: { mentorId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    const avgRating = aggregation._avg.rating || 0;
    const totalReviews = aggregation._count.rating || 0;

    await tx.mentor.update({
      where: { userId: mentorId },
      data: {
        rating: Math.round(avgRating * 10) / 10,
        totalReviews,
      },
    });
  }
}