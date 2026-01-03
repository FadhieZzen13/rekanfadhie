import { Router } from 'express';
import { MatchingController } from '../controllers/matching.controller';
import { authMiddleware } from '../middlewares/authMiddleware';
import { roleMiddleware } from '../middlewares/roleMiddleware';
import { validate } from '../utils/validation';
import { matchingRecommendationSchema } from '../utils/validation';

const router = Router();
const matchingController = new MatchingController();

/**
 * @swagger
 * tags:
 *   name: Matching
 *   description: Mentor-student matching
 */

router.post('/recommend', authMiddleware, roleMiddleware('STUDENT'), validate(matchingRecommendationSchema), matchingController.getRecommendations);

export default router;
