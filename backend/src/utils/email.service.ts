import { Resend } from 'resend';
import { logger } from './logger';

const resend = new Resend(process.env.RESEND_API_KEY);

interface SendVerificationEmailParams {
  to: string;
  token: string;
  name: string;
}

export class EmailService {
  async sendVerificationEmail({ to, token, name }: SendVerificationEmailParams) {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

    // Check if API key is configured
    if (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY === 're_123456789_REPLACE_WITH_YOUR_ACTUAL_KEY') {
      logger.error('❌ Resend API key not configured! Please set RESEND_API_KEY in .env file');
      logger.info(`📧 Would have sent verification email to ${to}`);
      logger.info(`🔗 Verification URL: ${verificationUrl}`);
      logger.warn('⚠️ USER MUST MANUALLY VERIFY - Copy this URL and paste in browser');
      throw new Error('Email service not configured - RESEND_API_KEY missing');
    }

    try {
      logger.info(`📧 Sending verification email to ${to}...`);
      logger.info(`🔗 Verification link: ${verificationUrl}`);
      
      const { data, error } = await resend.emails.send({
        from: process.env.EMAIL_FROM || 'Rekan <onboarding@resend.dev>',
        to: [to],
        subject: '✅ Verify your Rekan account - Action Required',
        html: this.getVerificationEmailTemplate(name, verificationUrl),
      });

      if (error) {
        logger.error('❌ Resend API error:', JSON.stringify(error, null, 2));
        throw new Error(`Email sending failed: ${error.message || JSON.stringify(error)}`);
      }

      logger.info(`✅ Verification email sent successfully to ${to}`, { emailId: data?.id });
      logger.info(`📬 Check inbox at: ${to}`);
      return data;
    } catch (error: any) {
      logger.error('💥 Email service error:', error.message || error);
      throw error;
    }
  }

  async sendPasswordResetEmail(to: string, token: string, name: string) {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    try {
      const { data, error } = await resend.emails.send({
        from: process.env.EMAIL_FROM || 'Rekan <onboarding@resend.dev>',
        to: [to],
        subject: 'Reset your Rekan password',
        html: this.getPasswordResetTemplate(name, resetUrl),
      });

      if (error) {
        logger.error('Failed to send password reset email:', error);
        throw new Error(`Email sending failed: ${error.message}`);
      }

      logger.info(`Password reset email sent to ${to}`, { emailId: data?.id });
      return data;
    } catch (error: any) {
      logger.error('Email service error:', error);
      throw error;
    }
  }

  private getVerificationEmailTemplate(name: string, verificationUrl: string): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify your email</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to Rekan! 🎉</h1>
  </div>
  
  <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 2px solid #e0e0e0;">
    <p style="font-size: 16px; margin-top: 0;">Hi <strong>${name}</strong>,</p>
    
    <p style="font-size: 16px;">Thanks for signing up! We're excited to have you join the Rekan mentorship community.</p>
    
    <p style="font-size: 16px;">To complete your registration and start finding mentors, please verify your email address by clicking the button below:</p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="${verificationUrl}" 
         style="background: #667eea; color: white; padding: 14px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        Verify Email Address
      </a>
    </div>
    
    <p style="font-size: 14px; color: #666;">Or copy and paste this link into your browser:</p>
    <p style="font-size: 13px; color: #667eea; word-break: break-all; background: white; padding: 10px; border-radius: 5px; border: 1px solid #e0e0e0;">
      ${verificationUrl}
    </p>
    
    <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
    
    <p style="font-size: 13px; color: #888; margin-bottom: 5px;">
      This link will expire in 24 hours for security reasons.
    </p>
    <p style="font-size: 13px; color: #888; margin-top: 5px;">
      If you didn't create a Rekan account, you can safely ignore this email.
    </p>
  </div>
  
  <div style="text-align: center; padding: 20px; color: #888; font-size: 12px;">
    <p>© 2025 Rekan - UPM Mentorship Platform</p>
  </div>
</body>
</html>
    `;
  }

  private getPasswordResetTemplate(name: string, resetUrl: string): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset your password</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px;">🔒 Password Reset Request</h1>
  </div>
  
  <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 2px solid #e0e0e0;">
    <p style="font-size: 16px; margin-top: 0;">Hi <strong>${name}</strong>,</p>
    
    <p style="font-size: 16px;">We received a request to reset your Rekan account password.</p>
    
    <p style="font-size: 16px;">Click the button below to choose a new password:</p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="${resetUrl}" 
         style="background: #f5576c; color: white; padding: 14px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        Reset Password
      </a>
    </div>
    
    <p style="font-size: 14px; color: #666;">Or copy and paste this link into your browser:</p>
    <p style="font-size: 13px; color: #f5576c; word-break: break-all; background: white; padding: 10px; border-radius: 5px; border: 1px solid #e0e0e0;">
      ${resetUrl}
    </p>
    
    <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
    
    <p style="font-size: 13px; color: #888; margin-bottom: 5px;">
      This link will expire in 1 hour for security reasons.
    </p>
    <p style="font-size: 13px; color: #888; margin-top: 5px;">
      If you didn't request a password reset, please ignore this email or contact support if you have concerns.
    </p>
  </div>
  
  <div style="text-align: center; padding: 20px; color: #888; font-size: 12px;">
    <p>© 2025 Rekan - UPM Mentorship Platform</p>
  </div>
</body>
</html>
    `;
  }
}

export const emailService = new EmailService();
