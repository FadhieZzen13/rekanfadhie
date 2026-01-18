import prisma from '../config/database';
import { cacheService } from '../config/redis';
import { AppError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';
import bcrypt from 'bcrypt';

export interface UpdateSettingsData {
  emailNotifications?: boolean;
  pushNotifications?: boolean;
  marketingEmails?: boolean;
  profileVisibility?: 'public' | 'private' | 'connections';
  showEmail?: boolean;
  showPhone?: boolean;
  language?: string;
  timezone?: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export class SettingsService {
  /**
   * Get user settings (create if doesn't exist)
   */
  async getSettings(userId: string) {
    const cacheKey = `settings:${userId}`;

    // Try cache first
    const cached = await cacheService.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    let settings = await prisma.settings.findUnique({
      where: { userId },
    });

    // Create default settings if they don't exist
    if (!settings) {
      settings = await prisma.settings.create({
        data: {
          userId,
          // Default values are set in the schema
        },
      });
    }

    // Cache for 10 minutes
    await cacheService.set(cacheKey, JSON.stringify(settings), 10 * 60);

    return settings;
  }

  /**
   * Update user settings
   */
  async updateSettings(userId: string, data: UpdateSettingsData) {
    const settings = await prisma.settings.upsert({
      where: { userId },
      update: data,
      create: {
        userId,
        ...data,
      },
    });

    // Invalidate cache
    await cacheService.del(`settings:${userId}`);

    return settings;
  }

  /**
   * Change user password
   */
  async changePassword(userId: string, data: ChangePasswordData) {
    const { currentPassword, newPassword } = data;

    // Get user with password
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, password: true },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      throw new AppError('Current password is incorrect', 400);
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
        updatedAt: new Date(),
      },
    });

    // Delete all refresh tokens to logout from all devices
    await prisma.refreshToken.deleteMany({
      where: { userId },
    });

    // Invalidate user cache
    await cacheService.del(`user:${userId}`);

    logger.info(`Password changed for user ${userId}`);
  }

  /**
   * Delete user account (GDPR compliant)
   */
  async deleteAccount(userId: string, password: string) {
    // Get user with password
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, password: true, email: true },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('Password is incorrect', 400);
    }

    // Start transaction for GDPR-compliant account deletion
    await prisma.$transaction(async (tx) => {
      // Anonymize personal data instead of deleting
      const anonymizedEmail = `deleted-${userId}@deleted.local`;
      const anonymizedName = 'Deleted User';

      // Update user (soft delete)
      await tx.user.update({
        where: { id: userId },
        data: {
          email: anonymizedEmail,
          isVerified: false,
          lastLogin: null,
          updatedAt: new Date(),
        },
      });

      // Anonymize profile
      await tx.profile.updateMany({
        where: { userId },
        data: {
          fullName: anonymizedName,
          bio: null,
          avatarUrl: null,
          phone: null,
          location: null,
          dateOfBirth: null,
          interests: [],
          updatedAt: new Date(),
        },
      });

      // Anonymize mentor profile if exists
      await tx.mentor.updateMany({
        where: { userId },
        data: {
          expertise: [],
          availability: {},
          isVerified: false,
          verifiedAt: null,
          linkedinUrl: null,
          portfolioUrl: null,
          education: [],
          certifications: [],
          languages: [],
          responseTime: null,
          updatedAt: new Date(),
        },
      });

      // Delete sensitive data
      await tx.refreshToken.deleteMany({ where: { userId } });
      await tx.notification.deleteMany({ where: { userId } });
      await tx.chatbotMessage.deleteMany({ where: { userId } });
      await tx.matchingPreference.deleteMany({ where: { userId } });

      // Anonymize messages (keep conversation structure but remove content)
      await tx.message.updateMany({
        where: { senderId: userId },
        data: {
          content: '[Message deleted]',
          updatedAt: new Date(),
        },
      });

      // Cancel all pending bookings
      await tx.booking.updateMany({
        where: {
          OR: [
            { studentId: userId },
            { mentorId: userId },
          ],
          status: { in: ['PENDING', 'ACCEPTED'] },
        },
        data: {
          status: 'CANCELLED',
          notes: 'Cancelled due to account deletion',
          updatedAt: new Date(),
        },
      });

      // Create deletion notification (will be sent via email service)
      await tx.notification.create({
        data: {
          userId,
          type: 'account_deleted',
          title: 'Account Deleted',
          message: 'Your account has been successfully deleted. All personal data has been anonymized.',
          data: { deletedAt: new Date() },
        },
      });
    });

    // Clear all caches
    await cacheService.del(`user:${userId}`);
    await cacheService.del(`settings:${userId}`);
    await cacheService.del(`profile:${userId}`);

    logger.info(`Account deleted for user ${userId} (${user.email})`);

    return {
      message: 'Account successfully deleted. All personal data has been anonymized.',
      deletedAt: new Date(),
    };
  }

  /**
   * Export user data (GDPR right to data portability)
   */
  async exportUserData(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        mentor: true,
        bookings: {
          include: {
            student: { select: { profile: { select: { fullName: true } } } },
            mentor: { select: { profile: { select: { fullName: true } } } },
          },
        },
        feedbackGiven: {
          include: {
            mentor: { select: { profile: { select: { fullName: true } } } },
          },
        },
        feedbackReceived: {
          include: {
            student: { select: { profile: { select: { fullName: true } } } },
          },
        },
        notifications: true,
        matchingPreferences: true,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Remove sensitive data
    const exportData = {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      profile: (user as any).profile,
      mentor: (user as any).mentor,
      bookings: (user as any).bookings,
      feedbackGiven: (user as any).feedbackGiven,
      feedbackReceived: (user as any).feedbackReceived,
      notifications: (user as any).notifications,
      matchingPreferences: (user as any).matchingPreferences,
      exportDate: new Date(),
    };

    return exportData;
  }
}