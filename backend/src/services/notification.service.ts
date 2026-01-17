import prisma from '../config/database';
import { cacheService } from '../config/redis';
import { AppError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';

export class NotificationService {
  // Get paginated notifications
  async getNotifications(
    userId: string,
    page: number = 1,
    limit: number = 20,
    unreadOnly: boolean = false
  ) {
    const skip = (page - 1) * limit;

    const where = {
      userId,
      ...(unreadOnly && { isRead: false }),
    };

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.notification.count({ where }),
    ]);

    return {
      notifications,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  // Get unread count (with caching)
  async getUnreadCount(userId: string) {
    const cacheKey = `notification-unread: ${userId}`;
    const cached = await cacheService.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const count = await prisma.notification.count({
      where: { userId, isRead: false },
    });

    // Cache for 1 minute
    await cacheService.set(cacheKey, JSON.stringify({ count }), 60);

    return { count };
  }

  // Mark single notification as read
  async markAsRead(notificationId: string, userId: string) {
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new AppError('Notification not found', 404);
    }

    if (notification.userId !== userId) {
      throw new AppError('You can only mark your own notifications as read', 403);
    }

    const updated = await prisma.notification.update({
      where: { id: notificationId },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    // Invalidate cache
    await cacheService.del(`notification-unread:${userId}`);

    return updated;
  }

  // Mark all notifications as read
  async markAllAsRead(userId: string) {
    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    // Invalidate cache
    await cacheService.del(`notification-unread:${userId}`);

    logger.info(`All notifications marked as read for user ${userId}`);

    return { message: 'All notifications marked as read' };
  }

  // Delete notification
  async deleteNotification(notificationId: string, userId: string) {
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new AppError('Notification not found', 404);
    }

    if (notification.userId !== userId) {
      throw new AppError('You can only delete your own notifications', 403);
    }

    await prisma.notification.delete({
      where: { id: notificationId },
    });

    // Invalidate cache
    await cacheService.del(`notification-unread:${userId}`);

    logger.info(`Notification ${notificationId} deleted by user ${userId}`);

    return { message: 'Notification deleted successfully' };
  }

  // Create notification (helper for other services)
  async createNotification(
    userId: string,
    type: string,
    title: string,
    message: string,
    data?: any
  ) {
    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        data,
      },
    });

    // Invalidate cache
    await cacheService.del(`notification-unread:${userId}`);

    logger.info(`Notification created for user ${userId}: ${type}`);

    return notification;
  }
}