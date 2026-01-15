import { Response, NextFunction } from 'express';
import { Request } from 'express';
import { PublicService } from '../services/public.service';
import { asyncHandler } from '../middlewares/errorHandler';

export class PublicController {
  private publicService: PublicService;

  constructor() {
    this.publicService = new PublicService();
  }

  /**
   * @swagger
   * /api/v1/stats/public:
   *   get:
   *     summary: Get public statistics for landing page
   *     tags: [Public]
   *     responses:
   *       200:
   *         description: Public statistics retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 data:
   *                   type: object
   *                   properties:
   *                     totalUsers:
   *                       type: integer
   *                       example: 1250
   *                     totalMentors:
   *                       type: integer
   *                       example: 85
   *                     totalSessions:
   *                       type: integer
   *                       example: 3200
   *                     successRate:
   *                       type: number
   *                       example: 94.5
   *                     lastUpdated:
   *                       type: string
   *                       format: date-time
   */
  getPublicStats = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const stats = await this.publicService.getPublicStats();

      res.status(200).json({
        success: true,
        data: stats,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/testimonials:
   *   get:
   *     summary: Get published testimonials for landing page
   *     tags: [Public]
   *     responses:
   *       200:
   *         description: Testimonials retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 data:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       id:
   *                         type: string
   *                       name:
   *                         type: string
   *                         example: "John Doe"
   *                       role:
   *                         type: string
   *                         example: "STUDENT"
   *                       avatarUrl:
   *                         type: string
   *                         nullable: true
   *                       content:
   *                         type: string
   *                       rating:
   *                         type: integer
   *                         example: 5
   *                       isVerified:
   *                         type: boolean
   *                         example: true
   *                       createdAt:
   *                         type: string
   *                         format: date-time
   */
  getTestimonials = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const testimonials = await this.publicService.getTestimonials();

      res.status(200).json({
        success: true,
        data: testimonials,
      });
    }
  );
}