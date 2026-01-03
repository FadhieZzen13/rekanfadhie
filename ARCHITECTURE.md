# 🏗️ REKAN BACKEND - ARCHITECTURE DOCUMENTATION

## 📐 System Overview

Rekan is a mentor-mentee matching platform built with a **clean architecture** approach, emphasizing separation of concerns, testability, and scalability.

---

## 🎯 Architecture Patterns

### 1. **Clean Architecture (Layered)**

```
┌─────────────────────────────────────────────┐
│           Presentation Layer                │
│  (Routes, Controllers, Middlewares)         │
└────────────────┬────────────────────────────┘
                 │
┌────────────────▼────────────────────────────┐
│           Business Logic Layer              │
│            (Services)                       │
└────────────────┬────────────────────────────┘
                 │
┌────────────────▼────────────────────────────┐
│         Data Access Layer                   │
│    (Repositories, Prisma ORM)               │
└────────────────┬────────────────────────────┘
                 │
┌────────────────▼────────────────────────────┐
│            Database Layer                   │
│       (PostgreSQL, Redis)                   │
└─────────────────────────────────────────────┘
```

### 2. **Request Flow**

```
HTTP Request
    │
    ▼
Middlewares (Auth, Validation, Logging)
    │
    ▼
Route Handler
    │
    ▼
Controller (Request/Response handling)
    │
    ▼
Service (Business Logic)
    │
    ▼
Repository (Data Access)
    │
    ▼
Database (PostgreSQL/Redis)
    │
    ▼
Response
```

---

## 📁 Directory Structure Explained

### `/src/config/`
**Purpose**: Configuration files for external services

- `database.ts` - Prisma client singleton with logging
- `redis.ts` - Redis client with caching helpers
- `socket.ts` - Socket.IO configuration and events
- `swagger.ts` - OpenAPI documentation setup

### `/src/controllers/`
**Purpose**: Handle HTTP requests and responses

**Responsibilities**:
- Parse request data
- Call appropriate service methods
- Format response
- Handle HTTP status codes

**Example**:
```typescript
export class AuthController {
  async login(req, res) {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.json({ success: true, data: result });
  }
}
```

### `/src/services/`
**Purpose**: Business logic and orchestration

**Responsibilities**:
- Implement business rules
- Coordinate between repositories
- Handle transactions
- Call external APIs
- Emit events

**Example**:
```typescript
export class AuthService {
  async login(email, password) {
    const user = await userRepository.findByEmail(email);
    const isValid = await comparePassword(password, user.password);
    if (!isValid) throw new AppError('Invalid credentials');
    const tokens = generateTokens(user);
    return { user, tokens };
  }
}
```

### `/src/repositories/`
**Purpose**: Data access abstraction

**Responsibilities**:
- CRUD operations
- Query building
- Data mapping
- Cache management

**Example**:
```typescript
export class UserRepository {
  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: { profile: true }
    });
  }
}
```

### `/src/middlewares/`
**Purpose**: Request/response interceptors

**Types**:
- `authMiddleware.ts` - JWT verification
- `roleMiddleware.ts` - RBAC authorization
- `errorHandler.ts` - Centralized error handling
- `rateLimiter.ts` - Rate limiting
- `requestLogger.ts` - Request logging

### `/src/routes/`
**Purpose**: Define API endpoints

**Example**:
```typescript
router.post('/login', 
  validate(loginSchema),
  authLimiter,
  authController.login
);
```

### `/src/utils/`
**Purpose**: Reusable helper functions

- `jwt.ts` - Token generation/verification
- `password.ts` - Hashing utilities
- `validation.ts` - Zod schemas
- `logger.ts` - Winston logger
- `token.ts` - Random token generation

---

## 🔐 Authentication & Authorization

### JWT Flow

```
1. User Login
   ├── Validate credentials
   ├── Generate access token (15min)
   ├── Generate refresh token (7 days)
   ├── Store refresh token in DB
   └── Return both tokens

2. API Request
   ├── Extract Bearer token from header
   ├── Verify token with JWT_SECRET
   ├── Attach user to req.user
   └── Continue to controller

3. Token Refresh
   ├── Verify refresh token
   ├── Check token exists in DB
   ├── Generate new access token
   └── Return new access token
```

### Role-Based Access Control (RBAC)

```typescript
// Protect route for mentors only
router.get('/mentor-dashboard',
  authMiddleware,
  roleMiddleware('MENTOR'),
  mentorController.getDashboard
);

// Multiple roles
router.post('/moderate',
  authMiddleware,
  roleMiddleware('ADMIN', 'MODERATOR'),
  moderationController.moderate
);
```

---

## 💾 Database Design

### Prisma Schema Highlights

**User → Profile (1:1)**
```prisma
model User {
  id       String   @id @default(uuid())
  email    String   @unique
  profile  Profile?
}

model Profile {
  id       String @id @default(uuid())
  userId   String @unique
  user     User   @relation(fields: [userId], references: [id])
}
```

**User → Mentor (1:1 Optional)**
```prisma
model User {
  mentor   Mentor?
}

model Mentor {
  userId   String @unique
  user     User   @relation(fields: [userId])
}
```

**Many-to-Many (Conversations)**
```prisma
model User {
  conversations ConversationUser[]
}

model Conversation {
  participants ConversationUser[]
}

model ConversationUser {
  userId         String
  conversationId String
  user           User         @relation(...)
  conversation   Conversation @relation(...)
  @@unique([conversationId, userId])
}
```

---

## 🚀 Caching Strategy

### Redis Cache Patterns

**Cache-Aside (Lazy Loading)**
```typescript
async getProfile(userId) {
  // 1. Check cache
  const cached = await cacheService.get(`user:${userId}`);
  if (cached) return cached;

  // 2. Query database
  const user = await prisma.user.findUnique(...);

  // 3. Store in cache
  await cacheService.set(`user:${userId}`, user, 3600);
  
  return user;
}
```

**Cache Invalidation**
```typescript
async updateProfile(userId, data) {
  // 1. Update database
  const updated = await prisma.user.update(...);

  // 2. Invalidate cache
  await cacheService.del(`user:${userId}`);

  return updated;
}
```

**Cache Patterns Used**:
- User profiles: 1 hour TTL
- Mentor listings: 10 min TTL
- Dashboard data: 5 min TTL
- Session data: Until logout

---

## 🔌 Real-time Communication (Socket.IO)

### Architecture

```
Client (Frontend)
    │
    │ Socket.IO Connection (WebSocket/Long-polling)
    ▼
Socket.IO Server (Backend)
    │
    ├─ Authentication Middleware (JWT)
    ├─ Join Rooms (Conversations)
    ├─ Event Handlers
    │   ├─ send_message
    │   ├─ typing
    │   └─ mark_read
    └─ Emit Events
        ├─ new_message
        ├─ user_typing
        └─ message_read
```

### Event Flow

```
User A sends message
    │
    ▼
Socket event: send_message
    │
    ▼
Validate user is in conversation
    │
    ▼
Save message to PostgreSQL
    │
    ▼
Update conversation lastMessage
    │
    ▼
Increment unread count for others
    │
    ▼
Emit to all users in room
    │
    ▼
User B receives new_message event
```

---

## 🛡️ Security Measures

### 1. **Authentication Security**
- JWT with short expiry (15min)
- Refresh token rotation
- Token blacklisting on logout
- Brute force protection (rate limiting)

### 2. **Data Security**
- Password hashing (bcrypt, 12 rounds)
- SQL injection prevention (Prisma ORM)
- Input validation (Zod schemas)
- Output sanitization

### 3. **API Security**
- Helmet.js (security headers)
- CORS configuration
- Rate limiting (per IP, per user)
- Request size limits
- File upload validation

### 4. **Network Security**
- HTTPS in production
- Secure cookies
- CSRF protection
- XSS prevention

---

## 📊 Logging Strategy

### Winston Logger Configuration

**Log Levels**:
- `error` - Errors and exceptions
- `warn` - Warning messages
- `info` - General information
- `http` - HTTP requests
- `debug` - Debug information

**Transports**:
- Console (development)
- Daily rotate files (production)
  - `error-YYYY-MM-DD.log` - Error logs only
  - `combined-YYYY-MM-DD.log` - All logs

**What to Log**:
```typescript
// Request logging
logger.http(`${method} ${path} - ${statusCode} (${duration}ms)`);

// Error logging
logger.error('Database error', {
  error: err.message,
  stack: err.stack,
  userId: req.user?.id
});

// Business events
logger.info('User registered', { userId, email, role });
```

---

## 🔄 Error Handling

### Error Hierarchy

```
Error (JavaScript native)
    │
    ▼
AppError (Custom operational error)
    │
    ├── ValidationError (400)
    ├── UnauthorizedError (401)
    ├── ForbiddenError (403)
    ├── NotFoundError (404)
    └── InternalError (500)
```

### Error Handler Middleware

```typescript
app.use((err, req, res, next) => {
  // 1. Log error
  logger.error(err);

  // 2. Determine status code
  const statusCode = err.statusCode || 500;

  // 3. Send response
  res.status(statusCode).json({
    success: false,
    message: err.message,
    ...(isDev && { stack: err.stack })
  });
});
```

---

## 🧪 Testing Strategy

### Test Pyramid

```
        /\
       /  \  E2E Tests (10%)
      /────\
     /      \  Integration Tests (30%)
    /────────\
   /          \  Unit Tests (60%)
  /────────────\
```

### Unit Tests
- Test services in isolation
- Mock repositories
- Test business logic

### Integration Tests
- Test API endpoints
- Use test database
- Test request/response flow

### E2E Tests
- Test complete user flows
- Use staging environment
- Test critical paths

---

## 📈 Performance Optimization

### 1. **Database Optimization**
- Indexes on frequently queried fields
- Connection pooling
- Query optimization
- Pagination for large datasets

### 2. **Caching**
- Redis for frequently accessed data
- Cache invalidation strategies
- Cache warming for popular data

### 3. **API Optimization**
- Response compression
- Field selection (don't return everything)
- Batch operations
- Lazy loading

### 4. **Code Optimization**
- Async/await for I/O operations
- Streaming for large files
- Background jobs for heavy tasks

---

## 🚀 Deployment Architecture

### Production Stack

```
┌──────────────────┐
│   Load Balancer  │
│    (AWS ALB)     │
└────────┬─────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐ ┌──▼────┐
│ API 1 │ │ API 2 │  (Node.js instances)
└───┬───┘ └──┬────┘
    │         │
    └────┬────┘
         │
    ┌────▼────────────────┐
    │                     │
┌───▼─────────┐  ┌───────▼────┐
│  PostgreSQL │  │    Redis    │
│   (RDS)     │  │ (ElastiCache│
└─────────────┘  └─────────────┘
```

### Environment Variables

**Development**:
- Local PostgreSQL
- Local Redis
- Debug logging

**Staging**:
- Cloud database
- Cloud Redis
- Info logging

**Production**:
- Multi-AZ database
- Redis cluster
- Error logging only
- CDN for static assets

---

## 🔧 Monitoring & Observability

### Metrics to Track
- **Performance**: Response time, throughput
- **Availability**: Uptime, error rate
- **Business**: User registrations, sessions booked
- **Infrastructure**: CPU, memory, disk usage

### Tools
- **APM**: Sentry, Datadog, New Relic
- **Logs**: Winston → CloudWatch/ELK Stack
- **Metrics**: Prometheus + Grafana
- **Uptime**: Pingdom, UptimeRobot

---

## 📚 API Design Principles

### RESTful Guidelines

1. **Resource-based URLs**
   - `/api/v1/users` not `/api/v1/getUsers`
   - Use nouns, not verbs

2. **HTTP Methods**
   - GET - Read
   - POST - Create
   - PUT/PATCH - Update
   - DELETE - Delete

3. **Status Codes**
   - 200 - Success
   - 201 - Created
   - 400 - Bad Request
   - 401 - Unauthorized
   - 403 - Forbidden
   - 404 - Not Found
   - 500 - Internal Error

4. **Consistent Response Format**
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {...}
}
```

---

## 🎯 Design Decisions

### Why Prisma?
- Type-safe queries
- Auto-generated TypeScript types
- Migration management
- Excellent developer experience

### Why Redis?
- Fast in-memory caching
- Session storage
- Rate limiting
- Real-time features

### Why Socket.IO?
- WebSocket with fallbacks
- Room-based messaging
- Automatic reconnection
- Excellent browser support

### Why Winston?
- Flexible transports
- Log rotation
- Multiple log levels
- Production-ready

### Why Zod?
- TypeScript-first
- Runtime validation
- Type inference
- Composable schemas

---

## 🔮 Future Considerations

### Scalability
- **Horizontal scaling**: Multiple API instances
- **Database sharding**: For large datasets
- **Microservices**: Split monolith if needed
- **Message queue**: RabbitMQ/Redis for background jobs

### Advanced Features
- **GraphQL**: Consider for complex queries
- **gRPC**: For inter-service communication
- **Event sourcing**: For audit logs
- **CQRS**: Command Query Responsibility Segregation

---

## 📖 Additional Resources

- **Prisma Docs**: https://www.prisma.io/docs
- **Express Best Practices**: https://expressjs.com/en/advanced/best-practice-performance.html
- **Node.js Security**: https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html
- **Clean Architecture**: https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html

---

*Last Updated: December 30, 2025*
*Version: 1.0.0*
*Status: Production Ready (Phase 1)*
