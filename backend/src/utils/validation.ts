import { z } from 'zod';

// Auth validation schemas
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  role: z.enum(['STUDENT', 'MENTOR']),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(1, 'Verification token is required'),
});

export const resendVerificationSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

// Profile validation schemas
export const updateProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  bio: z.string().max(500).optional(),
  phone: z.string().optional(),
  location: z.string().optional(),
  dateOfBirth: z.string().datetime().optional(),
  interests: z.array(z.string()).optional(),
});

// Mentor validation schemas
export const updateMentorProfileSchema = z.object({
  expertise: z.array(z.string()).min(1, 'At least one expertise is required').optional(),
  hourlyRate: z.number().positive('Hourly rate must be positive').optional(),
  yearsExperience: z.number().int().min(0).optional(),
  availability: z.record(z.any()).optional(),
  linkedinUrl: z.string().url().optional(),
  portfolioUrl: z.string().url().optional(),
  languages: z.array(z.string()).optional(),
});

// Booking validation schemas
export const createBookingSchema = z.object({
  mentorId: z.string().uuid('Invalid mentor ID'),
  sessionDate: z.string().datetime('Invalid date format'),
  duration: z.number().int().positive('Duration must be positive').min(15).max(240),
  topic: z.string().min(3, 'Topic must be at least 3 characters'),
  description: z.string().optional(),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(['ACCEPTED', 'REJECTED', 'COMPLETED', 'CANCELLED']),
  notes: z.string().optional(),
});

// Message validation schemas
export const sendMessageSchema = z.object({
  conversationId: z.string().uuid('Invalid conversation ID').optional(),
  recipientId: z.string().uuid('Invalid recipient ID').optional(),
  content: z.string().min(1, 'Message content is required'),
  type: z.enum(['TEXT', 'IMAGE', 'FILE']).optional(),
});

// Feedback validation schemas
export const createFeedbackSchema = z.object({
  bookingId: z.string().uuid('Invalid booking ID'),
  rating: z.number().int().min(1).max(5, 'Rating must be between 1 and 5'),
  comment: z.string().max(1000).optional(),
  isPublic: z.boolean().optional(),
});

export const updateFeedbackSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().max(1000).optional(),
  isPublic: z.boolean().optional(),
});

// Settings validation schemas
export const updateSettingsSchema = z.object({
  emailNotifications: z.boolean().optional(),
  pushNotifications: z.boolean().optional(),
  marketingEmails: z.boolean().optional(),
  profileVisibility: z.enum(['public', 'private', 'connections']).optional(),
  showEmail: z.boolean().optional(),
  showPhone: z.boolean().optional(),
  language: z.string().optional(),
  timezone: z.string().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

// Matching validation schemas
export const matchingRecommendationSchema = z.object({
  skills: z.array(z.string()).optional(),
  budget: z
    .object({
      min: z.number().min(0),
      max: z.number().positive(),
    })
    .optional(),
  availability: z.record(z.any()).optional(),
  experienceLevel: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  languages: z.array(z.string()).optional(),
});

// Chatbot validation schemas
export const chatbotQuerySchema = z.object({
  message: z.string().min(1, 'Message is required'),
  context: z.record(z.any()).optional(),
});

// Validation middleware helper
export const validate = (schema: z.ZodSchema) => {
  return (req: any, res: any, next: any) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        });
      }
      next(error);
    }
  };
};
