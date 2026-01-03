import prisma from '../config/database';
import { cacheService } from '../config/redis';
import { AppError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';

export class BookingService {
  async createBooking(
    studentId: string,
    mentorId: string,
    startTime: string,
    endTime: string,
    message?: string
  ) {
    // Verify mentor exists
    const mentor = await prisma.mentor.findUnique({
      where: { id: mentorId },
      include: { user: true },
    });

    if (!mentor) {
      throw new AppError('Mentor not found', 404);
    }

    if (!mentor.isVerified) {
      throw new AppError('Mentor is not verified yet', 400);
    }

    // Check for overlapping bookings
    const overlapping = await prisma.booking.findFirst({
      where: {
        mentorId,
        status: { in: ['PENDING', 'ACCEPTED'] },
        OR: [
          {
            startTime: { lte: new Date(startTime) },
            endTime: { gt: new Date(startTime) },
          },
          {
            startTime: { lt: new Date(endTime) },
            endTime: { gte: new Date(endTime) },
          },
        ],
      },
    });

    if (overlapping) {
      throw new AppError('Mentor is not available at this time', 409);
    }

    // Create booking
    const booking = await prisma.booking.create({
      data: {
        studentId,
        mentorId,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        message,
        status: 'PENDING',
      },
      include: {
        student: {
          include: {
            profile: true,
          },
        },
        mentor: {
          include: {
            user: {
              include: {
                profile: true,
              },
            },
          },
        },
      },
    });

    // Create notification for mentor
    await prisma.notification.create({
      data: {
        userId: mentor.userId,
        type: 'BOOKING_REQUEST',
        title: 'New Booking Request',
        message: `You have a new booking request from ${booking.student.profile?.fullName || 'a student'}`,
        link: `/mentor/bookings/${booking.id}`,
      },
    });

    // Invalidate cache
    await Promise.all([
      cacheService.del(`student-bookings:${studentId}`),
      cacheService.del(`mentor-bookings:${mentor.userId}`),
    ]);

    logger.info(`Booking created: ${booking.id} by student ${studentId} for mentor ${mentorId}`);

    return booking;
  }

  async getStudentBookings(studentId: string, status?: string) {
    const cacheKey = `student-bookings:${studentId}:${status || 'all'}`;
    const cached = await cacheService.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const bookings = await prisma.booking.findMany({
      where: {
        studentId,
        ...(status && { status: status as any }),
      },
      include: {
        mentor: {
          include: {
            user: {
              include: {
                profile: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    await cacheService.set(cacheKey, JSON.stringify(bookings), 300); // 5 minutes

    return bookings;
  }

  async getMentorBookings(userId: string, status?: string) {
    const cacheKey = `mentor-bookings:${userId}:${status || 'all'}`;
    const cached = await cacheService.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    // Get mentor by userId
    const mentor = await prisma.mentor.findUnique({
      where: { userId },
    });

    if (!mentor) {
      throw new AppError('Mentor profile not found', 404);
    }

    const bookings = await prisma.booking.findMany({
      where: {
        mentorId: mentor.id,
        ...(status && { status: status as any }),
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

    await cacheService.set(cacheKey, JSON.stringify(bookings), 300); // 5 minutes

    return bookings;
  }

  async acceptBooking(bookingId: string, mentorUserId: string, meetingLink?: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        mentor: true,
        student: {
          include: {
            profile: true,
          },
        },
      },
    });

    if (!booking) {
      throw new AppError('Booking not found', 404);
    }

    if (booking.mentor.userId !== mentorUserId) {
      throw new AppError('You are not authorized to accept this booking', 403);
    }

    if (booking.status !== 'PENDING') {
      throw new AppError('Booking is not in pending status', 400);
    }

    // Update booking
    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: 'ACCEPTED',
        meetingLink,
      },
      include: {
        student: {
          include: {
            profile: true,
          },
        },
        mentor: {
          include: {
            user: {
              include: {
                profile: true,
              },
            },
          },
        },
      },
    });

    // Create notification for student
    await prisma.notification.create({
      data: {
        userId: booking.studentId,
        type: 'BOOKING_ACCEPTED',
        title: 'Booking Accepted',
        message: `Your booking with ${booking.mentor.user.profile?.fullName || 'mentor'} has been accepted`,
        link: `/student/bookings/${bookingId}`,
      },
    });

    // Invalidate cache
    await this.invalidateBookingCache(booking.studentId, booking.mentor.userId);

    logger.info(`Booking ${bookingId} accepted by mentor ${mentorUserId}`);

    return updatedBooking;
  }

  async rejectBooking(bookingId: string, mentorUserId: string, reason?: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        mentor: true,
        student: {
          include: {
            profile: true,
          },
        },
      },
    });

    if (!booking) {
      throw new AppError('Booking not found', 404);
    }

    if (booking.mentor.userId !== mentorUserId) {
      throw new AppError('You are not authorized to reject this booking', 403);
    }

    if (booking.status !== 'PENDING') {
      throw new AppError('Booking is not in pending status', 400);
    }

    // Update booking
    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: 'REJECTED',
      },
      include: {
        student: {
          include: {
            profile: true,
          },
        },
        mentor: {
          include: {
            user: {
              include: {
                profile: true,
              },
            },
          },
        },
      },
    });

    // Create notification for student
    await prisma.notification.create({
      data: {
        userId: booking.studentId,
        type: 'BOOKING_REJECTED',
        title: 'Booking Rejected',
        message: reason || `Your booking with ${booking.mentor.user.profile?.fullName || 'mentor'} has been rejected`,
        link: `/student/bookings/${bookingId}`,
      },
    });

    // Invalidate cache
    await this.invalidateBookingCache(booking.studentId, booking.mentor.userId);

    logger.info(`Booking ${bookingId} rejected by mentor ${mentorUserId}`);

    return updatedBooking;
  }

  async completeBooking(bookingId: string, userId: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        mentor: true,
        student: {
          include: {
            profile: true,
          },
        },
      },
    });

    if (!booking) {
      throw new AppError('Booking not found', 404);
    }

    // Check authorization
    if (booking.studentId !== userId && booking.mentor.userId !== userId) {
      throw new AppError('You are not authorized to complete this booking', 403);
    }

    if (booking.status !== 'ACCEPTED') {
      throw new AppError('Only accepted bookings can be marked as completed', 400);
    }

    // Update booking
    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: 'COMPLETED',
      },
      include: {
        student: {
          include: {
            profile: true,
          },
        },
        mentor: {
          include: {
            user: {
              include: {
                profile: true,
              },
            },
          },
        },
      },
    });

    // Create notification for the other party
    const otherUserId = userId === booking.studentId ? booking.mentor.userId : booking.studentId;
    await prisma.notification.create({
      data: {
        userId: otherUserId,
        type: 'BOOKING_COMPLETED',
        title: 'Session Completed',
        message: `Your mentoring session has been marked as completed`,
        link: `/bookings/${bookingId}`,
      },
    });

    // Invalidate cache
    await this.invalidateBookingCache(booking.studentId, booking.mentor.userId);

    logger.info(`Booking ${bookingId} completed by user ${userId}`);

    return updatedBooking;
  }

  async cancelBooking(bookingId: string, userId: string, reason?: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        mentor: true,
        student: {
          include: {
            profile: true,
          },
        },
      },
    });

    if (!booking) {
      throw new AppError('Booking not found', 404);
    }

    // Check authorization
    if (booking.studentId !== userId && booking.mentor.userId !== userId) {
      throw new AppError('You are not authorized to cancel this booking', 403);
    }

    if (['COMPLETED', 'CANCELLED'].includes(booking.status)) {
      throw new AppError('Cannot cancel completed or already cancelled bookings', 400);
    }

    // Update booking
    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: 'CANCELLED',
      },
      include: {
        student: {
          include: {
            profile: true,
          },
        },
        mentor: {
          include: {
            user: {
              include: {
                profile: true,
              },
            },
          },
        },
      },
    });

    // Create notification for the other party
    const otherUserId = userId === booking.studentId ? booking.mentor.userId : booking.studentId;
    const cancellerName = userId === booking.studentId
      ? booking.student.profile?.fullName
      : booking.mentor.user.profile?.fullName;

    await prisma.notification.create({
      data: {
        userId: otherUserId,
        type: 'BOOKING_CANCELLED',
        title: 'Booking Cancelled',
        message: reason || `${cancellerName || 'User'} has cancelled the booking`,
        link: `/bookings/${bookingId}`,
      },
    });

    // Invalidate cache
    await this.invalidateBookingCache(booking.studentId, booking.mentor.userId);

    logger.info(`Booking ${bookingId} cancelled by user ${userId}`);

    return updatedBooking;
  }

  private async invalidateBookingCache(studentId: string, mentorUserId: string) {
    await Promise.all([
      cacheService.delPattern(`student-bookings:${studentId}:*`),
      cacheService.delPattern(`mentor-bookings:${mentorUserId}:*`),
    ]);
  }
}
