import bcrypt from 'bcrypt';
import jwt, { SignOptions } from 'jsonwebtoken';
import crypto from 'crypto';
import { AppError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';
import { emailService } from '../utils/email.service';
import prisma from '../config/database';
import { Role } from '@prisma/client';

export class AuthServiceDatabase {
  async register(data: { email: string; password: string; fullName: string; role: Role }) {
    const { email, password, fullName, role } = data;

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new AppError('Email already registered', 400);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(32).toString('hex');
    
    // In development, auto-verify to bypass email issues
    const isDevelopment = process.env.NODE_ENV === 'development';

    // Create user and profile in a transaction
    const { user, profile } = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          role,
          isVerified: isDevelopment, // Auto-verify in dev mode
          verificationToken: isDevelopment ? null : verificationToken,
        },
      });

      const newProfile = await tx.profile.create({
        data: {
          userId: newUser.id,
          fullName,
        },
      });

      return { user: newUser, profile: newProfile };
    });

    // Generate tokens
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    // Store refresh token
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    // Send verification email (skip in dev mode)
    if (!isDevelopment && verificationToken) {
      try {
        await emailService.sendVerificationEmail({
          to: email,
          token: verificationToken,
          name: fullName,
        });
        logger.info(`✅ Verification email sent to ${email}`);
      } catch (error: any) {
        logger.error(`❌ Failed to send verification email to ${email}:`, error.message);
        logger.warn(`⚠️ User registered but email not sent. Manual verification may be needed.`);
        // Continue registration even if email fails
      }
    } else if (isDevelopment) {
      logger.info(`🔧 DEV MODE: User ${email} auto-verified (no email sent)`);
    }

    const message = isDevelopment 
      ? 'Registration successful. Account auto-verified in development mode.'
      : 'Registration successful. Please check your email for verification.';

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        profile: {
          fullName: profile.fullName,
        },
      },
      tokens: {
        accessToken,
        refreshToken,
      },
      message,
    };
  }

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        profile: true,
        mentor: true,
      },
    });

    if (!user) {
      logger.warn(`Login attempt with non-existent email: ${email}`);
      throw new AppError('Invalid email or password', 401);
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      logger.warn(`Login attempt with wrong password for: ${email}`);
      throw new AppError('Invalid email or password', 401);
    }

    if (!user.isVerified) {
      logger.warn(`⚠️ Login attempt with unverified email: ${email}`);
      logger.info(`📧 User needs to verify email. Verification token: ${user.verificationToken}`);
      throw new AppError('Email not verified. Please check your inbox for the verification link. Check spam folder if not found.', 403);
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    // Generate tokens
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    // Store refresh token
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        profile: user.profile,
        mentor: user.mentor,
      },
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  }

  async verifyEmail(token: string) {
    const user = await prisma.user.findFirst({
      where: { verificationToken: token },
      include: {
        profile: true,
        mentor: true,
      },
    });

    if (!user) {
      throw new AppError('Invalid or expired verification token', 400);
    }

    if (user.isVerified) {
      // Generate tokens for auto-login
      const accessToken = this.generateAccessToken(user);
      const refreshToken = this.generateRefreshToken(user);

      await prisma.refreshToken.create({
        data: {
          token: refreshToken,
          userId: user.id,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });

      return {
        message: 'Email already verified',
        alreadyVerified: true,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified,
          profile: user.profile,
          mentor: user.mentor,
        },
        tokens: {
          accessToken,
          refreshToken,
        },
      };
    }

    // Update user to verified
    await prisma.user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
        verificationToken: null,
      },
    });

    logger.info(`Email verified for user: ${user.email}`);

    // Generate tokens for auto-login
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      message: 'Email verified successfully',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        isVerified: true,
        profile: user.profile,
        mentor: user.mentor,
      },
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  }

  async devVerifyEmail(email: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (user.isVerified) {
      throw new AppError('Email already verified', 400);
    }

    // Manually verify the user
    await prisma.user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
        verificationToken: null,
      },
    });

    logger.info(`🔧 DEV MODE: Manually verified ${email}`);

    return {
      id: user.id,
      email: user.email,
      isVerified: true,
    };
  }

  async resendVerificationEmail(email: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user) {
      return { message: 'If the email exists, a verification link has been sent.' };
    }

    if (user.isVerified) {
      throw new AppError('Email already verified', 400);
    }

    // Generate new verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    await prisma.user.update({
      where: { id: user.id },
      data: { verificationToken },
    });

    // Send verification email
    try {
      await emailService.sendVerificationEmail({
        to: email,
        token: verificationToken,
        name: user.profile?.fullName || 'there',
      });
      logger.info(`Verification email resent to ${email}`);
    } catch (error: any) {
      logger.error(`Failed to resend verification email to ${email}:`, error);
      throw new AppError('Failed to send verification email', 500);
    }

    return { message: 'Verification email sent successfully' };
  }

  async logout(token: string) {
    await prisma.refreshToken.deleteMany({
      where: { token },
    });
  }

  async refreshToken(token: string) {
    // Find the refresh token
    const refreshToken = await prisma.refreshToken.findUnique({
      where: { token },
      include: {
        user: {
          include: {
            profile: true,
            mentor: true,
          },
        },
      },
    });

    if (!refreshToken) {
      throw new AppError('Invalid refresh token', 401);
    }

    // Check if token is expired
    if (refreshToken.expiresAt < new Date()) {
      await prisma.refreshToken.delete({
        where: { token },
      });
      throw new AppError('Refresh token expired', 401);
    }

    // Generate new tokens
    const accessToken = this.generateAccessToken(refreshToken.user);
    const newRefreshToken = this.generateRefreshToken(refreshToken.user);

    // Store new refresh token and delete old one
    await prisma.$transaction([
      prisma.refreshToken.delete({
        where: { token },
      }),
      prisma.refreshToken.create({
        data: {
          token: newRefreshToken,
          userId: refreshToken.user.id,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      }),
    ]);

    return {
      user: {
        id: refreshToken.user.id,
        email: refreshToken.user.email,
        role: refreshToken.user.role,
        isVerified: refreshToken.user.isVerified,
        profile: refreshToken.user.profile,
        mentor: refreshToken.user.mentor,
      },
      tokens: {
        accessToken,
        refreshToken: newRefreshToken,
      },
    };
  }

  private generateAccessToken(user: any): string {
    const payload = { id: user.id, email: user.email, role: user.role };
    const secret = process.env.JWT_SECRET || 'dev-secret-key';
    const options: any = { expiresIn: process.env.JWT_EXPIRES_IN || '15m' };
    return jwt.sign(payload, secret, options);
  }

  private generateRefreshToken(user: any): string {
    const payload = { userId: user.id };
    const secret = process.env.REFRESH_TOKEN_SECRET || 'dev-refresh-secret';
    const options: any = { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d' };
    return jwt.sign(payload, secret, options);
  }
}
