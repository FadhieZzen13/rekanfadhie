import prisma from '../config/database';
import { cacheService } from '../config/redis';
import { AppError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';
import path from 'path';

interface UpdateProfileData {
  fullName?: string;
  bio?: string;
  phone?: string;
  location?: string;
  dateOfBirth?: string;
  interests?: string[];
  // Onboarding fields
  studentId?: string;
  faculty?: string;
  year?: string;
  aboutYou?: string;
  challenges?: string[];
  otherChallenge?: string;
  personality?: string;
  availableDays?: string[];
  timeSlots?: string[];
  commStyle?: string[];
}

export class UserService {
  async getProfile(userId: string) {
    // Check cache first
    const cacheKey = `user:${userId}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) {
      logger.debug(`Profile cache hit for user ${userId}`);
      return cached;
    }

    // Fetch from database
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        mentor: true,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Remove sensitive data
    const { password, verificationToken, resetToken, ...safeUser } = user;

    // Cache for 1 hour
    await cacheService.set(cacheKey, safeUser, 3600);

    return safeUser;
  }

  async updateProfile(userId: string, data: UpdateProfileData) {
    // Validate user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Check if this is onboarding completion (has required onboarding fields)
    const isOnboardingComplete = !!(
      data.faculty && 
      data.year && 
      data.interests?.length && 
      data.challenges?.length &&
      data.personality &&
      data.availableDays?.length &&
      data.timeSlots?.length &&
      data.commStyle?.length
    );

    // Update profile with all fields
    const updatedProfile = await prisma.profile.update({
      where: { userId },
      data: {
        ...(data.fullName && { fullName: data.fullName }),
        ...(data.bio && { bio: data.bio }),
        ...(data.phone && { phone: data.phone }),
        ...(data.location && { location: data.location }),
        ...(data.dateOfBirth && { dateOfBirth: new Date(data.dateOfBirth) }),
        ...(data.interests && { interests: data.interests }),
        // Onboarding fields
        ...(data.studentId && { studentId: data.studentId }),
        ...(data.faculty && { faculty: data.faculty }),
        ...(data.year && { year: data.year }),
        ...(data.aboutYou && { aboutYou: data.aboutYou }),
        ...(data.challenges && { challenges: data.challenges }),
        ...(data.otherChallenge !== undefined && { otherChallenge: data.otherChallenge }),
        ...(data.personality && { personality: data.personality }),
        ...(data.availableDays && { availableDays: data.availableDays }),
        ...(data.timeSlots && { timeSlots: data.timeSlots }),
        ...(data.commStyle && { commStyle: data.commStyle }),
        ...(isOnboardingComplete && { onboardingCompleted: true }),
      },
    });

    // Invalidate cache
    await cacheService.del(`user:${userId}`);

    logger.info(`Profile updated for user ${userId}${isOnboardingComplete ? ' (onboarding completed)' : ''}`);

    return updatedProfile;
  }

  async uploadAvatar(userId: string, file: Express.Multer.File) {
    // In a real application, you would upload to S3/Cloudinary here
    // For now, we'll simulate by creating a URL
    
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.mimetype)) {
      throw new AppError('Invalid file type. Only JPEG, JPG, and PNG are allowed', 400);
    }

    // Validate file size (5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new AppError('File size too large. Maximum 5MB allowed', 400);
    }

    // Simulate upload to cloud storage
    // In production, use AWS S3 or Cloudinary
    const avatarUrl = `/uploads/avatars/${userId}${path.extname(file.originalname)}`;

    // Update user profile
    await prisma.profile.update({
      where: { userId },
      data: { avatarUrl },
    });

    // Invalidate cache
    await cacheService.del(`user:${userId}`);

    logger.info(`Avatar uploaded for user ${userId}`);

    return avatarUrl;
  }

  async getUserById(userId: string) {
    // Check cache first
    const cacheKey = `user:public:${userId}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) {
      return cached;
    }

    // Fetch from database
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        mentor: true,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Check privacy settings
    const settings = await prisma.settings.findUnique({
      where: { userId },
    });

    // Return only public data based on privacy settings
    const publicProfile = {
      id: user.id,
      role: user.role,
      profile: {
        fullName: user.profile?.fullName,
        bio: user.profile?.bio,
        avatarUrl: user.profile?.avatarUrl,
        location: user.profile?.location,
        interests: user.profile?.interests,
        ...(settings?.showEmail && { email: user.email }),
        ...(settings?.showPhone && { phone: user.profile?.phone }),
      },
      ...(user.role === 'MENTOR' && {
        mentor: {
          expertise: user.mentor?.expertise,
          hourlyRate: user.mentor?.hourlyRate,
          yearsExperience: user.mentor?.yearsExperience,
          rating: user.mentor?.rating,
          totalReviews: user.mentor?.totalReviews,
          isVerified: user.mentor?.isVerified,
          languages: user.mentor?.languages,
        },
      }),
    };

    // Cache for 30 minutes
    await cacheService.set(cacheKey, publicProfile, 1800);

    return publicProfile;
  }
}
