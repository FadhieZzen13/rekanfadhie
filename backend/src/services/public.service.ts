import prisma from '../config/database';
import { cacheService } from '../config/redis';
import { logger } from '../utils/logger';

export class PublicService {
  /**
   * Get public statistics for the landing page
   */
  async getPublicStats() {
    const cacheKey = 'public:stats';

    // Try to get from cache first
    const cached = await cacheService.get(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      // Get total counts
      const [totalUsers, totalMentors, totalBookings] = await Promise.all([
        prisma.user.count(),
        prisma.mentor.count({ where: { isVerified: true } }),
        prisma.booking.count({ where: { status: 'COMPLETED' } }),
      ]);

      // Calculate success rate (completed bookings / total bookings)
      const totalAllBookings = await prisma.booking.count();
      const successRate = totalAllBookings > 0 ? (totalBookings / totalAllBookings) * 100 : 0;

      const stats = {
        totalUsers,
        totalMentors,
        totalSessions: totalBookings,
        successRate: Math.round(successRate * 100) / 100, // Round to 2 decimal places
        lastUpdated: new Date().toISOString(),
      };

      // Cache for 1 hour (3600 seconds)
      await cacheService.set(cacheKey, stats, 3600);

      return stats;
    } catch (error) {
      logger.error('Error fetching public stats:', error);
      throw error;
    }
  }

  /**
   * Get published testimonials for the landing page
   */
  async getTestimonials() {
    const cacheKey = 'public:testimonials';

    // Try to get from cache first
    const cached = await cacheService.get(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const testimonials = await prisma.testimonial.findMany({
        where: {
          isPublished: true,
        },
        select: {
          id: true,
          name: true,
          role: true,
          avatarUrl: true,
          content: true,
          rating: true,
          isVerified: true,
          createdAt: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      // Cache for 1 hour (3600 seconds)
      await cacheService.set(cacheKey, testimonials, 3600);

      return testimonials;
    } catch (error) {
      logger.error('Error fetching testimonials:', error);
      throw error;
    }
  }

  /**
   * Clear public stats cache (for cron job or admin use)
   */
  async clearStatsCache() {
    await cacheService.del('public:stats');
  }

  /**
   * Clear testimonials cache (for admin use when testimonials are updated)
   */
  async clearTestimonialsCache() {
    await cacheService.del('public:testimonials');
  }
}