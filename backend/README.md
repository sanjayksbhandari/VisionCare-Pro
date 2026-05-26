# VisionCare Pro Backend API

Complete backend implementation for VisionCare Pro - Eye Care Hospital with E-commerce Integration.

## 🏗️ Architecture

### Layered Architecture Pattern
```
├── Controllers     → HTTP Request/Response handling
├── Services        → Business logic implementation
├── Repositories    → Data access layer
├── Database        → PostgreSQL with migrations
├── Cache           → Redis for performance
├── Middleware      → Request processing pipeline
└── Utilities       → Shared functionality
```

### Design Patterns Used
- **Singleton Pattern**: Database, Cache, Logger, Repositories, Services
- **Repository Pattern**: Data access abstraction
- **Factory Pattern**: Error creation, response formatting
- **Middleware Pattern**: Request processing pipeline
- **Strategy Pattern**: Validation, authorization

## 🚀 Features

### Authentication & Authorization
- JWT-based authentication with refresh tokens
- Role-based access control (RBAC)
- Email verification
- Password reset functionality
- Token blacklisting for logout

### Core Modules
1. **User Management**: Profile management, role-based access
2. **Patient Module**: Medical history, appointments, orders
3. **Doctor Module**: Profile, availability, appointments
4. **Appointment System**: Booking, cancellation, rescheduling
5. **E-commerce**: Products, orders, payment processing
6. **Statistics & Analytics**: Comprehensive reporting

### Security Features
- Helmet.js for HTTP headers
- Rate limiting (Redis-backed)
- Input validation (Joi)
- SQL injection prevention
- XSS protection
- CORS configuration

### Performance Optimization
- Redis caching (multi-tier TTL)
- Database connection pooling
- Query optimization with indexes
- Compression middleware
- Response pagination

## 📦 Technology Stack

- **Runtime**: Node.js 20 LTS
- **Framework**: Express.js 4.18
- **Database**: PostgreSQL 15
- **Cache**: Redis 7
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: Joi
- **Logging**: Winston
- **Security**: Helmet, bcrypt
- **Module System**: ES Modules

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/                 # Configuration layer
│   │   ├── environment.js      # Environment variables
│   │   ├── database.js         # PostgreSQL connection
│   │   └── cache.js            # Redis connection
│   │
│   ├── utils/                  # Utilities layer
│   │   ├── logger.js           # Winston logger
│   │   ├── constants.js        # Application constants
│   │   ├── response.js         # Response formatters
│   │   ├── errors.js           # Custom error classes
│   │   ├── helpers.js          # Helper functions
│   │   └── validators.js       # Joi validation schemas
│   │
│   ├── middleware/             # Middleware layer
│   │   ├── authentication.js   # JWT authentication
│   │   ├── authorization.js    # RBAC authorization
│   │   ├── validation.js       # Request validation
│   │   ├── errorHandler.js     # Error handling
│   │   ├── rateLimiter.js      # Rate limiting
│   │   └── requestLogger.js    # Request logging
│   │
│   ├── database/               # Database layer
│   │   ├── migrationManager.js # Migration system
│   │   └── migrations/         # SQL migrations
│   │
│   ├── repositories/           # Data access layer
│   │   ├── BaseRepository.js   # Base CRUD operations
│   │   ├── UserRepository.js
│   │   ├── PatientRepository.js
│   │   ├── DoctorRepository.js
│   │   ├── AppointmentRepository.js
│   │   ├── ProductRepository.js
│   │   └── OrderRepository.js
│   │
│   ├── services/               # Business logic layer
│   │   ├── AuthService.js
│   │   ├── UserService.js
│   │   ├── PatientService.js
│   │   ├── DoctorService.js
│   │   ├── AppointmentService.js
│   │   ├── ProductService.js
│   │   └── OrderService.js
│   │
│   ├── controllers/            # HTTP controllers
│   │   ├── AuthController.js
│   │   ├── UserController.js
│   │   ├── PatientController.js
│   │   ├── DoctorController.js
│   │   ├── AppointmentController.js
│   │   ├── ProductController.js
│   │   └── OrderController.js
│   │
│   ├── routes/                 # API routes
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── patientRoutes.js
│   │   ├── doctorRoutes.js
│   │   ├── appointmentRoutes.js
│   │   ├── productRoutes.js
│   │   ├── orderRoutes.js
│   │   └── index.js
│   │
│   ├── app.js                  # Express app configuration
│   └── server.js               # Server entry point
│
├── .env.example                # Environment variables template
├── .eslintrc.json              # ESLint configuration
├── .prettierrc.json            # Prettier configuration
├── package.json                # Dependencies and scripts
└── README.md                   # This file
```

## 🔧 Installation

### Prerequisites
- Node.js 20 LTS or higher
- PostgreSQL 15 or higher
- Redis 7 or higher

### Setup Steps

1. **Clone and Install**
```bash
cd backend
npm install
```

2. **Environment Configuration**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Database Setup**
```bash
# Create PostgreSQL database
createdb visioncare_pro

# Run migrations
npm run db:migrate
```

4. **Start Redis**
```bash
# macOS with Homebrew
brew services start redis

# Or using Docker
docker run -d -p 6379:6379 redis:7-alpine
```

5. **Start Development Server**
```bash
npm run dev
```

## 🗄️ Database Migrations

### Commands
```bash
# Initialize migration system
npm run db:init

# Run all pending migrations
npm run db:migrate

# Rollback last migration
npm run db:rollback

# Check migration status
npm run db:status

# Reset database (rollback all)
npm run db:reset

# Create new migration
npm run db:create <migration-name>
```

### Migration Files
- Forward: `database/migrations/XXX_name.sql`
- Rollback: `database/migrations/XXX_name.rollback.sql`

## 🔐 Environment Variables

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=visioncare_pro
DB_USER=postgres
DB_PASSWORD=your_password
DB_SSL=false

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# JWT Configuration
JWT_SECRET=your-jwt-secret-key
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=your-refresh-token-secret
REFRESH_TOKEN_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:3000
CORS_CREDENTIALS=true

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100
```

## 📡 API Endpoints

### Authentication
```
POST   /api/auth/register              # Register new user
POST   /api/auth/login                 # Login
POST   /api/auth/refresh-token         # Refresh token
POST   /api/auth/logout                # Logout
POST   /api/auth/forgot-password       # Request password reset
POST   /api/auth/reset-password        # Reset password
POST   /api/auth/change-password       # Change password
POST   /api/auth/verify-email          # Verify email
POST   /api/auth/resend-verification   # Resend verification
GET    /api/auth/me                    # Get current user
```

### Users
```
GET    /api/users                      # Get all users (Admin)
GET    /api/users/:userId              # Get user by ID
PUT    /api/users/:userId              # Update user profile
PUT    /api/users/:userId/avatar       # Update avatar
POST   /api/users/:userId/deactivate   # Deactivate user (Admin)
POST   /api/users/:userId/reactivate   # Reactivate user (Admin)
GET    /api/users/statistics           # Get statistics (Admin)
```

### Patients
```
POST   /api/patients                           # Create patient profile
GET    /api/patients/:patientId                # Get patient by ID
GET    /api/patients/user/:userId              # Get patient by user ID
PUT    /api/patients/:patientId/medical-info   # Update medical info
GET    /api/patients/:patientId/medical-history # Get medical history
GET    /api/patients/:patientId/appointments   # Get appointments
GET    /api/patients/:patientId/orders         # Get orders
GET    /api/patients/:patientId/statistics     # Get statistics
```

### Doctors
```
GET    /api/doctors                            # Search doctors
GET    /api/doctors/top-rated                  # Get top rated doctors
POST   /api/doctors                            # Create doctor profile
GET    /api/doctors/:doctorId                  # Get doctor by ID
GET    /api/doctors/user/:userId               # Get doctor by user ID
PUT    /api/doctors/:doctorId                  # Update profile
PUT    /api/doctors/:doctorId/availability     # Update availability
GET    /api/doctors/:doctorId/availability-slots # Get slots
POST   /api/doctors/:doctorId/availability-slots # Set slots
GET    /api/doctors/:doctorId/appointments     # Get appointments
GET    /api/doctors/:doctorId/statistics       # Get statistics
```

### Appointments
```
POST   /api/appointments                       # Create appointment
GET    /api/appointments/:appointmentId        # Get appointment
GET    /api/appointments/upcoming              # Get upcoming
GET    /api/appointments/range                 # Get by date range
PUT    /api/appointments/:appointmentId/status # Update status
POST   /api/appointments/:appointmentId/cancel # Cancel appointment
PUT    /api/appointments/:appointmentId/reschedule # Reschedule
GET    /api/appointments/statistics            # Get statistics
```

### Products
```
GET    /api/products                           # Search products
GET    /api/products/featured                  # Get featured products
GET    /api/products/categories                # Get categories
GET    /api/products/brands                    # Get brands
POST   /api/products                           # Create product (Admin)
GET    /api/products/:productId                # Get product
PUT    /api/products/:productId                # Update product (Admin)
DELETE /api/products/:productId                # Delete product (Admin)
PUT    /api/products/:productId/stock          # Update stock (Admin)
GET    /api/products/:productId/stock-check    # Check stock
GET    /api/products/:productId/related        # Get related
GET    /api/products/low-stock                 # Get low stock (Admin)
GET    /api/products/statistics                # Get statistics (Admin)
```

### Orders
```
POST   /api/orders                             # Create order
GET    /api/orders/:orderId                    # Get order
GET    /api/orders/number/:orderNumber         # Get by order number
GET    /api/orders/patient/:patientId          # Get patient orders
PUT    /api/orders/:orderId/status             # Update status (Admin)
PUT    /api/orders/:orderId/payment-status     # Update payment
POST   /api/orders/:orderId/cancel             # Cancel order
GET    /api/orders/recent                      # Get recent (Admin)
GET    /api/orders/status/:status              # Get by status (Admin)
GET    /api/orders/statistics                  # Get statistics (Admin)
GET    /api/orders/sales                       # Get sales data (Admin)
```

## 🧪 Code Quality

### SOLID Principles
- **Single Responsibility**: Each class has one purpose
- **Open/Closed**: Extensible without modification
- **Liskov Substitution**: Subclasses are substitutable
- **Interface Segregation**: Focused interfaces
- **Dependency Inversion**: Depend on abstractions

### Code Documentation
- JSDoc comments on all functions
- Clear parameter and return type documentation
- Usage examples where appropriate
- Error handling documentation

### No Code Duplication
- Base repository for common CRUD operations
- Shared utility functions
- Reusable middleware
- Common validation schemas

## 📊 Logging

### Log Levels
- `error`: Application errors
- `warn`: Warning messages
- `info`: General information
- `http`: HTTP requests
- `debug`: Debugging information

### Log Files
- `logs/error.log`: Error logs
- `logs/combined.log`: All logs
- `logs/http.log`: HTTP request logs

## 🛡️ Security Best Practices

1. **Authentication**: JWT with short expiry + refresh tokens
2. **Authorization**: Role-based access control (RBAC)
3. **Input Validation**: Joi schemas for all inputs
4. **Rate Limiting**: Redis-backed rate limiting
5. **SQL Injection**: Parameterized queries
6. **XSS Protection**: Input sanitization
7. **Password Security**: bcrypt with salt rounds
8. **Token Security**: Blacklisting for logout

## 🚦 Error Handling

### Custom Error Classes
- `AppError`: Base error class
- `ValidationError`: Input validation errors
- `AuthenticationError`: Auth failures
- `AuthorizationError`: Permission denied
- `NotFoundError`: Resource not found
- `ConflictError`: Resource conflicts
- `DatabaseError`: Database errors
- `CacheError`: Cache errors
- `ExternalServiceError`: Third-party errors
- `RateLimitError`: Rate limit exceeded

### Error Response Format
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error message",
    "details": {}
  },
  "timestamp": "2026-03-01T00:00:00.000Z"
}
```

## 📈 Performance

### Caching Strategy
- **SHORT**: 5 minutes (frequently changing data)
- **MEDIUM**: 15 minutes (moderate changes)
- **LONG**: 1 hour (rarely changing data)
- **VERY_LONG**: 24 hours (static data)

### Database Optimization
- Connection pooling (max 20 connections)
- Indexed columns for frequent queries
- Prepared statements
- Transaction support

## 🔄 Development Workflow

```bash
# Development with hot reload
npm run dev

# Production mode
npm start

# Linting
npm run lint
npm run lint:fix

# Format code
npm run format

# Check types
npm run check
```

## 📦 Dependencies

### Core Dependencies
- express: Web framework
- pg: PostgreSQL client
- redis: Redis client
- jsonwebtoken: JWT auth
- bcrypt: Password hashing
- joi: Validation
- winston: Logging
- helmet: Security
- cors: CORS handling
- compression: Response compression

### Development Dependencies
- nodemon: Hot reload
- eslint: Code linting
- prettier: Code formatting

## 🐳 Docker Support (Upcoming)

Docker configuration will be added in Phase 4.

## 🧪 Testing (Upcoming)

Testing infrastructure will be added in Phase 4 with:
- Jest for unit tests
- Supertest for API tests
- Test coverage reporting

## 🚀 Deployment (Upcoming)

Deployment configuration will be added in Phase 4 with:
- Docker containers
- GitHub Actions CI/CD
- Environment-specific configs

## 👥 Team

VisionCare Pro Development Team

## 📄 License

Proprietary - VisionCare Pro

## 📞 Support

For issues and questions, contact the development team.

---

**Status**: ✅ Backend Implementation Complete
**Version**: 1.0.0
**Last Updated**: March 2026
