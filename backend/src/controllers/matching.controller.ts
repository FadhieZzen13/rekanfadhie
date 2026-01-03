import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { MatchingService } from '../services/matching.service';
import { asyncHandler, AppError } from '../middlewares/errorHandler';

export class MatchingController {
  private matchingService: MatchingService;

  constructor() {
    this.matchingService = new MatchingService();
  }

  /**
   * @swagger
   * /api/v1/matching/recommend:
   *   post:
   *     summary: Get mentor recommendations for student
   *     tags: [Matching]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               skills:
   *                 type: array
   *                 items:
   *                   type: string
   *               budget:
   *                 type: object
   *                 properties:
   *                   min:
   *                     type: number
   *                   max:
   *                     type: number
   *               availability:
   *                 type: object
   *               experienceLevel:
   *                 type: string
   *               languages:
   *                 type: array
   *                 items:
   *                   type: string
   *     responses:
   *       200:
   *         description: Mentor recommendations retrieved successfully
   */
  getRecommendations = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      if (req.user.role !== 'STUDENT') {
        throw new AppError('Only students can get mentor recommendations', 403);
      }

      const preferences = req.body;

      const recommendations = await this.matchingService.getRecommendations(
        req.user.id,
        preferences
      );

      res.status(200).json({
        success: true,
        data: recommendations,
      });
    }
  );
}
