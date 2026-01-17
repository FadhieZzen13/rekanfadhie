# 🎓 REKAN - Mentor-Mentee Matching Platform

## 📋 Table of Contents

- [System Overview](#system-overview)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Completed Features](#completed-features)
- [Pending Features](#pending-features)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Setup & Installation](#setup--installation)
- [Deployment Guide](#deployment-guide)
- [Security Considerations](#security-considerations)

---

## 🎯 System Overview

**REKAN** is a full-stack mentor-mentee matching platform built for educational institutions, specifically designed to connect students with experienced mentors based on skills, interests, and availability.

### Core Capabilities

- 🔐 **Secure Authentication** - JWT-based auth with email verification
- 👥 **Smart Matching** - AI-powered algorithm matching students with mentors
- 📅 **Session Booking** - Complete booking lifecycle management
- 💬 **Real-time Chat** - WebSocket-based messaging with Socket.IO
- 📊 **Dashboard Analytics** - Comprehensive stats for students and mentors
- ⭐ **Feedback System** - Rating and review mechanism
- 🤖 **AI Chatbot** - Intelligent assistant for platform guidance

### Platform Roles

- **Student** - Seeks mentorship and books sessions
- **Mentor** - Provides guidance and manages sessions
- **Admin** - Platform management and moderation

---

## 🏗️ Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   React UI   │  │  Socket.IO   │  │  API Client  │      │
│  │  (TypeScript)│  │   Client     │  │   (Axios)    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                  API Gateway / Load Balancer                 │
└─────────────────────────────────────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend Services                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │             Express.js + TypeScript                   │   │
│  │  ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐    │   │
│  │  │ Auth   │  │ Users  │  │Mentors │  │Booking │    │   │
│  │  │Service │  │Service │  │Service │  │Service │    │   │
│  │  └────────┘  └────────┘  └────────┘  └────────┘    │   │
│  │  ┌────────┐  ┌────────┐  ┌────────┐                │   │
│  │  │Matching│  │Message │  │Dashboard│                │   │
│  │  │Service │  │Service │  │Service  │                │   │
│  │  └────────┘  └────────┘  └────────┘                │   │
│  └──────────────────────────────────────────────────────┘   │
│                            ▼                                 │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              Socket.IO Server                         │   │
│  │  (Real-time messaging, typing indicators, presence)   │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Data Layer                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  PostgreSQL  │  │    Redis     │  │  File Storage│      │
│  │  (Prisma ORM)│  │   (Cache)    │  │  (S3/Cloud)  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                  External Services                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Resend     │  │   OpenAI/    │  │  Monitoring  │      │
│  │  (Email)     │  │   Claude     │  │  (Sentry)    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

### Clean Architecture Pattern

```
┌─────────────────────────────────────────┐
│           Presentation Layer            │
│  (Controllers - HTTP Request Handling)  │
└─────────────────────────────────────────┘
                   ▼
┌─────────────────────────────────────────┐
│          Business Logic Layer           │
│     (Services - Core Application        │
│      Logic, Validation, Processing)     │
└─────────────────────────────────────────┘
                   ▼
┌─────────────────────────────────────────┐
│           Data Access Layer             │
│  (Repositories - Database Abstraction)  │
└─────────────────────────────────────────┘
                   ▼
┌─────────────────────────────────────────┐
│            Database Layer               │
│    (PostgreSQL via Prisma ORM)          │
└─────────────────────────────────────────┘
```

---

## 🛠️ Technology Stack

### Backend

| Technology     | Purpose                 | Version    |
| -------------- | ----------------------- | ---------- |
| **Node.js**    | Runtime Environment     | Latest LTS |
| **TypeScript** | Programming Language    | 5.x        |
| **Express.js** | Web Framework           | 4.21+      |
| **Prisma**     | ORM & Database Toolkit  | 5.22+      |
| **PostgreSQL** | Primary Database        | 14+        |
| **Redis**      | Caching & Session Store | 7+         |
| **Socket.IO**  | Real-time Communication | 4.8+       |
| **JWT**        | Authentication          | 9.0+       |
| **Bcrypt**     | Password Hashing        | 5.1+       |
| **Zod**        | Input Validation        | 3.23+      |
| **Winston**    | Logging                 | 3.17+      |
| **Multer**     | File Upload             | 1.4+       |
| **Swagger**    | API Documentation       | Latest     |

### Frontend

| Technology           | Purpose              | Version |
| -------------------- | -------------------- | ------- |
| **React**            | UI Framework         | 18+     |
| **TypeScript**       | Programming Language | 5.x     |
| **Vite**             | Build Tool           | 5+      |
| **TailwindCSS**      | CSS Framework        | 3+      |
| **Shadcn/ui**        | UI Component Library | Latest  |
| **React Router**     | Client-side Routing  | 6+      |
| **Axios**            | HTTP Client          | 1.7+    |
| **Socket.IO Client** | WebSocket Client     | 4.8+    |

### DevOps & Tools

| Tool               | Purpose          |
| ------------------ | ---------------- |
| **Git**            | Version Control  |
| **Docker**         | Containerization |
| **GitHub Actions** | CI/CD Pipeline   |
| **Sentry**         | Error Monitoring |
| **Resend**         | Email Service    |

---

## 📁 Project Structure

```
rekan/
├── backend/                      # Backend Node.js Application
│   ├── prisma/
│   │   ├── schema.prisma        # Database schema (15 models)
│   │   └── seed.ts              # Database seeding script
│   ├── src/
│   │   ├── config/              # Configuration files
│   │   │   ├── database.ts      # Prisma client configuration
│   │   │   ├── redis.ts         # Redis client setup
│   │   │   ├── socket.ts        # Socket.IO configuration
│   │   │   └── swagger.ts       # Swagger/OpenAPI setup
│   │   ├── controllers/         # Request handlers (7 files)
│   │   │   ├── auth.controller.ts
│   │   │   ├── user.controller.ts
│   │   │   ├── mentor.controller.ts
│   │   │   ├── matching.controller.ts
│   │   │   ├── booking.controller.ts
│   │   │   ├── dashboard.controller.ts
│   │   │   └── message.controller.ts
│   │   ├── services/            # Business logic (7 files)
│   │   │   ├── auth.service.ts
│   │   │   ├── user.service.ts
│   │   │   ├── mentor.service.ts
│   │   │   ├── matching.service.ts
│   │   │   ├── booking.service.ts
│   │   │   ├── dashboard.service.ts
│   │   │   └── message.service.ts
│   │   ├── middlewares/         # Express middlewares
│   │   │   ├── authMiddleware.ts      # JWT verification
│   │   │   ├── roleMiddleware.ts      # RBAC
│   │   │   ├── errorHandler.ts        # Global error handler
│   │   │   ├── rateLimiter.ts         # Rate limiting
│   │   │   └── requestLogger.ts       # Request logging
│   │   ├── routes/              # API routes (10 files)
│   │   │   ├── auth.routes.ts
│   │   │   ├── user.routes.ts
│   │   │   ├── mentor.routes.ts
│   │   │   ├── matching.routes.ts
│   │   │   ├── booking.routes.ts
│   │   │   ├── dashboard.routes.ts
│   │   │   ├── message.routes.ts
│   │   │   └── ...
│   │   ├── utils/               # Utility functions
│   │   │   ├── jwt.ts
│   │   │   ├── password.ts
│   │   │   ├── validation.ts
│   │   │   ├── logger.ts
│   │   │   └── token.ts
│   │   └── server.ts            # Application entry point
│   ├── package.json
│   └── tsconfig.json
│
├── ml-service/                  # Python ML Service
│   ├── main.py                  # FastAPI application
│   ├── requirements.txt         # Python dependencies
│   ├── Dockerfile               # Container configuration
│   └── README.md
│
├── src/                         # Frontend React Application
│   ├── components/              # React components
│   │   ├── layout/              # Layout components
│   │   ├── landing/             # Landing page components
│   │   ├── ui/                  # Shadcn UI components
│   │   ├── NavLink.tsx
│   │   └── ProtectedRoute.tsx
│   ├── contexts/
│   │   └── AuthContext.tsx      # Global auth state
│   ├── pages/                   # Page components
│   │   ├── Index.tsx            # Landing page
│   │   ├── StudentDashboard.tsx
│   │   ├── MentorDashboard.tsx
│   │   ├── Messages.tsx
│   │   ├── Profile.tsx
│   │   ├── Settings.tsx
│   │   ├── Chatbot.tsx
│   │   └── ...
│   ├── services/                # API service layer
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── mentor.service.ts
│   │   ├── booking.service.ts
│   │   ├── matching.service.ts
│   │   ├── dashboard.service.ts
│   │   └── message.service.ts
│   ├── lib/
│   │   ├── api-client.ts        # Axios instance
│   │   ├── socket.ts            # Socket.IO client
│   │   └── utils.ts
│   ├── App.tsx                  # Root component
│   └── main.tsx                 # Entry point
│
├── public/                      # Static assets
├── shared/                      # Shared types/utilities
├── .env.example                 # Environment variables template
├── package.json
└── README.md
```

---

## ✅ Completed Features

### 1. Authentication & Authorization (100%)

**Status**: ✅ Production Ready

**Features Implemented**:

- ✅ User registration (Student & Mentor roles)
- ✅ Email verification with token generation
- ✅ Login with JWT access tokens (15 min expiry)
- ✅ Refresh token mechanism (7 days)
- ✅ Secure logout with token invalidation
- ✅ Forgot password flow
- ✅ Reset password with token validation
- ✅ Password hashing (bcrypt, 12 rounds)
- ✅ Role-Based Access Control (STUDENT, MENTOR, ADMIN)
- ✅ Rate limiting (5 attempts per 15 minutes)

**API Endpoints** (7):

```
POST   /api/v1/auth/register        - User registration
POST   /api/v1/auth/login           - User login
POST   /api/v1/auth/logout          - User logout
POST   /api/v1/auth/verify-email    - Email verification
POST   /api/v1/auth/refresh-token   - Refresh access token
POST   /api/v1/auth/forgot-password - Request password reset
POST   /api/v1/auth/reset-password  - Reset password with token
```

**Security Measures**:

- JWT with secure signing algorithm (HS256)
- Refresh token rotation
- Redis-based token blacklisting
- Password strength validation (min 8 chars, uppercase, lowercase, number)
- Email uniqueness validation
- CORS protection
- Helmet.js security headers

---

### 2. User Profile Management (100%)

**Status**: ✅ Production Ready

**Features Implemented**:

- ✅ Get authenticated user profile
- ✅ Update profile information (bio, location, interests)
- ✅ Upload profile avatar (with Multer, 5MB limit)
- ✅ View public user profiles
- ✅ Redis caching (1 hour TTL)
- ✅ Privacy settings enforcement

**API Endpoints** (4):

```
GET    /api/v1/users/profile       - Get current user profile
PUT    /api/v1/users/profile       - Update user profile
POST   /api/v1/users/avatar        - Upload profile picture
GET    /api/v1/users/:id           - Get public profile
```

**Profile Fields**:

- Full name, bio, location
- Avatar URL
- Interests (array)
- Academic info (faculty, year of study)
- Contact preferences

---

### 3. Mentor Profile System (100%)

**Status**: ✅ Production Ready

**Features Implemented**:

- ✅ List all mentors with advanced filtering
- ✅ Get detailed mentor profile with reviews
- ✅ Update mentor-specific information
- ✅ Manage availability and time slots
- ✅ Admin verification system
- ✅ Rating calculation and display
- ✅ Skills-based search

**API Endpoints** (5):

```
GET    /api/v1/mentors              - List mentors (with filters)
GET    /api/v1/mentors/:id          - Get mentor details
PUT    /api/v1/mentors/profile      - Update mentor profile (MENTOR only)
PUT    /api/v1/mentors/availability - Update availability slots
POST   /api/v1/mentors/verify       - Verify mentor (ADMIN only)
```

**Filter Options**:

- Skills (array matching)
- Price range (min/max hourly rate)
- Minimum rating
- Verification status
- Sorting (rating, price, experience)

**Mentor Data**:

- Expertise & skills
- Hourly rate
- Years of experience
- Education & certifications
- Portfolio links
- Average rating & total reviews
- Availability schedule (JSON)

---

### 4. Smart Matching Algorithm (100%)

**Status**: ✅ Production Ready

**Features Implemented**:

- ✅ AI-powered recommendation engine
- ✅ Skills matching with cosine similarity
- ✅ Budget compatibility filtering
- ✅ Language preference overlap
- ✅ Rating-based filtering (minimum 4.0)
- ✅ Weighted scoring system (0-100)
- ✅ Preference storage for future matches

**API Endpoints** (1):

```
POST   /api/v1/matching/recommend   - Get mentor recommendations
```

**Matching Algorithm**:

```typescript
Match Score = (Skills × 50%) + (Language × 10%) +
              (Price Compatibility × 15%) + (Rating × 25%)

Where:
- Skills: Cosine similarity between student needs & mentor expertise
- Language: Overlap percentage of preferred languages
- Price: Compatibility within student's budget range
- Rating: Normalized mentor rating (4.0 minimum)
```

**Request Payload**:

```json
{
  "skills": ["JavaScript", "React", "Node.js"],
  "budget": { "min": 0, "max": 50 },
  "availability": "weekday_morning",
  "languages": ["English", "Malay"]
}
```

**Response**: Top 10 mentors with match scores and breakdown

---

### 5. Booking & Session Management (100%)

**Status**: ✅ Production Ready

**Features Implemented**:

- ✅ Request session booking
- ✅ View student bookings (with status filters)
- ✅ View mentor bookings (with status filters)
- ✅ Accept/Reject booking requests
- ✅ Mark sessions as completed
- ✅ Cancel bookings with reasons
- ✅ Overlap detection and validation
- ✅ Notification creation on status changes

**API Endpoints** (7):

```
POST   /api/v1/bookings/request          - Create booking request
GET    /api/v1/bookings/student          - Get student's bookings
GET    /api/v1/bookings/mentor           - Get mentor's bookings
PUT    /api/v1/bookings/:id/accept       - Accept booking (MENTOR)
PUT    /api/v1/bookings/:id/reject       - Reject booking (MENTOR)
PUT    /api/v1/bookings/:id/complete     - Mark as completed
PUT    /api/v1/bookings/:id/cancel       - Cancel booking
```

**Booking Lifecycle**:

```
PENDING → ACCEPTED → COMPLETED
    ↓         ↓
REJECTED  CANCELLED
```

**Validation Rules**:

- Mentor must be verified
- No double-booking (time overlap check)
- Future dates only
- Participants can cancel before completion
- Cannot modify completed/cancelled bookings

---

### 6. Dashboard Analytics (100%)

**Status**: ✅ Production Ready

**Features Implemented**:

- ✅ Student dashboard with progress tracking
- ✅ Mentor dashboard with earnings & stats
- ✅ Upcoming sessions display
- ✅ Performance metrics
- ✅ Activity feed
- ✅ Monthly statistics (6-month trend)
- ✅ Redis caching (5 minutes)

**API Endpoints** (2):

```
GET    /api/v1/dashboard/student    - Student dashboard data
GET    /api/v1/dashboard/mentor     - Mentor dashboard data
```

**Student Dashboard Data**:

- Upcoming sessions (next 5)
- Progress stats (completed sessions, total hours)
- Current mentors list
- Recommended mentors (based on preferences)
- Recent activities (notifications)
- Pending bookings count

**Mentor Dashboard Data**:

- Upcoming sessions
- Current students list
- Total completed sessions
- Total earnings (calculated)
- Current students count
- Pending requests count
- Average rating & total reviews
- Pending booking requests (detailed)
- Monthly stats (last 6 months)
- Recent activities

---

### 7. Real-time Chat System (100%)

**Status**: ✅ Production Ready

**Features Implemented**:

- ✅ Socket.IO server with JWT authentication
- ✅ Real-time message delivery
- ✅ Typing indicators
- ✅ Read receipts
- ✅ Conversation management
- ✅ Message history with pagination
- ✅ HTTP fallback endpoints
- ✅ Room-based messaging

**Socket.IO Events**:

```
connection      - User connects with JWT
join_room       - Join conversation
send_message    - Send real-time message
new_message     - Broadcast to room
typing          - User typing indicator
user_typing     - Broadcast typing status
mark_read       - Mark message as read
message_read    - Notify sender
leave_room      - Leave conversation
disconnect      - Handle disconnect
```

**HTTP API Endpoints** (5):

```
POST   /api/v1/messages/send                       - Send message (fallback)
GET    /api/v1/messages/conversations              - List all conversations
GET    /api/v1/messages/:conversationId            - Get chat history
PUT    /api/v1/messages/:messageId/read            - Mark message as read
PUT    /api/v1/messages/conversation/:id/read      - Mark all as read
```

**Features**:

- Automatic conversation creation
- Unread count tracking
- Message pagination
- Participant verification
- Last message timestamp
- Cache invalidation on new messages

---

### 8. Infrastructure & DevOps (100%)

**Status**: ✅ Production Ready

**Completed**:

- ✅ PostgreSQL database with Prisma ORM
- ✅ Redis caching layer with strategic TTLs
- ✅ Winston logging with daily rotation
- ✅ Swagger/OpenAPI documentation
- ✅ Error handling middleware
- ✅ Request logging middleware
- ✅ Rate limiting middleware
- ✅ CORS configuration
- ✅ Helmet.js security headers
- ✅ Environment variable management
- ✅ Database seeding scripts

**Logging Strategy**:

- Error logs → `logs/error-YYYY-MM-DD.log`
- Combined logs → `logs/combined-YYYY-MM-DD.log`
- Log rotation (daily)
- Console output in development

**Caching Strategy**:
| Data Type | TTL | Key Pattern |
|-----------|-----|-------------|
| User Profile | 1 hour | `user:profile:{userId}` |
| Mentor Profile | 30 min | `mentor:profile:{mentorId}` |
| Mentor List | 10 min | `mentors:list:{filters}` |
| Dashboard | 5 min | `dashboard:{role}:{userId}` |
| Conversations | 2 min | `conversations:{userId}` |

---

### 9. Frontend Application (90%)

**Status**: ⚠️ Mostly Complete

**Completed Pages**:

- ✅ Landing page with hero section
- ✅ Authentication modals (login/register)
- ✅ Email verification page
- ✅ Student onboarding flow
- ✅ Mentor onboarding flow
- ✅ Student dashboard (UI complete)
- ✅ Mentor dashboard (UI complete)
- ✅ Mentor matching page
- ✅ Messages/Chat page
- ✅ Profile page
- ✅ Settings page
- ✅ Chatbot page
- ✅ Feedback page

**Frontend Services** (7 API integration layers):

- ✅ auth.service.ts
- ✅ user.service.ts
- ✅ mentor.service.ts
- ✅ booking.service.ts
- ✅ matching.service.ts
- ✅ dashboard.service.ts
- ✅ message.service.ts

**Authentication**:

- ✅ AuthContext for global state
- ✅ ProtectedRoute component with RBAC
- ✅ Auto token refresh on 401
- ✅ localStorage persistence

**Socket.IO Client**:

- ✅ Connection management
- ✅ JWT authentication
- ✅ Auto-reconnection
- ✅ Event helpers (join, send, typing, read)

---

## 🔄 Pending Features

### High Priority (P0) - Critical for Launch

#### 1. Feedback & Rating System (Backend)

**Status**: ❌ Not Started  
**Estimated Time**: 5 hours

**Required Endpoints**:

```
POST   /api/v1/feedback/submit       - Submit feedback after session
GET    /api/v1/feedback/mentor/:id   - Get mentor reviews
GET    /api/v1/feedback/student      - Get student's feedback history
PUT    /api/v1/feedback/:id          - Edit feedback (within 24h)
POST   /api/v1/feedback/:id/report   - Report inappropriate feedback
POST   /api/v1/feedback/moderate     - Admin moderation (ADMIN only)
```

**Requirements**:

- Validate bookingId exists and status = COMPLETED
- Check student hasn't already submitted feedback
- Rating validation (1-5 stars)
- Auto-update mentor's average rating
- Increment mentor's totalReviews count
- Optional: Call ML service for sentiment analysis

---

#### 2. Settings Management (Backend)

**Status**: ❌ Not Started  
**Estimated Time**: 4 hours

**Required Endpoints**:

```
PUT    /api/v1/settings/account          - Update account settings
PUT    /api/v1/settings/password         - Change password
PUT    /api/v1/settings/email-prefs      - Update email preferences
PUT    /api/v1/settings/privacy          - Update privacy settings
DELETE /api/v1/settings/account          - Delete account (soft delete)
```

**Features**:

- Email notification preferences
- Profile visibility controls
- Password change with current password verification
- Language and timezone settings
- Account deletion (GDPR compliance)
- Logout from all devices

---

#### 3. Frontend-Backend Integration

**Status**: ⚠️ 60% Complete  
**Estimated Time**: 2-3 hours

**Needs Connection**:

- [ ] Student Dashboard → Use real API instead of mock data
- [ ] Mentor Dashboard → Complete real-time data fetching
- [ ] Messages page → Connect to Socket.IO + HTTP API
- [ ] Feedback page → Connect to feedback API
- [ ] Settings page → Connect to settings API
- [ ] Real-time notifications → Toast/bell notifications

**Current State**:

- Services are created but some pages still use mock data
- Socket.IO client is ready but not fully integrated in Messages page

---

#### 4. File Upload Storage

**Status**: ⚠️ 50% Complete  
**Estimated Time**: 3 hours

**Current**: Multer stores files in memory buffer  
**Needed**: Cloud storage integration

**Options**:

- AWS S3 (recommended for production)
- Cloudinary (easier setup, includes transformations)
- Azure Blob Storage

**Implementation**:

- Update avatar upload endpoint
- Store file in cloud storage
- Save URL to database
- Return URL to frontend

---

#### 5. Email Service Production Mode

**Status**: ⚠️ Partial (Test Mode Only)  
**Estimated Time**: 1 hour

**Current Issue**:

- Resend is in test mode
- Only sends to `wndhafa@gmail.com`

**Solution**:

- Upgrade Resend to production plan
- OR: Add development mode bypass
- Update domain verification
- Add email templates

---

### Medium Priority (P1) - Important for UX

#### 6. Notification System

**Status**: ❌ Not Started  
**Estimated Time**: 6-8 hours

**Features**:

- Email notifications (booking accepted, new message)
- In-app notification bell with unread count
- Push notifications (optional, using FCM)
- Notification preferences
- Mark as read functionality
- Notification history

**Database**: Already exists (Notification model in schema)

---

#### 7. AI Chatbot Backend

**Status**: ⚠️ Frontend Ready, Backend Missing  
**Estimated Time**: 6 hours

**Required**:

- Choose AI provider (OpenAI GPT-4 or Anthropic Claude)
- POST /api/v1/chatbot/query
- Conversation history storage
- Context building from previous messages
- Intent recognition (FAQ, booking help, recommendations)
- Rate limiting (20 requests/hour)
- Cost tracking

**Frontend**: Already built and waiting for backend

---

#### 8. ML Service Enhancement

**Status**: ⚠️ Scaffolded Only  
**Estimated Time**: 8 hours

**Current**: FastAPI with stub endpoints

**Needed**:

- Implement sentiment analysis (transformers + torch)
- Integrate with feedback submission
- Fine-tune matching algorithm
- Setup Docker container
- Add API authentication
- Deploy ML service separately

---

#### 9. Public Stats API

**Status**: ❌ Not Started  
**Estimated Time**: 2 hours

**Endpoints**:

```
GET    /api/v1/stats/public        - Platform statistics
GET    /api/v1/testimonials        - Published testimonials
```

**Data**:

- Total users, mentors, completed sessions
- Success rate
- Featured testimonials
- Cache for 1 hour

---

### Low Priority (P2) - Nice to Have

#### 10. Testing Suite

**Status**: ❌ Not Started  
**Estimated Time**: 10 hours

- Jest setup
- Unit tests (services)
- Integration tests (API endpoints)
- E2E tests (Playwright/Cypress)
- CI/CD with GitHub Actions

---

#### 11. Payment Integration

**Status**: ❌ Not Started  
**Estimated Time**: 12-15 hours

- Stripe or PayPal integration
- Payment intent creation
- Webhook handling
- Payout to mentors
- Transaction history

---

#### 12. Calendar Integration

**Status**: ❌ Not Started  
**Estimated Time**: 6 hours

- Google Calendar sync
- iCal export
- Timezone handling

---

#### 13. Video Calling

**Status**: ❌ Not Started  
**Estimated Time**: 8-10 hours

- Zoom SDK OR Agora.io
- Start/join from booking
- Recording (optional)

---

#### 14. Admin Dashboard

**Status**: ❌ Not Started  
**Estimated Time**: 10 hours

- User management
- Content moderation
- Analytics & reports
- System health

---

## 📚 API Documentation

### Base URL

```
Development: http://localhost:3000/api/v1
Production:  https://api.rekan.app/api/v1
```

### Authentication

All authenticated endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <access_token>
```

### Response Format

**Success Response**:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

**Error Response**:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### Complete API Reference

#### Authentication Endpoints

| Method | Endpoint                | Auth | Description               |
| ------ | ----------------------- | ---- | ------------------------- |
| POST   | `/auth/register`        | ❌   | Register new user         |
| POST   | `/auth/login`           | ❌   | Login user                |
| POST   | `/auth/logout`          | ✅   | Logout user               |
| POST   | `/auth/verify-email`    | ❌   | Verify email with token   |
| POST   | `/auth/refresh-token`   | ❌   | Refresh access token      |
| POST   | `/auth/forgot-password` | ❌   | Request password reset    |
| POST   | `/auth/reset-password`  | ❌   | Reset password with token |

#### User Endpoints

| Method | Endpoint         | Auth | Role | Description              |
| ------ | ---------------- | ---- | ---- | ------------------------ |
| GET    | `/users/profile` | ✅   | All  | Get current user profile |
| PUT    | `/users/profile` | ✅   | All  | Update user profile      |
| POST   | `/users/avatar`  | ✅   | All  | Upload profile avatar    |
| GET    | `/users/:id`     | ✅   | All  | Get public user profile  |

#### Mentor Endpoints

| Method | Endpoint                | Auth | Role   | Description                 |
| ------ | ----------------------- | ---- | ------ | --------------------------- |
| GET    | `/mentors`              | ✅   | All    | List mentors (with filters) |
| GET    | `/mentors/:id`          | ✅   | All    | Get mentor details          |
| PUT    | `/mentors/profile`      | ✅   | MENTOR | Update mentor profile       |
| PUT    | `/mentors/availability` | ✅   | MENTOR | Update availability         |
| POST   | `/mentors/verify`       | ✅   | ADMIN  | Verify mentor               |

#### Matching Endpoints

| Method | Endpoint              | Auth | Role    | Description                |
| ------ | --------------------- | ---- | ------- | -------------------------- |
| POST   | `/matching/recommend` | ✅   | STUDENT | Get mentor recommendations |

#### Booking Endpoints

| Method | Endpoint                 | Auth | Role    | Description            |
| ------ | ------------------------ | ---- | ------- | ---------------------- |
| POST   | `/bookings/request`      | ✅   | STUDENT | Request booking        |
| GET    | `/bookings/student`      | ✅   | STUDENT | Get student's bookings |
| GET    | `/bookings/mentor`       | ✅   | MENTOR  | Get mentor's bookings  |
| PUT    | `/bookings/:id/accept`   | ✅   | MENTOR  | Accept booking         |
| PUT    | `/bookings/:id/reject`   | ✅   | MENTOR  | Reject booking         |
| PUT    | `/bookings/:id/complete` | ✅   | Both    | Mark as completed      |
| PUT    | `/bookings/:id/cancel`   | ✅   | Both    | Cancel booking         |

#### Dashboard Endpoints

| Method | Endpoint             | Auth | Role    | Description           |
| ------ | -------------------- | ---- | ------- | --------------------- |
| GET    | `/dashboard/student` | ✅   | STUDENT | Get student dashboard |
| GET    | `/dashboard/mentor`  | ✅   | MENTOR  | Get mentor dashboard  |

#### Message Endpoints

| Method | Endpoint                          | Auth | Role | Description                  |
| ------ | --------------------------------- | ---- | ---- | ---------------------------- |
| POST   | `/messages/send`                  | ✅   | All  | Send message (HTTP fallback) |
| GET    | `/messages/conversations`         | ✅   | All  | List conversations           |
| GET    | `/messages/:conversationId`       | ✅   | All  | Get chat history             |
| PUT    | `/messages/:messageId/read`       | ✅   | All  | Mark message as read         |
| PUT    | `/messages/conversation/:id/read` | ✅   | All  | Mark all as read             |

### Swagger Documentation

Interactive API documentation available at:

```
http://localhost:3000/api-docs
```

---

## 🗄️ Database Schema

### Prisma Models (15 Total)

#### Core Models

**User**

```prisma
model User {
  id                String    @id @default(uuid())
  email             String    @unique
  password          String
  role              Role      @default(STUDENT)
  isEmailVerified   Boolean   @default(false)
  emailVerificationToken String?
  resetPasswordToken String?
  resetPasswordExpires DateTime?
  refreshToken      String?
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt

  // Relations
  profile           Profile?
  mentor            Mentor?
  sentMessages      Message[]
  receivedMessages  Message[]
  bookingsAsStudent Booking[]
  bookingsAsMentor  Booking[]
  notifications     Notification[]
  settings          Settings?
  matchingPreferences MatchingPreference?
  feedback          Feedback[]
}
```

**Profile**

```prisma
model Profile {
  id              String   @id @default(uuid())
  userId          String   @unique
  fullName        String
  bio             String?
  avatarUrl       String?
  phone           String?
  location        String?
  faculty         String?
  yearOfStudy     Int?
  interests       String[]
  languages       String[]

  user            User     @relation(fields: [userId], references: [id])
}
```

**Mentor**

```prisma
model Mentor {
  id              String   @id @default(uuid())
  userId          String   @unique
  expertise       String[]
  hourlyRate      Float
  bio             String?
  experience      Int      @default(0)
  rating          Float    @default(0)
  totalReviews    Int      @default(0)
  education       String?
  certifications  String[]
  portfolioLinks  String[]
  isVerified      Boolean  @default(false)
  verifiedAt      DateTime?
  availability    Json?

  user            User     @relation(fields: [userId], references: [id])
  bookings        Booking[]
  feedback        Feedback[]
}
```

**Booking**

```prisma
model Booking {
  id              String   @id @default(uuid())
  studentId       String
  mentorId        String
  sessionDate     DateTime
  duration        Int      @default(60)
  topic           String
  notes           String?
  status          BookingStatus @default(PENDING)
  meetingLink     String?
  cancellationReason String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  student         User     @relation("StudentBookings", fields: [studentId], references: [id])
  mentor          Mentor   @relation(fields: [mentorId], references: [id])
  feedback        Feedback?
}

enum BookingStatus {
  PENDING
  ACCEPTED
  REJECTED
  COMPLETED
  CANCELLED
}
```

**Message** & **Conversation**

```prisma
model Conversation {
  id              String   @id @default(uuid())
  participants    String[]
  lastMessageAt   DateTime @default(now())
  createdAt       DateTime @default(now())

  messages        Message[]
}

model Message {
  id              String   @id @default(uuid())
  conversationId  String
  senderId        String
  receiverId      String
  content         String
  isRead          Boolean  @default(false)
  readAt          DateTime?
  createdAt       DateTime @default(now())

  conversation    Conversation @relation(fields: [conversationId], references: [id])
  sender          User     @relation("SentMessages", fields: [senderId], references: [id])
  receiver        User     @relation("ReceivedMessages", fields: [receiverId], references: [id])
}
```

**Feedback**

```prisma
model Feedback {
  id              String   @id @default(uuid())
  bookingId       String   @unique
  studentId       String
  mentorId        String
  rating          Int      @db.SmallInt
  comment         String?
  isPublic        Boolean  @default(true)
  isReported      Boolean  @default(false)
  reportReason    String?
  sentiment       String?
  sentimentScore  Float?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  booking         Booking  @relation(fields: [bookingId], references: [id])
  student         User     @relation(fields: [studentId], references: [id])
  mentor          Mentor   @relation(fields: [mentorId], references: [id])
}
```

**Notification**

```prisma
model Notification {
  id              String   @id @default(uuid())
  userId          String
  type            NotificationType
  title           String
  message         String
  isRead          Boolean  @default(false)
  relatedId       String?
  createdAt       DateTime @default(now())

  user            User     @relation(fields: [userId], references: [id])
}

enum NotificationType {
  BOOKING_REQUEST
  BOOKING_ACCEPTED
  BOOKING_REJECTED
  BOOKING_CANCELLED
  NEW_MESSAGE
  FEEDBACK_RECEIVED
  SYSTEM
}
```

#### Supporting Models

- **Settings** - User preferences
- **MatchingPreference** - Stored student preferences for matching
- **Stats** - Platform statistics
- **Testimonial** - Featured testimonials

### Database Indexes

```prisma
@@index([email])
@@index([userId])
@@index([mentorId, studentId])
@@index([conversationId, createdAt])
@@index([userId, isRead])
@@index([createdAt])
```

---

## 🚀 Setup & Installation

### Prerequisites

- Node.js 18+ LTS
- PostgreSQL 14+
- Redis 7+
- npm or yarn
- Git

### Backend Setup

1. **Clone Repository**

```bash
git clone https://github.com/your-repo/rekan.git
cd rekan/backend
```

2. **Install Dependencies**

```bash
npm install
```

3. **Environment Configuration**
   Create `.env` file:

```env
# Server
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/rekan_db"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=your-refresh-token-secret
REFRESH_TOKEN_EXPIRES_IN=7d

# Email (Resend)
RESEND_API_KEY=re_your_resend_api_key
FROM_EMAIL=noreply@rekan.app

# CORS
CORS_ORIGIN=http://localhost:5173

# File Upload
MAX_FILE_SIZE=5242880

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=5
```

4. **Database Setup**

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database
npx prisma db seed
```

5. **Start Redis**

```bash
redis-server
```

6. **Start Development Server**

```bash
npm run dev
```

Backend should be running at `http://localhost:3000`

---

### Frontend Setup

1. **Navigate to Root Directory**

```bash
cd ..  # From backend/ to root
```

2. **Install Dependencies**

```bash
npm install
```

3. **Environment Configuration**
   Create `.env` file:

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_SOCKET_URL=http://localhost:3000
```

4. **Start Development Server**

```bash
npm run dev
```

Frontend should be running at `http://localhost:5173`

---

### ML Service Setup (Optional)

1. **Navigate to ML Service**

```bash
cd ml-service
```

2. **Create Virtual Environment**

```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
```

3. **Install Dependencies**

```bash
pip install -r requirements.txt
```

4. **Start FastAPI Server**

```bash
uvicorn main:app --reload --port 8000
```

ML Service should be running at `http://localhost:8000`

---

## 🌐 Deployment Guide

### Backend Deployment Options

#### Option 1: Railway (Recommended for MVP)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Create new project
railway init

# Add PostgreSQL
railway add postgresql

# Add Redis
railway add redis

# Deploy
railway up
```

#### Option 2: Render

1. Connect GitHub repository
2. Create new Web Service
3. Add PostgreSQL database
4. Add Redis instance
5. Set environment variables
6. Deploy

#### Option 3: AWS (Production)

- EC2 for compute
- RDS for PostgreSQL
- ElastiCache for Redis
- S3 for file storage
- CloudFront for CDN
- Load Balancer for scaling

### Frontend Deployment Options

#### Option 1: Vercel (Recommended)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Production deploy
vercel --prod
```

#### Option 2: Netlify

1. Connect GitHub repository
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Deploy

### Environment Variables (Production)

- Update all secrets
- Use secure JWT keys (32+ characters)
- Enable HTTPS
- Configure CORS properly
- Set production database URLs
- Enable Redis TLS
- Configure email domain

### Post-Deployment Checklist

- [ ] Database migrations applied
- [ ] Database seeded (if needed)
- [ ] Redis connection verified
- [ ] Email sending works
- [ ] File upload works
- [ ] Socket.IO connects
- [ ] CORS configured
- [ ] Error monitoring (Sentry) setup
- [ ] SSL/TLS enabled
- [ ] Domain configured
- [ ] Performance monitoring enabled

---

## 🔒 Security Considerations

### Implemented Security Measures

- ✅ JWT with short expiry (15 minutes)
- ✅ Refresh token rotation
- ✅ Password hashing (bcrypt, 12 rounds)
- ✅ Rate limiting on sensitive endpoints
- ✅ Helmet.js security headers
- ✅ CORS protection
- ✅ Input validation (Zod)
- ✅ SQL injection prevention (Prisma)
- ✅ XSS protection (React escaping)
- ✅ Token blacklisting (Redis)
- ✅ Email verification
- ✅ Role-based access control

### Additional Recommendations

- [ ] Implement CSRF tokens for state-changing operations
- [ ] Add 2FA for admin accounts
- [ ] Implement API rate limiting per user
- [ ] Add request signing for ML service
- [ ] Enable audit logging for sensitive operations
- [ ] Implement IP whitelisting for admin routes
- [ ] Add DDoS protection (Cloudflare)
- [ ] Regular security audits
- [ ] Dependency vulnerability scanning
- [ ] Penetration testing before production launch

### OWASP Top 10 Compliance

- ✅ A01: Broken Access Control → RBAC implemented
- ✅ A02: Cryptographic Failures → bcrypt + JWT
- ✅ A03: Injection → Prisma ORM + Zod validation
- ✅ A04: Insecure Design → Clean architecture
- ✅ A05: Security Misconfiguration → Helmet + CORS
- ✅ A06: Vulnerable Components → Regular updates
- ✅ A07: Authentication Failures → JWT + refresh tokens
- ✅ A08: Data Integrity → Validation + transactions
- ⚠️ A09: Logging Failures → Winston (needs monitoring)
- ⚠️ A10: SSRF → Needs validation for user-provided URLs

---

## 📊 Performance Optimization

### Current Optimizations

- Redis caching with strategic TTLs
- Database indexes on frequently queried fields
- Pagination on list endpoints
- Connection pooling (Prisma)
- Lazy loading in frontend
- Code splitting (Vite)

### Future Optimizations

- CDN for static assets
- Image optimization (WebP, lazy load)
- Database query optimization
- API response compression
- Frontend bundle optimization
- Service worker for offline support
- GraphQL for flexible queries (optional)

---

## 📈 Monitoring & Logging

### Logging (Winston)

- Error logs: Critical issues
- Combined logs: All HTTP requests
- Daily rotation: Automatic log cleanup
- Log levels: error, warn, info, debug

### Recommended Monitoring Tools

- **Sentry** - Error tracking
- **DataDog** - APM & infrastructure
- **LogRocket** - Session replay
- **Google Analytics** - User analytics
- **Grafana** - Custom dashboards

---

## 🧪 Testing Strategy

### Unit Tests

- Services layer (business logic)
- Utility functions
- Validation schemas

### Integration Tests

- API endpoints
- Database operations
- Authentication flow

### E2E Tests

- User registration & login
- Booking creation flow
- Chat functionality
- Profile management

### Test Tools

- Jest (unit & integration)
- Supertest (API testing)
- Playwright (E2E)

---

## 📝 Changelog

### Version 1.0.0 (Current)

- ✅ Complete authentication system
- ✅ User & mentor profiles
- ✅ Smart matching algorithm
- ✅ Booking management
- ✅ Real-time chat
- ✅ Dashboard analytics
- ✅ Frontend UI components

### Upcoming Version 1.1.0

- [ ] Feedback & rating system
- [ ] Settings management
- [ ] File upload (cloud storage)
- [ ] AI chatbot backend
- [ ] Notification system

---

## 👥 Contributing

### Development Workflow

1. Create feature branch from `main`
2. Make changes with descriptive commits
3. Write/update tests
4. Update documentation
5. Submit pull request
6. Code review
7. Merge to `main`

### Code Standards

- TypeScript strict mode
- ESLint + Prettier
- Conventional commits
- Clean architecture
- Comprehensive comments

---

## 📞 Support & Contact

### Documentation

- API Docs: `http://localhost:3000/api-docs`
- Prisma Studio: `npx prisma studio`

### Issues

- Report bugs via GitHub Issues
- Feature requests welcome
- Security issues: email security@rekan.app

---

## 📄 License

MIT License - See LICENSE file for details

---

**Last Updated**: January 9, 2026  
**Version**: 1.0.0  
**Status**: MVP - Ready for Testing Phase  
**Completion**: Phase 1 Complete (38 endpoints), Phase 2 Pending

---

## 🎯 Quick Reference

### MVP Launch Checklist

- [x] Authentication (7 endpoints) - 100%
- [x] User Management (4 endpoints) - 100%
- [x] Mentor System (5 endpoints) - 100%
- [x] Matching (1 endpoint) - 100%
- [x] Booking (7 endpoints) - 100%
- [x] Dashboard (2 endpoints) - 100%
- [x] Chat (5 endpoints + Socket.IO) - 100%
- [ ] Feedback (6 endpoints) - 0%
- [ ] Settings (5 endpoints) - 0%
- [ ] Frontend Integration - 60%
- [ ] File Storage - 50%
- [ ] Email Production - 50%

### Time to Launch: ~20-25 hours of development remaining

---

_For detailed technical specifications, see individual service files and API documentation._
