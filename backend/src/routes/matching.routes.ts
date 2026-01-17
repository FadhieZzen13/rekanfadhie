import { Router } from 'express';
import { FeedbackController } from '../controllers/feedback.controller';
import { authMiddleware } from '../middlewares/authMiddleware';
import { validate, createFeedbackSchema, updateFeedbackSchema } from '../utils/validation';
import rateLimit from 'express-rate-limit';

const router = Router();
const feedbackController = new FeedbackController();

// Rate limiter:  10 requests per minute
const feedbackLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: 'Too many feedback requests, please try again later.',
  },
});

/**
 * @swagger
 * tags:
 *   name:  Feedback
 *   description:  Feedback and rating management
 */

// Protected endpoints
router.post('/submit', authMiddleware, feedbackLimiter, validate(createFeedbackSchema), feedbackController.submitFeedback);
router.get('/student', authMiddleware, feedbackController.getStudentFeedback);
router.put('/:id', authMiddleware, validate(updateFeedbackSchema), feedbackController.updateFeedback);
router.post('/:id/report', authMiddleware, feedbackController.reportFeedback);

// Public endpoint
router.get('/mentor/:id', feedbackController.getMentorFeedback);

export default router;