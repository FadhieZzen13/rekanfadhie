import { Router } from 'express';
import { ChatbotController } from '../controllers/chatbot.controller';
import { authMiddleware } from '../middlewares/authMiddleware';
import { validate, chatbotQuerySchema } from '../utils/validation';
import rateLimit from 'express-rate-limit';

const router = Router();
const chatbotController = new ChatbotController();

// Rate limiter: 20 requests per hour (prevent API abuse)
const chatbotLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20,
  message:  {
    success: false,
    message: 'Too many chatbot requests, please try again later.',
  },
});

/**
 * @swagger
 * tags:
 *   name: Chatbot
 *   description: AI Campus Assistant
 */

router.use(authMiddleware);

router.post('/query', chatbotLimiter, validate(chatbotQuerySchema), chatbotController. query);
router.get('/history', chatbotController.getHistory);
router.delete('/history', chatbotController.clearHistory);

export default router;