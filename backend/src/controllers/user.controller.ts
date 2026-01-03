import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { UserService } from '../services/user.service';
import { asyncHandler, AppError } from '../middlewares/errorHandler';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  /**
   * @swagger
   * /api/v1/users/profile:
   *   get:
   *     summary: Get current user profile
   *     tags: [Users]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: User profile retrieved successfully
   */
  getProfile = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const profile = await this.userService.getProfile(req.user.id);

      res.status(200).json({
        success: true,
        data: profile,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/users/profile:
   *   put:
   *     summary: Update current user profile
   *     tags: [Users]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Profile updated successfully
   */
  updateProfile = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const updatedProfile = await this.userService.updateProfile(
        req.user.id,
        req.body
      );

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: updatedProfile,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/users/avatar:
   *   post:
   *     summary: Upload profile avatar
   *     tags: [Users]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Avatar uploaded successfully
   */
  uploadAvatar = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      if (!req.file) {
        throw new AppError('No file uploaded', 400);
      }

      const avatarUrl = await this.userService.uploadAvatar(
        req.user.id,
        req.file
      );

      res.status(200).json({
        success: true,
        message: 'Avatar uploaded successfully',
        data: { avatarUrl },
      });
    }
  );

  /**
   * @swagger
   * /api/v1/users/{id}:
   *   get:
   *     summary: Get user public profile
   *     tags: [Users]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: User profile retrieved successfully
   */
  getUserById = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      const { id } = req.params;

      const profile = await this.userService.getUserById(id);

      res.status(200).json({
        success: true,
        data: profile,
      });
    }
  );
}
