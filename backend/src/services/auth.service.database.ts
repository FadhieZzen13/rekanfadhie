import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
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

    // Create user and profile in a transaction
    const { user, profile } = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          role,
          isVerified: false,
          verificationToken,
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

    // Send verification email
    try {
      await emailService.sendVerificationEmail({
        to: email,
        token: verificationToken,
        name: fullName,
      });
      logger.info(`✅ Verification email sent to ${email}`);
    } catch (error: any) {
      logger.error(`❌ Failed to send verification email to ${email}:`, error);
      // Continue registration even if email fails
    }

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
      message: 'Registration successful. Please check your email for verification.',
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
      logger.warn(`Login attempt with unverified email: ${email}`);
      throw new AppError('Please verify your email before logging in. Check your inbox for the verification link.', 403);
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

  private generateAccessToken(user: any) {
    return jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'dev-secret-key',
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    );
  }

  private generateRefreshToken(user: any) {
    return jwt.sign(
      { userId: user.id },
      process.env.REFRESH_TOKEN_SECRET || 'dev-refresh-secret',
      { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d' }
    );
  }
}
