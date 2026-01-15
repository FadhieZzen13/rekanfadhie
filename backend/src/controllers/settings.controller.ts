import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { SettingsService } from '../services/settings.service';
import { asyncHandler, AppError } from '../middlewares/errorHandler';
import { validate, updateSettingsSchema, changePasswordSchema } from '../utils/validation';

export class SettingsController {
  private settingsService: SettingsService;

  constructor() {
    this.settingsService = new SettingsService();
  }

  /**
   * @swagger
   * /api/v1/settings/account:
   *   put:
   *     summary: Update user account settings
   *     tags: [Settings]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               emailNotifications:
   *                 type: boolean
   *               pushNotifications:
   *                 type: boolean
   *               marketingEmails:
   *                 type: boolean
   *               profileVisibility:
   *                 type: string
   *                 enum: [public, private, connections]
   *               showEmail:
   *                 type: boolean
   *               showPhone:
   *                 type: boolean
   *               language:
   *                 type: string
   *               timezone:
   *                 type: string
   *     responses:
   *       200:
   *         description: Settings updated successfully
   */
  updateAccountSettings = [
    validate(updateSettingsSchema),
    asyncHandler(async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const settings = await this.settingsService.updateSettings(req.user.id, req.body);

      res.status(200).json({
        success: true,
        message: 'Account settings updated successfully',
        data: settings,
      });
    }),
  ];

  /**
   * @swagger
   * /api/v1/settings/account:
   *   get:
   *     summary: Get user account settings
   *     tags: [Settings]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Settings retrieved successfully
   */
  getAccountSettings = asyncHandler(async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const settings = await this.settingsService.getSettings(req.user.id);

    res.status(200).json({
      success: true,
      message: 'Account settings retrieved successfully',
      data: settings,
    });
  });

  /**
   * @swagger
   * /api/v1/settings/password:
   *   put:
   *     summary: Change user password
   *     tags: [Settings]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - currentPassword
   *               - newPassword
   *             properties:
   *               currentPassword:
   *                 type: string
   *               newPassword:
   *                 type: string
   *                 minLength: 8
   *     responses:
   *       200:
   *         description: Password changed successfully
   */
  changePassword = [
    validate(changePasswordSchema),
    asyncHandler(async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { currentPassword, newPassword } = req.body;

      await this.settingsService.changePassword(req.user.id, {
        currentPassword,
        newPassword,
      });

      res.status(200).json({
        success: true,
        message: 'Password changed successfully. You have been logged out from all devices.',
      });
    }),
  ];

  /**
   * @swagger
   * /api/v1/settings/privacy:
   *   put:
   *     summary: Update privacy settings
   *     tags: [Settings]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               profileVisibility:
   *                 type: string
   *                 enum: [public, private, connections]
   *               showEmail:
   *                 type: boolean
   *               showPhone:
   *                 type: boolean
   *     responses:
   *       200:
   *         description: Privacy settings updated successfully
   */
  updatePrivacySettings = [
    validate(updateSettingsSchema.pick({
      profileVisibility: true,
      showEmail: true,
      showPhone: true,
    })),
    asyncHandler(async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { profileVisibility, showEmail, showPhone } = req.body;

      const settings = await this.settingsService.updateSettings(req.user.id, {
        profileVisibility,
        showEmail,
        showPhone,
      });

      res.status(200).json({
        success: true,
        message: 'Privacy settings updated successfully',
        data: settings,
      });
    }),
  ];

  /**
   * @swagger
   * /api/v1/settings/email-preferences:
   *   put:
   *     summary: Update email notification preferences
   *     tags: [Settings]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               emailNotifications:
   *                 type: boolean
   *               marketingEmails:
   *                 type: boolean
   *     responses:
   *       200:
   *         description: Email preferences updated successfully
   */
  updateEmailPreferences = [
    validate(updateSettingsSchema.pick({
      emailNotifications: true,
      marketingEmails: true,
    })),
    asyncHandler(async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { emailNotifications, marketingEmails } = req.body;

      const settings = await this.settingsService.updateSettings(req.user.id, {
        emailNotifications,
        marketingEmails,
      });

      res.status(200).json({
        success: true,
        message: 'Email preferences updated successfully',
        data: settings,
      });
    }),
  ];

  /**
   * @swagger
   * /api/v1/settings/account:
   *   delete:
   *     summary: Delete user account (GDPR compliant)
   *     tags: [Settings]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - password
   *             properties:
   *               password:
   *                 type: string
   *     responses:
   *       200:
   *         description: Account deleted successfully
   */
  deleteAccount = asyncHandler(async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const { password } = req.body;

    if (!password) {
      throw new AppError('Password is required to delete account', 400);
    }

    const result = await this.settingsService.deleteAccount(req.user.id, password);

    res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  });

  /**
   * @swagger
   * /api/v1/settings/export:
   *   get:
   *     summary: Export user data (GDPR right to data portability)
   *     tags: [Settings]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: User data exported successfully
   */
  exportUserData = asyncHandler(async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const data = await this.settingsService.exportUserData(req.user.id);

    res.status(200).json({
      success: true,
      message: 'User data exported successfully',
      data,
    });
  });
}