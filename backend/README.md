# Rekan Backend API

Complete backend system for Rekan - A mentor-mentee matching platform built with Node.js, Express, TypeScript, PostgreSQL, and Redis.

## 📋 Features

### Phase 1 - Core Features (Implemented)
- ✅ **Authentication System**: JWT-based auth with refresh tokens
- ✅ **User Management**: Profile CRUD operations
- ✅ **Role-Based Access Control**: Student, Mentor, Admin roles
- ✅ **Real-time Chat**: Socket.IO integration
- ✅ **Database Schema**: Complete Prisma schema with all entities
- ✅ **Security**: Helmet, CORS, rate limiting
- ✅ **Logging**: Winston logger with daily rotation
- ✅ **API Documentation**: Swagger/OpenAPI
- ✅ **Redis Caching**: Session & data caching

### Phase 2 - In Progress
- 🔄 Mentor Matching Algorithm
- 🔄 Booking/Session Management
- 🔄 Dashboard APIs
- 🔄 Feedback & Rating System

### Phase 3 - Planned
- 📝 AI Chatbot Integration
- 📝 Sentiment Analysis (Python ML Service)
- 📝 Payment Integration

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18.x
- PostgreSQL >= 14.x
- Redis >= 6.x
- npm or yarn

### Installation

1. **Clone the repository**
```bash
cd backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Setup environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Setup database**
```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# (Optional) Seed database
npm run prisma:seed
```

5. **Start Redis**
```bash
# Make sure Redis is running
redis-server
```

6. **Run development server**
```bash
npm run dev
```

Server will start on `http://localhost:5000`

## 📚 API Documentation

Once the server is running, visit:
- **Swagger UI**: http://localhost:5000/api-docs
- **Health Check**: http://localhost:5000/health

## 🏗️ Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files
│   │   ├── database.ts  # Prisma client
│   │   ├── redis.ts     # Redis client
│   │   ├── socket.ts    # Socket.IO config
│   │   └── swagger.ts   # API documentation
│   ├── controllers/     # Request handlers
│   │   └── auth.controller.ts
│   ├── services/        # Business logic
│   │   └── auth.service.ts
│   ├── repositories/    # Data access layer
│   ├── middlewares/     # Express middlewares
│   │   ├── authMiddleware.ts
│   │   ├── roleMiddleware.ts
│   │   ├── errorHandler.ts
│   │   ├── rateLimiter.ts
│   │   └── requestLogger.ts
│   ├── routes/          # API routes
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   ├── mentor.routes.ts
│   │   ├── booking.routes.ts
│   │   └── ...
│   ├── utils/           # Utility functions
│   │   ├── jwt.ts
│   │   ├── password.ts
│   │   ├── validation.ts
│   │   ├── logger.ts
│   │   └── token.ts
│   └── server.ts        # Application entry point
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.ts          # Seed data
├── package.json
├── tsconfig.json
└── .env.example
```

## 🔑 Authentication Flow

1. **Register**: POST `/api/v1/auth/register`
2. **Verify Email**: POST `/api/v1/auth/verify-email`
3. **Login**: POST `/api/v1/auth/login` → Returns access token & refresh token
4. **Use API**: Include `Authorization: Bearer <access-token>` header
5. **Refresh Token**: POST `/api/v1/auth/refresh-token` when access token expires
6. **Logout**: POST `/api/v1/auth/logout`

## 📡 Real-time Chat (Socket.IO)

### Connection
```javascript
const socket = io('http://localhost:5000', {
  auth: { token: 'your-jwt-token' }
});
```

### Events
- `join_room`: Join a conversation
- `send_message`: Send a message
- `new_message`: Receive new messages
- `typing`: Typing indicator
- `mark_read`: Mark message as read
- `user_typing`: Receive typing status

## 🗄️ Database Models

- **User**: Base user account
- **Profile**: User profile information
- **Mentor**: Mentor-specific data
- **Booking**: Session bookings
- **Conversation**: Chat conversations
- **Message**: Chat messages
- **Feedback**: Reviews and ratings
- **Notification**: User notifications
- **Settings**: User preferences

## 🔒 Environment Variables

See `.env.example` for all required environment variables:
- Database: `DATABASE_URL`
- Redis: `REDIS_URL`
- JWT: `JWT_SECRET`, `REFRESH_TOKEN_SECRET`
- AWS S3: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`
- Email: `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD`
- Frontend: `FRONTEND_URL`, `CORS_ORIGINS`

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 📦 Build & Deploy

```bash
# Build for production
npm run build

# Start production server
npm start
```

## 📝 Scripts

- `npm run dev`: Start development server with hot reload
- `npm run build`: Build TypeScript to JavaScript
- `npm start`: Run production server
- `npm run prisma:generate`: Generate Prisma client
- `npm run prisma:migrate`: Run database migrations
- `npm run prisma:studio`: Open Prisma Studio
- `npm run prisma:seed`: Seed database with test data
- `npm test`: Run tests
- `npm run lint`: Lint code
- `npm run format`: Format code with Prettier

## 🛠️ Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis with ioredis
- **Authentication**: JWT with Passport.js
- **Real-time**: Socket.IO
- **Validation**: Zod
- **Logging**: Winston
- **API Docs**: Swagger/OpenAPI
- **Testing**: Jest

## 📄 License

MIT

## 👥 Contributors

Rekan Team
