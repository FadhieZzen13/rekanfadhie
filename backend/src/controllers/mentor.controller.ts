import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { MentorService } from '../services/mentor.service';
import { asyncHandler, AppError } from '../middlewares/errorHandler';

export class MentorController {
  private mentorService: MentorService;

  constructor() {
    this.mentorService = new MentorService();
  }

  /**
   * @swagger
   * /api/v1/mentors:
   *   get:
   *     summary: Get list of mentors with filters
   *     tags: [Mentors]
   *     parameters:
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *       - in: query
   *         name: skills
   *         schema:
   *           type: string
   *       - in: query
   *         name: minPrice
   *         schema:
   *           type: number
   *       - in: query
   *         name: maxPrice
   *         schema:
   *           type: number
   *       - in: query
   *         name: minRating
   *         schema:
   *           type: number
   *     responses:
   *       200:
   *         description: Mentors retrieved successfully
   */
  getMentors = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const skills = req.query.skills as string;
      const minPrice = req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined;
      const maxPrice = req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined;
      const minRating = req.query.minRating ? parseFloat(req.query.minRating as string) : undefined;
      const isVerified = req.query.isVerified === 'true';

      const result = await this.mentorService.getMentors({
        page,
        limit,
        skills: skills ? skills.split(',') : undefined,
        minPrice,
        maxPrice,
        minRating,
        isVerified,
      });

      res.status(200).json({
        success: true,
        data: result.mentors,
        pagination: {
          page,
          limit,
          total: result.total,
          totalPages: Math.ceil(result.total / limit),
        },
      });
    }
  );

  /**
   * @swagger
   * /api/v1/mentors/{id}:
   *   get:
   *     summary: Get detailed mentor profile
   *     tags: [Mentors]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Mentor profile retrieved successfully
   */
  getMentorById = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      const { id } = req.params;

      const mentor = await this.mentorService.getMentorById(id);

      res.status(200).json({
        success: true,
        data: mentor,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/mentors/profile:
   *   put:
   *     summary: Update mentor profile
   *     tags: [Mentors]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Mentor profile updated successfully
   */
  updateMentorProfile = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      if (req.user.role !== 'MENTOR') {
        throw new AppError('Only mentors can update mentor profile', 403);
      }

      const updatedMentor = await this.mentorService.updateMentorProfile(
        req.user.id,
        req.body
      );

      res.status(200).json({
        success: true,
        message: 'Mentor profile updated successfully',
        data: updatedMentor,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/mentors/availability:
   *   put:
   *     summary: Update mentor availability
   *     tags: [Mentors]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Availability updated successfully
   */
  updateAvailability = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      if (req.user.role !== 'MENTOR') {
        throw new AppError('Only mentors can update availability', 403);
      }

      const updatedMentor = await this.mentorService.updateAvailability(
        req.user.id,
        req.body.availability
      );

      res.status(200).json({
        success: true,
        message: 'Availability updated successfully',
        data: updatedMentor,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/mentors/verify:
   *   post:
   *     summary: Verify a mentor (Admin only)
   *     tags: [Mentors]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               mentorId:
   *                 type: string
   *     responses:
   *       200:
   *         description: Mentor verified successfully
   */
  verifyMentor = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      if (req.user.role !== 'ADMIN') {
        throw new AppError('Only admins can verify mentors', 403);
      }

      const { mentorId } = req.body;

      if (!mentorId) {
        throw new AppError('Mentor ID is required', 400);
      }

      await this.mentorService.verifyMentor(mentorId);

      res.status(200).json({
        success: true,
        message: 'Mentor verified successfully',
      });
    }
  );
}
