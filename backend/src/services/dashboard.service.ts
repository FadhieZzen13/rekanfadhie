import prisma from '../config/database';
import { cacheService } from '../config/redis';
import { AppError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';

export class DashboardService {
  async getStudentDashboard(studentId: string) {
    // Validate studentId
    if (!studentId) {
      throw new AppError('Student ID is required', 400);
    }

    const cacheKey = `student-dashboard:${studentId}`;
    const cached = await cacheService.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    // Get upcoming sessions
    const upcomingSessions = await prisma.booking.findMany({
      where: {
        studentId,
        status: 'ACCEPTED',
        sessionDate: {
          gte: new Date(),
        },
      },
      include: {
        mentor: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: {
        sessionDate: 'asc',
      },
      take: 5,
    });

    // Get session statistics
    const completedSessions = await prisma.booking.count({
      where: {
        studentId,
        status: 'COMPLETED',
      },
    });

    const totalHours = await prisma.booking.aggregate({
      where: {
        studentId,
        status: 'COMPLETED',
      },
      _sum: {
        duration: true,
      },
    });

    // Get recent activities (notifications)
    const recentActivities = await prisma.notification.findMany({
      where: {
        userId: studentId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10,
    });

    // Get mentor recommendations (only if studentId is valid)
    let preferences = null;
    if (studentId) {
      preferences = await prisma.matchingPreference.findUnique({
        where: { userId: studentId },
      });
    }

    let recommendations: any[] = [];
    if (preferences && preferences.preferredSkills.length > 0) {
      recommendations = await prisma.user.findMany({
        where: {
          role: 'MENTOR',
          mentor: {
            isVerified: true,
            expertise: {
              hasSome: preferences.preferredSkills,
            },
          },
        },
        include: {
          mentor: true,
          profile: true,
        },
        orderBy: {
          mentor: {
            rating: 'desc',
          },
        },
        take: 5,
      });
    }

    // Get current mentors
    const currentMentors = await prisma.booking.findMany({
      where: {
        studentId,
        status: { in: ['ACCEPTED', 'COMPLETED'] },
      },
      distinct: ['mentorId'],
      include: {
        mentor: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
      take: 5,
    });

    const dashboardData = {
      upcomingSessions,
      stats: {
        completedSessions,
        totalHours: Math.floor((totalHours._sum.duration || 0) / 60), // Convert minutes to hours
        currentMentors: currentMentors.length,
        pendingBookings: await prisma.booking.count({
          where: { studentId, status: 'PENDING' },
        }),
      },
      recommendations: recommendations.map(m => ({
        id: m.id,
        profile: m.profile,
        expertise: m.mentor?.expertise || [],
        hourlyRate: m.mentor?.hourlyRate || 0,
        currency: m.mentor?.currency || 'USD',
        rating: m.mentor?.rating || 0,
        totalReviews: m.mentor?.totalReviews || 0,
      })),
      recentActivities,
      currentMentors: currentMentors.map(b => b.mentor),
    };

    await cacheService.set(cacheKey, JSON.stringify(dashboardData), 300); // 5 minutes

    logger.info(`Student dashboard data retrieved for ${studentId}`);

    return dashboardData;
  }

  async getMentorDashboard(userId: string) {
    // Validate userId
    if (!userId) {
      throw new AppError('User ID is required', 400);
    }

    const cacheKey = `mentor-dashboard:${userId}`;
    const cached = await cacheService.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    // Get mentor profile
    const mentor = await prisma.mentor.findUnique({
      where: { userId },
    });

    if (!mentor) {
      throw new AppError('Mentor profile not found', 404);
    }

    // Get upcoming sessions
    const upcomingSessions = await prisma.booking.findMany({
      where: {
        mentorId: userId,
        status: 'ACCEPTED',
        sessionDate: {
          gte: new Date(),
        },
      },
      include: {
        student: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: {
        sessionDate: 'asc',
      },
      take: 5,
    });

    // Get session statistics
    const completedSessions = await prisma.booking.count({
      where: {
        mentorId: userId,
        status: 'COMPLETED',
      },
    });

    const totalEarnings = await prisma.booking.aggregate({
      where: {
        mentorId: userId,
        status: 'COMPLETED',
      },
      _sum: {
        price: true,
      },
    });

    // Calculate earnings
    const earningsAmount = totalEarnings._sum.price || 0;

    // Get pending booking requests
    const pendingRequests = await prisma.booking.findMany({
      where: {
        mentorId: userId,
        status: 'PENDING',
      },
      include: {
        student: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Get current students
    const currentStudents = await prisma.booking.findMany({
      where: {
        mentorId: userId,
        status: { in: ['ACCEPTED', 'COMPLETED'] },
      },
      distinct: ['studentId'],
      include: {
        student: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
      take: 10,
    });

    // Get recent activities (notifications)
    const recentActivities = await prisma.notification.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10,
    });

    // Get monthly stats (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyBookings = await prisma.booking.groupBy({
      by: ['createdAt'],
      where: {
        mentorId: userId,
        status: 'COMPLETED',
        createdAt: {
          gte: sixMonthsAgo,
        },
      },
      _count: {
        id: true,
      },
    });

    const dashboardData = {
      upcomingSessions,
      stats: {
        completedSessions,
        totalEarnings: earningsAmount,
        currency: mentor.currency,
        currentStudents: currentStudents.length,
        pendingRequests: pendingRequests.length,
        rating: mentor.rating,
        totalReviews: mentor.totalReviews,
      },
      pendingRequests: pendingRequests.map(b => ({
        id: b.id,
        student: b.student,
        sessionDate: b.sessionDate,
        duration: b.duration,
        topic: b.topic,
        description: b.description,
        createdAt: b.createdAt,
      })),
      currentStudents: await Promise.all(currentStudents.map(async b => {
        const totalSessions = await prisma.booking.count({
          where: {
            mentorId: userId,
            studentId: b.studentId,
            status: 'COMPLETED'
          }
        });
        return {
          student: b.student,
          totalSessions,
          lastSession: b.updatedAt,
        };
      })),
      recentActivities,
      monthlyStats: this.aggregateMonthlyStats(monthlyBookings),
    };

    await cacheService.set(cacheKey, JSON.stringify(dashboardData), 300); // 5 minutes

    logger.info(`Mentor dashboard data retrieved for ${userId}`);

    return dashboardData;
  }

  private aggregateMonthlyStats(bookings: any[]) {
    const monthMap = new Map<string, number>();

    bookings.forEach(booking => {
      const date = new Date(booking.createdAt);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthMap.set(monthKey, (monthMap.get(monthKey) || 0) + booking._count.id);
    });

    return Array.from(monthMap.entries())
      .map(([month, count]) => ({ month, sessions: count }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }
}
