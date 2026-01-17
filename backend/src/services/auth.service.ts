import bcrypt from 'bcrypt';
import jwt, { SignOptions } from 'jsonwebtoken';
import crypto from 'crypto';
import { AppError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';
import { emailService } from '../utils/email.service';
import { AuthServiceDatabase } from './auth.service.database';

// Check if we should use database or in-memory
const USE_DATABASE = process.env.DATABASE_URL && process.env.DATABASE_URL !== '';

if (USE_DATABASE) {
  logger.info('✅ Using PostgreSQL database for auth');
} else {
  logger.warn('⚠️ Using in-memory store for auth');
}

// In‑memory stores (reset tiap server restart)
export const users = new Map<string, any>();
export const profiles = new Map<string, any>();
export const refreshTokens = new Map<string, any>();

type Role = 'STUDENT' | 'MENTOR';

// Initialize mock users for development
async function initializeMockUsers() {
  if (users.size === 0 && process.env.NODE_ENV === 'development') {
    const mockUsers = [
      {
        id: 'mock-student-1',
        email: 'student@test.com',
        password: await bcrypt.hash('Test1234', 10),
        role: 'STUDENT' as Role,
        isVerified: true,
        fullName: 'Test Student',
      },
      {
        id: 'mock-mentor-1',
        email: 'mentor@test.com',
        password: await bcrypt.hash('Test1234', 10),
        role: 'MENTOR' as Role,
        isVerified: true,
        fullName: 'Test Mentor',
      },
    ];

    for (const mockUser of mockUsers) {
      const { fullName, ...userData } = mockUser;
      users.set(mockUser.id, {
        ...userData,
        verificationToken: null,
        resetToken: null,
        resetTokenExpiry: null,
        lastLogin: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      profiles.set(`profile-${mockUser.id}`, {
        id: `profile-${mockUser.id}`,
        userId: mockUser.id,
        fullName,
        bio: null,
        avatarUrl: null,
        phone: null,
        location: null,
        dateOfBirth: null,
        interests: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    logger.info('✅ Mock users initialized:');
    logger.info('   - student@test.com / Test1234 (STUDENT)');
    logger.info('   - mentor@test.com / Test1234 (MENTOR)');
  }
}

initializeMockUsers();

export class AuthService {
  private dbService: AuthServiceDatabase | null = null;

  constructor() {
    if (USE_DATABASE) {
      this.dbService = new AuthServiceDatabase();
    }
  }

  async register(data: { email: string; password: string; fullName: string; role: Role }) {
    if (this.dbService) {
      return this.dbService.register(data);
    }

    // In-memory implementation
    const { email, password, fullName, role } = data;

    // Cek email sudah ada atau belum
    for (const user of users.values()) {
      if (user.email === email) {
        throw new AppError('Email already registered', 400);
      }
    }

    const id = crypto.randomUUID();
    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const user = {
      id,
      email,
      password: hashedPassword,
      role,
      isVerified: false, // Must verify email
      verificationToken,
      resetToken: null as string | null,
      resetTokenExpiry: null as Date | null,
      lastLogin: null as Date | null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    users.set(id, user);

    const profile = {
      id: crypto.randomUUID(),
      userId: id,
      fullName,
      bio: null,
      avatarUrl: null,
      phone: null,
      location: null,
      dateOfBirth: null,
      interests: [] as string[],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    profiles.set(profile.id, profile);

    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    refreshTokens.set(refreshToken, {
      userId: id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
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
        profile: profile,
      },
      tokens: {
        accessToken,
        refreshToken,
      },
      message: 'Registration successful (in‑memory).',
    };
  }

  async login(email: string, password: string) {
    if (this.dbService) {
      return this.dbService.login(email, password);
    }

    // In-memory implementation
    let user: any | null = null;
    for (const u of users.values()) {
      if (u.email === email) {
        user = u;
        break;
      }
    }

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

    user.lastLogin = new Date();

    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    refreshTokens.set(refreshToken, {
      userId: user.id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
    });

    // Get profile
    let profile: any | null = null;
    for (const p of profiles.values()) {
      if (p.userId === user.id) {
        profile = p;
        break;
      }
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        profile: profile,
      },
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  }

  private generateAccessToken(user: any): string {
    const payload = { id: user.id, email: user.email, role: user.role };
    const secret = process.env.JWT_SECRET || 'dev-secret';
    const options: any = { expiresIn: process.env.JWT_EXPIRES_IN || '15m' };
    return jwt.sign(payload, secret, options);
  }

  private generateRefreshToken(user: any): string {
    const payload = { id: user.id };
    const secret = process.env.REFRESH_TOKEN_SECRET || 'dev-refresh-secret';
    const options: any = { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d' };
    return jwt.sign(payload, secret, options);
  }

  async verifyEmail(token: string) {
    if (this.dbService) {
      return this.dbService.verifyEmail(token);
    }

    // In-memory implementation
    let user: any | null = null;
    for (const u of users.values()) {
      if (u.verificationToken === token) {
        user = u;
        break;
      }
    }

    if (!user) {
      throw new AppError('Invalid or expired verification token', 400);
    }

    if (user.isVerified) {
      // Generate tokens for auto-login
      const accessToken = this.generateAccessToken(user);
      const refreshToken = this.generateRefreshToken(user);

      refreshTokens.set(refreshToken, {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
      });

      // Get profile
      let profile: any | null = null;
      for (const p of profiles.values()) {
        if (p.userId === user.id) {
          profile = p;
          break;
        }
      }

      return { 
        message: 'Email already verified',
        alreadyVerified: true,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified,
          profile: profile,
        },
        tokens: {
          accessToken,
          refreshToken,
        },
      };
    }

    user.isVerified = true;
    user.verificationToken = null;
    user.updatedAt = new Date();

    logger.info(`Email verified for user: ${user.email}`);

    // Generate tokens for auto-login
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    refreshTokens.set(refreshToken, {
      userId: user.id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
    });

    // Get profile
    let profile: any | null = null;
    for (const p of profiles.values()) {
      if (p.userId === user.id) {
        profile = p;
        break;
      }
    }

    return { 
      message: 'Email verified successfully',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        profile: profile,
      },
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  }

  async resendVerificationEmail(email: string) {
    if (this.dbService) {
      return this.dbService.resendVerificationEmail(email);
    }

    let user: any | null = null;
    for (const u of users.values()) {
      if (u.email === email) {
        user = u;
        break;
      }
    }

    if (!user) {
      // Don't reveal if email exists
      return { message: 'If the email exists, a verification link has been sent.' };
    }

    if (user.isVerified) {
      throw new AppError('Email already verified', 400);
    }

    // Generate new verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    user.verificationToken = verificationToken;
    user.updatedAt = new Date();

    // Send verification email
    try {
      let profile: any | null = null;
      for (const p of profiles.values()) {
        if (p.userId === user.id) {
          profile = p;
          break;
        }
      }

      await emailService.sendVerificationEmail({
        to: email,
        token: verificationToken,
        name: profile?.fullName || 'there',
      });
      logger.info(`Verification email resent to ${email}`);
    } catch (error: any) {
      logger.error(`Failed to resend verification email to ${email}:`, error);
      throw new AppError('Failed to send verification email', 500);
    }

    return { message: 'Verification email sent successfully' };
  }

  async refreshToken(token: string) {
    if (this.dbService) {
      return this.dbService.refreshToken(token);
    }

    const record = refreshTokens.get(token);
    if (!record) throw new AppError('Invalid refresh token', 401);

    const user = users.get(record.userId);
    if (!user) throw new AppError('User not found', 404);

    const accessToken = this.generateAccessToken(user);
    return { accessToken };
  }

  async logout(token: string) {
    if (this.dbService) {
      return this.dbService.logout(token);
    }

    refreshTokens.delete(token);
    return { message: 'Logged out.' };
  }

  async forgotPassword(email: string) {
    let userId: string | null = null;
    for (const [id, u] of users.entries()) {
      if (u.email === email) {
        userId = id;
        break;
      }
    }

    if (!userId) {
      return { message: 'If the email exists, a reset link has been sent.' };
    }

    const user = users.get(userId)!;
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetToken = resetToken;
    user.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);

    // Send password reset email
    try {
      let profile: any | null = null;
      for (const p of profiles.values()) {
        if (p.userId === user.id) {
          profile = p;
          break;
        }
      }

      await emailService.sendPasswordResetEmail(
        email,
        resetToken,
        profile?.fullName || 'there'
      );
      logger.info(`Password reset email sent to ${email}`);
    } catch (error: any) {
      logger.error(`Failed to send password reset email to ${email}:`, error);
      // Continue even if email fails - don't reveal if user exists
    }

    return { message: 'If the email exists, a reset link has been sent.' };
  }

  async resetPassword(token: string, newPassword: string) {
    let user: any | null = null;

    for (const u of users.values()) {
      if (u.resetToken === token && u.resetTokenExpiry && u.resetTokenExpiry > new Date()) {
        user = u;
        break;
      }
    }

    if (!user) throw new AppError('Invalid or expired reset token', 400);

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetToken = null;
    user.resetTokenExpiry = null;

    // Hapus semua refresh token user ini
    for (const [t, rt] of refreshTokens.entries()) {
      if (rt.userId === user.id) {
        refreshTokens.delete(t);
      }
    }

    return { message: 'Password reset successfully.' };
  }
}
