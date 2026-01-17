import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { NotificationService } from '../services/notification.service';
import { asyncHandler, AppError } from '../middlewares/errorHandler';

export class NotificationController {
  private notificationService: NotificationService;

  constructor() {
    this.notificationService = new NotificationService();
  }

  /**
   * @swagger
   * /api/v1/notifications:
   *   get: 
   *     summary: Get user notifications
   *     tags: [Notifications]
   *     security: 
   *       - bearerAuth:  []
   *     parameters: 
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           default: 1
   *       - in: query
   *         name: limit
   *         schema: 
   *           type: integer
   *           default: 20
   *       - in: query
   *         name: unreadOnly
   *         schema:
   *           type: boolean
   *           default: false
   *     responses:
   *       200:
   *         description: Notifications retrieved successfully
   */
  getNotifications = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req. user) {
        throw new AppError('Authentication required', 401);
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const unreadOnly = req.query.unreadOnly === 'true';

      const result = await this.notificationService.getNotifications(
        req.user.id,
        page,
        limit,
        unreadOnly
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/notifications/unread-count:
   *   get: 
   *     summary: Get unread notification count
   *     tags: [Notifications]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Unread count retrieved successfully
   */
  getUnreadCount = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const result = await this.notificationService. getUnreadCount(req.user.id);

      res.status(200).json({
        success: true,
        data: result,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/notifications/{id}/read:
   *   put: 
   *     summary: Mark notification as read
   *     tags: [Notifications]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in:  path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Notification marked as read
   */
  markAsRead = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { id } = req.params;

      const notification = await this.notificationService.markAsRead(
        id,
        req.user.id
      );

      res.status(200).json({
        success: true,
        message: 'Notification marked as read',
        data: notification,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/notifications/read-all:
   *   put:
   *     summary: Mark all notifications as read
   *     tags: [Notifications]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description:  All notifications marked as read
   */
  markAllAsRead = asyncHandler(
    async (req:  AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const result = await this.notificationService. markAllAsRead(req.user.id);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/notifications/{id}:
   *   delete:
   *     summary: Delete notification
   *     tags: [Notifications]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required:  true
   *         schema: 
   *           type: string
   *     responses:
   *       200:
   *         description:  Notification deleted successfully
   */
  deleteNotification = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { id } = req.params;

      const result = await this.notificationService. deleteNotification(
        id,
        req.user.id
      );

      res.status(200).json({
        success: true,
        message: result. message,
      });
    }
  );
}