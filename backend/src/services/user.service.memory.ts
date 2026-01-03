import crypto from 'crypto';
import { AppError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';
import { users, profiles } from './auth.service';

// Use the same in-memory stores from auth.service

interface UpdateProfileData {
  fullName?: string;
  bio?: string;
  phone?: string;
  location?: string;
  dateOfBirth?: string;
  interests?: string[];
  faculty?: string;
  year?: string;
  studentId?: string;
  challenges?: string[];
  otherChallenge?: string;
  personality?: string;
  availableDays?: string[];
  timeSlots?: string[];
  commStyle?: string[];
  aboutYou?: string;
}

export class UserServiceMemory {
  async getProfile(userId: string) {
    const user = users.get(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    let profile: any | null = null;
    for (const p of profiles.values()) {
      if (p.userId === userId) {
        profile = p;
        break;
      }
    }

    if (!profile) {
      throw new AppError('Profile not found', 404);
    }

    const { password, verificationToken, resetToken, ...safeUser } = user;

    return {
      ...safeUser,
      profile,
    };
  }

  async updateProfile(userId: string, data: UpdateProfileData) {
    const user = users.get(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    let profile: any | null = null;
    for (const p of profiles.values()) {
      if (p.userId === userId) {
        profile = p;
        break;
      }
    }

    if (!profile) {
      throw new AppError('Profile not found', 404);
    }

    // Update profile with onboarding data
    if (data.fullName !== undefined) profile.fullName = data.fullName;
    if (data.bio !== undefined) profile.bio = data.bio;
    if (data.phone !== undefined) profile.phone = data.phone;
    if (data.location !== undefined) profile.location = data.location;
    if (data.dateOfBirth !== undefined) profile.dateOfBirth = new Date(data.dateOfBirth);
    if (data.interests !== undefined) profile.interests = data.interests;
    if (data.faculty !== undefined) profile.faculty = data.faculty;
    if (data.year !== undefined) profile.year = data.year;
    if (data.studentId !== undefined) profile.studentId = data.studentId;
    if (data.challenges !== undefined) profile.challenges = data.challenges;
    if (data.otherChallenge !== undefined) profile.otherChallenge = data.otherChallenge;
    if (data.personality !== undefined) profile.personality = data.personality;
    if (data.availableDays !== undefined) profile.availableDays = data.availableDays;
    if (data.timeSlots !== undefined) profile.timeSlots = data.timeSlots;
    if (data.commStyle !== undefined) profile.commStyle = data.commStyle;
    if (data.aboutYou !== undefined) profile.aboutYou = data.aboutYou;

    profile.updatedAt = new Date();

    logger.info(`Profile updated for user ${userId}`, {
      faculty: profile.faculty,
      interests: profile.interests,
      challenges: profile.challenges,
    });

    return profile;
  }

  async getAllUsers() {
    const allUsers: any[] = [];
    for (const user of users.values()) {
      let profile: any | null = null;
      for (const p of profiles.values()) {
        if (p.userId === user.id) {
          profile = p;
          break;
        }
      }

      const { password, verificationToken, resetToken, ...safeUser } = user;
      allUsers.push({
        ...safeUser,
        profile,
      });
    }
    return allUsers;
  }
}
