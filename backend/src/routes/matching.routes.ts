import { Router } from 'express';
import { MatchingController } from '../controllers/matching.controller';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();
const matchingController = new MatchingController();

/**
 * @swagger
 * tags:
 *   name: Matching
 *   description: Mentor matching and recommendations
 */

// Protected endpoints
router.post('/recommend', authMiddleware, matchingController.getRecommendations);

export default router;