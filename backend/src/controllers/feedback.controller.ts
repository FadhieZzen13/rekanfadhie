import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { FeedbackService } from '../services/feedback.service';
import { asyncHandler, AppError } from '../middlewares/errorHandler';
import prisma from '../config/database';

export class FeedbackController {
  private feedbackService: FeedbackService;

  constructor() {
    this.feedbackService = new FeedbackService();
  }

  /**
   * @swagger
   * /api/v1/feedback/submit:
   *   post: 
   *     summary: Submit feedback for a completed booking
   *     tags: [Feedback]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required:  true
   *       content: 
   *         application/json: 
   *           schema:
   *             type: object
   *             required:
   *               - bookingId
   *               - rating
   *             properties:
   *               bookingId:
   *                 type: string
   *               rating:
   *                 type: integer
   *                 minimum: 1
   *                 maximum: 5
   *               comment:
   *                 type: string
   *               isPublic:
   *                 type: boolean
   *     responses:
   *       201:
   *         description:  Feedback submitted successfully
   */
  submitFeedback = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { bookingId, rating, comment, isPublic } = req.body;

      // Get mentor ID from booking
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
      });

      if (!booking) {
        throw new AppError('Booking not found', 404);
      }

      const feedback = await this.feedbackService. submitFeedback(
        bookingId,
        req.user.id,
        booking.mentorId,
        rating,
        comment,
        isPublic
      );

      res.status(201).json({
        success: true,
        message: 'Feedback submitted successfully',
        data: feedback,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/feedback/mentor/{id}:
   *   get: 
   *     summary: Get public feedback for a mentor
   *     tags: [Feedback]
   *     parameters:
   *       - in:  path
   *         name: id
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
   *           default: 10
   *     responses:
   *       200:
   *         description:  Mentor feedback retrieved successfully
   */
  getMentorFeedback = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      const { id } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req. query.limit as string) || 10;

      const result = await this.feedbackService. getMentorFeedback(id, page, limit);

      res.status(200).json({
        success: true,
        data: result,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/feedback/student: 
   *   get:
   *     summary: Get student's own feedback
   *     tags: [Feedback]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in:  query
   *         name: page
   *         schema:
   *           type: integer
   *           default: 1
   *       - in: query
   *         name: limit
   *         schema:
   *           type:  integer
   *           default: 10
   *     responses: 
   *       200:
   *         description: Student feedback retrieved successfully
   */
  getStudentFeedback = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req. query.limit as string) || 10;

      const result = await this.feedbackService.getStudentFeedback(
        req.user.id,
        page,
        limit
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/feedback/{id}:
   *   put:
   *     summary: Update feedback (owner only, within 7 days)
   *     tags: [Feedback]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type:  string
   *     requestBody:
   *       content:
   *         application/json:
   *           schema: 
   *             type: object
   *             properties:
   *               rating:
   *                 type: integer
   *               comment:
   *                 type: string
   *               isPublic:
   *                 type: boolean
   *     responses: 
   *       200:
   *         description: Feedback updated successfully
   */
  updateFeedback = asyncHandler(
    async (req: AuthRequest, res:  Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { id } = req.params;

      const feedback = await this.feedbackService. updateFeedback(
        id,
        req.user.id,
        req.body
      );

      res.status(200).json({
        success: true,
        message: 'Feedback updated successfully',
        data: feedback,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/feedback/{id}/report:
   *   post: 
   *     summary: Report inappropriate feedback
   *     tags: [Feedback]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in:  path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     requestBody:
   *       required: true
   *       content: 
   *         application/json: 
   *           schema:
   *             type: object
   *             required:
   *               - reason
   *             properties:
   *               reason:
   *                 type: string
   *     responses:
   *       200:
   *         description: Feedback reported successfully
   */
  reportFeedback = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { id } = req.params;
      const { reason } = req.body;

      if (!reason) {
        throw new AppError('Report reason is required', 400);
      }

      const feedback = await this. feedbackService.reportFeedback(
        id,
        req.user.id,
        reason
      );

      res.status(200).json({
        success: true,
        message: 'Feedback reported successfully',
        data:  feedback,
      });
    }
  );
}