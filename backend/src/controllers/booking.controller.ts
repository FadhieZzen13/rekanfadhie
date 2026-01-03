import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { BookingService } from '../services/booking.service';
import { asyncHandler, AppError } from '../middlewares/errorHandler';

export class BookingController {
  private bookingService: BookingService;

  constructor() {
    this.bookingService = new BookingService();
  }

  /**
   * @swagger
   * /api/v1/bookings/request:
   *   post:
   *     summary: Request a mentoring session (student only)
   *     tags: [Bookings]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - mentorId
   *               - startTime
   *               - endTime
   *             properties:
   *               mentorId:
   *                 type: string
   *               startTime:
   *                 type: string
   *                 format: date-time
   *               endTime:
   *                 type: string
   *                 format: date-time
   *               message:
   *                 type: string
   *     responses:
   *       201:
   *         description: Booking request created successfully
   */
  requestBooking = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      if (req.user.role !== 'STUDENT') {
        throw new AppError('Only students can request bookings', 403);
      }

      const { mentorId, startTime, endTime, message } = req.body;

      const booking = await this.bookingService.createBooking(
        req.user.id,
        mentorId,
        startTime,
        endTime,
        message
      );

      res.status(201).json({
        success: true,
        data: booking,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/bookings/student:
   *   get:
   *     summary: Get student bookings
   *     tags: [Bookings]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: status
   *         schema:
   *           type: string
   *           enum: [PENDING, ACCEPTED, REJECTED, COMPLETED, CANCELLED]
   *     responses:
   *       200:
   *         description: Student bookings retrieved successfully
   */
  getStudentBookings = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { status } = req.query;

      const bookings = await this.bookingService.getStudentBookings(
        req.user.id,
        status as string
      );

      res.status(200).json({
        success: true,
        data: bookings,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/bookings/mentor:
   *   get:
   *     summary: Get mentor bookings
   *     tags: [Bookings]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: status
   *         schema:
   *           type: string
   *           enum: [PENDING, ACCEPTED, REJECTED, COMPLETED, CANCELLED]
   *     responses:
   *       200:
   *         description: Mentor bookings retrieved successfully
   */
  getMentorBookings = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { status } = req.query;

      const bookings = await this.bookingService.getMentorBookings(
        req.user.id,
        status as string
      );

      res.status(200).json({
        success: true,
        data: bookings,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/bookings/{id}/accept:
   *   put:
   *     summary: Accept a booking request (mentor only)
   *     tags: [Bookings]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     requestBody:
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               meetingLink:
   *                 type: string
   *     responses:
   *       200:
   *         description: Booking accepted successfully
   */
  acceptBooking = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { id } = req.params;
      const { meetingLink } = req.body;

      const booking = await this.bookingService.acceptBooking(
        id,
        req.user.id,
        meetingLink
      );

      res.status(200).json({
        success: true,
        data: booking,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/bookings/{id}/reject:
   *   put:
   *     summary: Reject a booking request (mentor only)
   *     tags: [Bookings]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     requestBody:
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               reason:
   *                 type: string
   *     responses:
   *       200:
   *         description: Booking rejected successfully
   */
  rejectBooking = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { id } = req.params;
      const { reason } = req.body;

      const booking = await this.bookingService.rejectBooking(
        id,
        req.user.id,
        reason
      );

      res.status(200).json({
        success: true,
        data: booking,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/bookings/{id}/complete:
   *   put:
   *     summary: Mark booking as completed
   *     tags: [Bookings]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Booking marked as completed successfully
   */
  completeBooking = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { id } = req.params;

      const booking = await this.bookingService.completeBooking(
        id,
        req.user.id
      );

      res.status(200).json({
        success: true,
        data: booking,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/bookings/{id}/cancel:
   *   put:
   *     summary: Cancel a booking
   *     tags: [Bookings]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     requestBody:
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               reason:
   *                 type: string
   *     responses:
   *       200:
   *         description: Booking cancelled successfully
   */
  cancelBooking = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { id } = req.params;
      const { reason } = req.body;

      const booking = await this.bookingService.cancelBooking(
        id,
        req.user.id,
        reason
      );

      res.status(200).json({
        success: true,
        data: booking,
      });
    }
  );
}
