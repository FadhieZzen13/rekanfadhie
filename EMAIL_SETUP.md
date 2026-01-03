# Email Verification Setup Guide

## ✅ What's Implemented

Real email verification using **Resend** - a simple, reliable email service with 100 free emails/day.

## 🔑 Get Your Resend API Key (2 minutes)

### Step 1: Sign Up
1. Go to [resend.com](https://resend.com)
2. Click **"Start Building"** or **"Sign Up"**
3. Sign up with your email (no credit card needed!)

### Step 2: Get API Key
1. After signing in, you'll see the dashboard
2. Click **"API Keys"** in the left sidebar
3. Click **"Create API Key"**
4. Name it: `rekan-dev`
5. Copy the API key (starts with `re_`)

### Step 3: Add to Backend

Open `backend/.env` and replace this line:

```env
RESEND_API_KEY=re_123456789_REPLACE_WITH_YOUR_ACTUAL_KEY
```

With your actual key:

```env
RESEND_API_KEY=re_YOUR_ACTUAL_KEY_HERE
```

### Step 4: Configure Email Sender (Optional)

By default, emails come from `onboarding@resend.dev` (Resend's test domain).

**For production**, add your own domain:
1. In Resend dashboard, click **"Domains"**
2. Add your domain (e.g., `rekan.my`)
3. Update `.env`:
   ```env
   EMAIL_FROM=Rekan <noreply@rekan.my>
   ```

## ✨ Features Now Working

### 1. **Registration Email**
When user registers:
- ✅ Beautiful HTML email sent to their inbox
- ✅ Verification link with unique token
- ✅ Link expires in 24 hours
- ✅ Professional email template with branding

### 2. **Resend Verification**
If user didn't receive email:
- ✅ Can request resend from `/verify-email` page
- ✅ New token generated and sent
- ✅ Old token becomes invalid

### 3. **Password Reset Email**
When user forgets password:
- ✅ Reset link sent via email
- ✅ Link expires in 1 hour
- ✅ Secure token-based reset

## 🧪 Testing

### Test Registration Flow:

1. **Start the backend:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Register a new account:**
   - Go to http://localhost:5173
   - Click "Get Started"
   - Use YOUR REAL email (so you can check inbox!)
   - Email: `youremail@student.upm.edu.my`
   - Password: `password123`
   - Click "Create Account"

3. **Check your inbox:**
   - You should receive an email from Rekan
   - Subject: "Verify your Rekan account"
   - Beautiful HTML template with purple gradient header
   - Click "Verify Email Address" button

4. **Email verification:**
   - Clicking the button opens `/verify-email?token=...`
   - You'll see "Email Verified!" message
   - Auto-redirects to onboarding in 3 seconds

5. **Complete onboarding:**
   - Fill all 4 steps
   - Data saved to backend
   - Ready to find mentors!

### Test Resend Email:

1. Register but don't verify
2. Go to `/verify-email` page manually
3. Enter your email in the resend field
4. Click "Resend Verification Email"
5. Check inbox for new email

### Test with Development Domain:

If you haven't set up your own domain yet, Resend provides `onboarding@resend.dev` which works perfectly for testing. The email will:
- ✅ Be delivered to inbox (not spam!)
- ✅ Have full HTML formatting
- ✅ Include working verification links
- ✅ Look professional

## 📧 Email Template Features

### Verification Email
- Purple gradient header with "Welcome to Rekan! 🎉"
- Personalized greeting with user's name
- Big blue "Verify Email Address" button
- Fallback link for copy-paste
- Security notice (24-hour expiry)
- Footer with copyright

### Password Reset Email
- Pink gradient header with "🔒 Password Reset Request"
- Personalized greeting
- Red "Reset Password" button
- Fallback link
- Security notice (1-hour expiry)
- Didn't request? message

## 🔒 Security Features

1. **Token Expiry:** Verification tokens expire after 24 hours
2. **Reset Expiry:** Password reset tokens expire after 1 hour
3. **One-Time Use:** Tokens invalidated after successful use
4. **No Email Enumeration:** Doesn't reveal if email exists
5. **Secure Tokens:** Crypto-random 32-byte tokens

## 📊 Resend Dashboard

After sending emails, check your Resend dashboard to see:
- ✅ Email delivery status
- ✅ Open rates
- ✅ Click rates
- ✅ Bounce/spam reports
- ✅ Full logs of all sent emails

## 🚨 Troubleshooting

### Email Not Received?

1. **Check spam folder** - Sometimes first email goes to spam
2. **Check Resend dashboard** - See if email was sent
3. **Verify API key** - Make sure it's correct in `.env`
4. **Check backend logs** - Look for "Verification email sent" message
5. **Try resend** - Use the resend feature on verification page

### "Email sending failed" error?

1. Check your API key is correct
2. Make sure you didn't exceed 100 emails/day limit
3. Check backend console for detailed error message
4. Verify Resend service is up: [resend.com/status](https://resend.com/status)

### Email looks plain?

Some old email clients don't support HTML. The email includes:
- Full HTML for modern clients
- Fallback text link for older clients

## 💰 Free Tier Limits

**Resend Free Plan:**
- ✅ 100 emails per day
- ✅ 1 team member
- ✅ API access
- ✅ Email logs
- ✅ Webhooks
- ✅ No credit card required

Perfect for development and small projects!

## 🎯 Next Steps

1. **Get Resend API key** (5 minutes)
2. **Add to `.env`** file
3. **Restart backend server**
4. **Test registration** with your real email
5. **Check inbox and verify!**

That's it! Your email verification is now fully functional. 🎉

---

**Need Help?**
- Resend Docs: [resend.com/docs](https://resend.com/docs)
- Resend Status: [resend.com/status](https://resend.com/status)
- Email not working? Check the Troubleshooting section above
