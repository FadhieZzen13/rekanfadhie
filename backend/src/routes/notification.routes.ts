import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { authMiddleware } from '../middlewares/authMiddleware';
import rateLimit from 'express-rate-limit';

const router = Router();
const notificationController = new NotificationController();

// Rate limiter: 30 requests per minute
const notificationLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message:  {
    success: false,
    message: 'Too many requests, please try again later.',
  },
});

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: Notification management
 */

router.use(authMiddleware);
router.use(notificationLimiter);

router.get('/', notificationController.getNotifications);
router.get('/unread-count', notificationController.getUnreadCount);
router.put('/:id/read', notificationController.markAsRead);
router.put('/read-all', notificationController.markAllAsRead);
router.delete('/:id', notificationController.deleteNotification);

export default router;