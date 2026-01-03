import { Router } from 'express';
import { MessageController } from '../controllers/message.controller';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();
const messageController = new MessageController();

/**
 * @swagger
 * tags:
 *   name: Messages
 *   description: Messaging system (HTTP fallback for Socket.IO)
 */

router.post('/send', authMiddleware, messageController.sendMessage);
router.get('/conversations', authMiddleware, messageController.getConversations);
router.get('/:conversationId', authMiddleware, messageController.getMessages);
router.put('/:messageId/read', authMiddleware, messageController.markAsRead);
router.put('/conversation/:conversationId/read', authMiddleware, messageController.markConversationAsRead);

export default router;
