import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { MessageService } from '../services/message.service';
import { asyncHandler, AppError } from '../middlewares/errorHandler';

export class MessageController {
  private messageService: MessageService;

  constructor() {
    this.messageService = new MessageService();
  }

  /**
   * @swagger
   * /api/v1/messages/send:
   *   post:
   *     summary: Send a message (HTTP fallback)
   *     tags: [Messages]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - recipientId
   *               - content
   *             properties:
   *               recipientId:
   *                 type: string
   *               content:
   *                 type: string
   *     responses:
   *       201:
   *         description: Message sent successfully
   */
  sendMessage = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { recipientId, content } = req.body;

      const message = await this.messageService.sendMessage(
        req.user.id,
        recipientId,
        content
      );

      res.status(201).json({
        success: true,
        data: message,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/messages/conversations:
   *   get:
   *     summary: Get user conversations
   *     tags: [Messages]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Conversations retrieved successfully
   */
  getConversations = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const conversations = await this.messageService.getConversations(
        req.user.id
      );

      res.status(200).json({
        success: true,
        data: conversations,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/messages/{conversationId}:
   *   get:
   *     summary: Get messages in a conversation
   *     tags: [Messages]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: conversationId
   *         required: true
   *         schema:
   *           type: string
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           default: 1
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           default: 50
   *     responses:
   *       200:
   *         description: Messages retrieved successfully
   */
  getMessages = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { conversationId } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;

      const messages = await this.messageService.getMessages(
        conversationId,
        req.user.id,
        page,
        limit
      );

      res.status(200).json({
        success: true,
        data: messages,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/messages/{messageId}/read:
   *   put:
   *     summary: Mark message as read
   *     tags: [Messages]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: messageId
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Message marked as read
   */
  markAsRead = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { messageId } = req.params;

      const message = await this.messageService.markAsRead(
        messageId,
        req.user.id
      );

      res.status(200).json({
        success: true,
        data: message,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/messages/conversation/{conversationId}/read:
   *   put:
   *     summary: Mark all messages in conversation as read
   *     tags: [Messages]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: conversationId
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: All messages marked as read
   */
  markConversationAsRead = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { conversationId } = req.params;

      await this.messageService.markConversationAsRead(
        conversationId,
        req.user.id
      );

      res.status(200).json({
        success: true,
        message: 'All messages marked as read',
      });
    }
  );
}
