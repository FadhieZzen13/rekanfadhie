import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { AuthService } from '../services/auth.service';
import { asyncHandler, AppError } from '../middlewares/errorHandler';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  /**
   * @swagger
   * /api/v1/auth/register:
   *   post:
   *     summary: Register a new user
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - email
   *               - password
   *               - role
   *               - fullName
   *             properties:
   *               email:
   *                 type: string
   *               password:
   *                 type: string
   *               role:
   *                 type: string
   *                 enum: [STUDENT, MENTOR]
   *               fullName:
   *                 type: string
   *     responses:
   *       201:
   *         description: User registered successfully
   *       400:
   *         description: Validation error or email already exists
   */
  register = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      const { email, password, role, fullName } = req.body;

      const result = await this.authService.register({
        email,
        password,
        role,
        fullName,
      });

      res.status(201).json({
        success: true,
        message: 'Registration successful. Please check your email for verification.',
        data: result,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/auth/login:
   *   post:
   *     summary: Login user
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - email
   *               - password
   *             properties:
   *               email:
   *                 type: string
   *               password:
   *                 type: string
   *     responses:
   *       200:
   *         description: Login successful
   *       401:
   *         description: Invalid credentials
   */
  login = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      const { email, password } = req.body;

      const result = await this.authService.login(email, password);

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/auth/verify-email:
   *   post:
   *     summary: Verify email address
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - token
   *             properties:
   *               token:
   *                 type: string
   *     responses:
   *       200:
   *         description: Email verified successfully
   *       400:
   *         description: Invalid or expired token
   */
  verifyEmail = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      const { token } = req.body;

      const result = await this.authService.verifyEmail(token);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/auth/resend-verification:
   *   post:
   *     summary: Resend verification email
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - email
   *             properties:
   *               email:
   *                 type: string
   *     responses:
   *       200:
   *         description: Verification email sent
   *       400:
   *         description: Email already verified
   */
  resendVerificationEmail = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      const { email } = req.body;

      const result = await this.authService.resendVerificationEmail(email);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/auth/dev-verify:
   *   post:
   *     summary: Manually verify email (Development only)
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - email
   *             properties:
   *               email:
   *                 type: string
   *     responses:
   *       200:
   *         description: Email verified manually
   *       400:
   *         description: Invalid request
   */
  devVerifyEmail = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (process.env.NODE_ENV !== 'development') {
        throw new AppError('This endpoint is only available in development mode', 403);
      }

      const { email } = req.body;

      const user = await this.authService.devVerifyEmail(email);

      res.status(200).json({
        success: true,
        message: `Email ${email} verified manually in development mode`,
        data: user,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/auth/refresh-token:
   *   post:
   *     summary: Refresh access token
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - refreshToken
   *             properties:
   *               refreshToken:
   *                 type: string
   *     responses:
   *       200:
   *         description: Token refreshed successfully
   *       401:
   *         description: Invalid refresh token
   */
  refreshToken = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      const { refreshToken } = req.body;

      const result = await this.authService.refreshToken(refreshToken);

      res.status(200).json({
        success: true,
        message: 'Token refreshed successfully',
        data: result,
      });
    }
  );

  /**
   * @swagger
   * /api/v1/auth/logout:
   *   post:
   *     summary: Logout user
   *     tags: [Authentication]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - refreshToken
   *             properties:
   *               refreshToken:
   *                 type: string
   *     responses:
   *       200:
   *         description: Logout successful
   */
  logout = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      const { refreshToken } = req.body;

      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      await this.authService.logout(refreshToken);

      res.status(200).json({
        success: true,
        message: 'Logout successful',
      });
    }
  );

  /**
   * @swagger
   * /api/v1/auth/forgot-password:
   *   post:
   *     summary: Request password reset
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - email
   *             properties:
   *               email:
   *                 type: string
   *     responses:
   *       200:
   *         description: Password reset email sent
   */
  forgotPassword = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      const { email } = req.body;

      await this.authService.forgotPassword(email);

      res.status(200).json({
        success: true,
        message: 'If an account exists with this email, a password reset link has been sent.',
      });
    }
  );

  /**
   * @swagger
   * /api/v1/auth/reset-password:
   *   post:
   *     summary: Reset password
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - token
   *               - password
   *             properties:
   *               token:
   *                 type: string
   *               password:
   *                 type: string
   *     responses:
   *       200:
   *         description: Password reset successfully
   *       400:
   *         description: Invalid or expired token
   */
  resetPassword = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      const { token, password } = req.body;

      await this.authService.resetPassword(token, password);

      res.status(200).json({
        success: true,
        message: 'Password reset successfully. Please login with your new password.',
      });
    }
  );
}
