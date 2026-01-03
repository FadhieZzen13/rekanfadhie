import { Router } from 'express';
import { BookingController } from '../controllers/booking.controller';
import { authMiddleware } from '../middlewares/authMiddleware';
import { roleMiddleware } from '../middlewares/roleMiddleware';

const router = Router();
const bookingController = new BookingController();

/**
 * @swagger
 * tags:
 *   name: Bookings
 *   description: Booking management for mentoring sessions
 */

router.post('/request', authMiddleware, roleMiddleware('STUDENT'), bookingController.requestBooking);
router.get('/student', authMiddleware, bookingController.getStudentBookings);
router.get('/mentor', authMiddleware, bookingController.getMentorBookings);
router.put('/:id/accept', authMiddleware, bookingController.acceptBooking);
router.put('/:id/reject', authMiddleware, bookingController.rejectBooking);
router.put('/:id/complete', authMiddleware, bookingController.completeBooking);
router.put('/:id/cancel', authMiddleware, bookingController.cancelBooking);

export default router;
