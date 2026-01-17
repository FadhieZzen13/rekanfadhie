import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { ChatbotService } from '../services/chatbot.service';
import { asyncHandler, AppError } from '../middlewares/errorHandler';

export class ChatbotController {
  private chatbotService: ChatbotService;

  constructor() {
    this.chatbotService = new ChatbotService();
  }

  /**
   * @swagger
   * /api/v1/chatbot/query:
   *   post: 
   *     summary: Send message to AI chatbot
   *     tags:  [Chatbot]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema: 
   *             type: object
   *             required:
   *               - message
   *             properties:
   *               message:
   *                 type: string
   *                 maxLength: 1000
   *     responses:
   *       200:
   *         description: AI response generated successfully
   */
  query = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { message } = req.body;

      if (!message || message.trim().length === 0) {
        throw new AppError('Message is required', 400);
      }

      if (message.length > 1000) {
        throw new AppError('Message must be under 1000 characters', 400);
      }

      const response = await this.chatbotService.sendMessage(
        req.user.id,
        message
      );

      res.status(200).json({
        success: true,
        data: response,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/chatbot/history:
   *   get: 
   *     summary: Get chat history
   *     tags: [Chatbot]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name:  page
   *         schema: 
   *           type: integer
   *           default: 1
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           default:  20
   *     responses:
   *       200:
   *         description: Chat history retrieved successfully
   */
  getHistory = asyncHandler(
    async (req: AuthRequest, res:  Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req. query.limit as string) || 20;

      const result = await this.chatbotService.getHistory(
        req.user. id,
        page,
        limit
      );

      res.status(200).json({
        success: true,
        data:  result,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/chatbot/history: 
   *   delete:
   *     summary: Clear chat history
   *     tags:  [Chatbot]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Chat history cleared successfully
   */
  clearHistory = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req. user) {
        throw new AppError('Authentication required', 401);
      }

      const result = await this.chatbotService.clearHistory(req.user.id);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    }
  );
}