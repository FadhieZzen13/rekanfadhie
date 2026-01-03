import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { DashboardService } from '../services/dashboard.service';
import { asyncHandler, AppError } from '../middlewares/errorHandler';

export class DashboardController {
  private dashboardService: DashboardService;

  constructor() {
    this.dashboardService = new DashboardService();
  }

  /**
   * @swagger
   * /api/v1/dashboard/student:
   *   get:
   *     summary: Get student dashboard data
   *     tags: [Dashboard]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Student dashboard data retrieved successfully
   */
  getStudentDashboard = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      if (req.user.role !== 'STUDENT') {
        throw new AppError('Only students can access this dashboard', 403);
      }

      const dashboardData = await this.dashboardService.getStudentDashboard(
        req.user.id
      );

      res.status(200).json({
        success: true,
        data: dashboardData,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/dashboard/mentor:
   *   get:
   *     summary: Get mentor dashboard data
   *     tags: [Dashboard]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Mentor dashboard data retrieved successfully
   */
  getMentorDashboard = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      if (req.user.role !== 'MENTOR') {
        throw new AppError('Only mentors can access this dashboard', 403);
      }

      const dashboardData = await this.dashboardService.getMentorDashboard(
        req.user.id
      );

      res.status(200).json({
        success: true,
        data: dashboardData,
      });
    }
  );
}
