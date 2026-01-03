import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller';
import { authMiddleware } from '../middlewares/authMiddleware';
import { roleMiddleware } from '../middlewares/roleMiddleware';

const router = Router();
const dashboardController = new DashboardController();

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Dashboard endpoints for students and mentors
 */

router.get('/student', authMiddleware, roleMiddleware('STUDENT'), dashboardController.getStudentDashboard);
router.get('/mentor', authMiddleware, roleMiddleware('MENTOR'), dashboardController.getMentorDashboard);

export default router;
