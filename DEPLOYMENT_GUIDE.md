# VisionCare Pro - Complete Deployment & Setup Guide

## 📋 Table of Contents

1. [System Requirements](#system-requirements)
2. [Software Stack](#software-stack)
3. [Pre-Installation Checklist](#pre-installation-checklist)
4. [Local Development Setup](#local-development-setup)
5. [Docker Setup (Recommended)](#docker-setup-recommended)
6. [Environment Configuration](#environment-configuration)
7. [Testing the Application](#testing-the-application)
8. [Production Deployment](#production-deployment)
9. [Troubleshooting Guide](#troubleshooting-guide)
10. [API Documentation](#api-documentation)

---

## 1. System Requirements

### Minimum Hardware Requirements

- **CPU**: 2+ cores (4+ recommended for production)
- **RAM**: 4 GB minimum (8 GB recommended)
- **Disk Space**: 10 GB available
- **Network**: Stable internet connection

### Operating System Compatibility

- **macOS**: 10.15+ (Intel or Apple Silicon)
- **Linux**: Ubuntu 18.04+, CentOS 7+, Debian 10+
- **Windows**: Windows 10/11 with WSL2 or Docker Desktop

---

## 2. Software Stack

### Backend Stack

| Component | Version | Purpose |
|-----------|---------|---------|
| **Node.js** | 20.x LTS | JavaScript runtime |
| **Express.js** | 4.18.2 | Web framework |
| **PostgreSQL** | 15 | Primary database |
| **Redis** | 7 | Caching & rate limiting |
| **npm** | 10.x | Package manager |

### Frontend Stack

| Component | Version | Purpose |
|-----------|---------|---------|
| **Node.js** | 20.x LTS | JavaScript runtime |
| **Next.js** | 14.2.5 | React framework |
| **React** | 18.3.1 | UI library |
| **TypeScript** | 5.5.3 | Type safety |
| **Tailwind CSS** | 3.4.4 | Utility CSS |
| **Redux Toolkit** | 2.2.6 | State management |
| **Axios** | 1.7.2 | HTTP client |
| **npm** | 10.x | Package manager |

### Deployment Tools

| Component | Version | Purpose |
|-----------|---------|---------|
| **Docker** | 24.x | Container runtime |
| **Docker Compose** | 2.x | Multi-container orchestration |

### Third-Party Services

| Service | Purpose | Setup |
|---------|---------|-------|
| **Stripe** | Payment processing | https://stripe.com |
| **Razorpay** | Payment processing (Indian) | https://razorpay.com |
| **SendGrid** | Email delivery | https://sendgrid.com (optional) |

---

## 3. Pre-Installation Checklist

### macOS

```bash
# 1. Verify Xcode Command Line Tools
xcode-select --install

# 2. Install Homebrew (if not installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 3. Verify all required tools
node --version    # Should show v20.x or higher
npm --version     # Should show 10.x or higher
docker --version  # Should show 24.x or higher
```

### Linux (Ubuntu/Debian)

```bash
# 1. Update package manager
sudo apt-get update && sudo apt-get upgrade -y

# 2. Verify tools are available
node --version
npm --version
docker --version
docker-compose --version
```

### Windows (with WSL2)

```powershell
# 1. Enable WSL2 and install Ubuntu
wsl --install -d Ubuntu-20.04

# 2. Inside Ubuntu terminal, run Linux installation steps
```

---

## 4. Local Development Setup

### 4.1 Clone the Repository

```bash
# Clone the project
git clone <repository-url>
cd VisionCare-Pro

# Verify structure
ls -la  # Should show: backend/, frontend/, docker-compose.yml, README.md
```

### 4.2 Backend Setup

#### Step 1: Install Node.js and npm

```bash
# macOS
brew install node@20

# Linux (Ubuntu/Debian)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version  # v20.x.x
npm --version   # 10.x.x
```

#### Step 2: Install PostgreSQL

```bash
# macOS
brew install postgresql@15
brew services start postgresql@15

# Linux (Ubuntu/Debian)
sudo apt-get install -y postgresql-15 postgresql-contrib-15
sudo systemctl start postgresql

# Verify installation
psql --version
```

#### Step 3: Install Redis

```bash
# macOS
brew install redis
brew services start redis

# Linux (Ubuntu/Debian)
sudo apt-get install -y redis-server
sudo systemctl start redis-server

# Verify installation
redis-cli ping  # Should return: PONG
```

#### Step 4: Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Edit .env with your settings (see section 6)
nano .env  # or use your preferred editor

# Create database
createdb visioncare_dev
# Or for Linux:
sudo -u postgres createdb visioncare_dev

# Run migrations
npm run db:migrate

# (Optional) Seed database with sample data
npm run db:seed

# Start development server
npm run dev

# Expected output: "Server running on port 5000"
```

#### Step 5: Verify Backend

```bash
# In new terminal, test health check
curl http://localhost:5000/api/health

# Expected response:
# {"status":"ok","timestamp":"2024-03-01T10:00:00Z"}
```

### 4.3 Frontend Setup

#### Step 1: Install Node.js (if not done)

```bash
# Follow backend Step 1 if not already installed
```

#### Step 2: Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env.local

# Edit .env.local with your settings (see section 6)
nano .env.local

# Start development server
npm run dev

# Expected output: "Ready in X.Xs"
```

#### Step 3: Access Frontend

Open browser and navigate to:

```
http://localhost:3000
```

You should see the VisionCare Pro landing page.

---

## 5. Docker Setup (Recommended)

### 5.1 Install Docker

#### macOS

```bash
# Download and install Docker Desktop from:
# https://www.docker.com/products/docker-desktop

# Verify installation
docker --version
docker run hello-world
```

#### Linux (Ubuntu/Debian)

```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Add current user to docker group
sudo usermod -aG docker $USER

# Verify installation
docker --version
docker-compose --version
```

### 5.2 Run with Docker Compose

```bash
# From project root directory
docker-compose up --build

# Expected output:
# visioncare-postgres  | database system is ready to accept connections
# visioncare-redis     | * Ready to accept connections
# visioncare-backend   | Server running on port 5000
# visioncare-frontend  | Ready in X.Xs
```

### 5.3 Access Services

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000/api |
| PostgreSQL | localhost:5432 |
| Redis | localhost:6379 |

### 5.4 Useful Docker Commands

```bash
# View running containers
docker compose ps

# View logs
docker compose logs -f backend     # Backend logs
docker compose logs -f frontend    # Frontend logs
docker compose logs -f postgres    # Database logs

# Stop all services
docker compose down

# Stop and remove volumes (full cleanup)
docker compose down -v

# Restart a service
docker compose restart backend

# Execute command in running container
docker compose exec backend npm run lint

# Rebuild images
docker compose up --build
```

---

## 6. Environment Configuration

### 6.1 Backend Environment Variables

Create `backend/.env`:

```dotenv
# ===== SERVER CONFIGURATION =====
NODE_ENV=development
PORT=5000
API_BASE_URL=http://localhost:5000
FRONTEND_URL=http://localhost:3000

# ===== DATABASE CONFIGURATION =====
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/visioncare_dev
DB_HOST=localhost
DB_PORT=5432
DB_NAME=visioncare_dev
DB_USER=postgres
DB_PASSWORD=postgres
DB_POOL_MIN=2
DB_POOL_MAX=10

# ===== REDIS CONFIGURATION =====
REDIS_URL=redis://localhost:6379/0
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# ===== JWT CONFIGURATION =====
JWT_SECRET=your_super_secret_jwt_key_change_in_production_12345
JWT_EXPIRY=15m
REFRESH_TOKEN_SECRET=your_refresh_token_secret_change_in_production_67890
REFRESH_TOKEN_EXPIRY=7d
JWT_ALGORITHM=HS256

# ===== STRIPE PAYMENT GATEWAY =====
# Get test keys from https://dashboard.stripe.com/test/apikeys
STRIPE_API_KEY=sk_test_XXXXXXXXXXXXXXXXXXXX
STRIPE_WEBHOOK_SECRET=whsec_XXXXXXXXXXXXXXXXXXXX

# ===== RAZORPAY PAYMENT GATEWAY =====
# Get test keys from https://dashboard.razorpay.com/#/app/keys
RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXXXX
RAZORPAY_KEY_SECRET=XXXXXXXXXXXXXXXXXXXX

# ===== CORS CONFIGURATION =====
CORS_ORIGIN=http://localhost:3000

# ===== LOGGING =====
LOG_LEVEL=debug
LOG_FORMAT=json
```

### 6.2 Frontend Environment Variables

Create `frontend/.env.local`:

```dotenv
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Stripe Public Key (from https://dashboard.stripe.com/test/apikeys)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_XXXXXXXXXXXXXXXXXXXX

# Razorpay Key ID
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXXXX
```

### 6.3 Production Environment Variables

For production deployment, update `.env` files with:

```dotenv
# Backend Production
NODE_ENV=production
JWT_SECRET=<generate-strong-random-string>
REFRESH_TOKEN_SECRET=<generate-strong-random-string>
DATABASE_URL=<production-postgres-url>
REDIS_URL=<production-redis-url>
CORS_ORIGIN=https://your-domain.com
STRIPE_API_KEY=sk_live_XXXXXXXXXXXXXXXXXXXX
RAZORPAY_KEY_ID=rzp_live_XXXXXXXXXXXX

# Frontend Production
NEXT_PUBLIC_API_URL=https://api.your-domain.com
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_XXXXXXXXXXXXXXXXXXXX
```

---

## 7. Testing the Application

### 7.1 Test User Accounts

The database seed includes these test users:

| Email | Password | Role |
|-------|----------|------|
| patient@test.com | password123 | Patient |
| doctor@test.com | password123 | Doctor |
| admin@test.com | password123 | Admin |

### 7.2 Frontend Testing

#### 1. Test Authentication

```
1. Navigate to http://localhost:3000/login
2. Enter: patient@test.com / password123
3. Click Login
4. Should redirect to home page with user visible in navbar
```

#### 2. Test Appointments Module

```
1. Click "Appointments" in navbar
2. Select a doctor from dropdown
3. Fill in appointment details
4. Click "Book Appointment"
5. Should appear in "My Appointments" list below
```

#### 3. Test E-Commerce Module

```
1. Click "Shop" in navbar
2. Browse products
3. Click on a product to see details
4. Click "Add to Cart"
5. Cart count should increase in navbar
6. Click "Cart" to view items
7. Adjust quantities or remove items
8. Click "Proceed to Checkout"
```

#### 4. Test Checkout & Payments

```
1. In checkout, fill shipping address
2. Select payment gateway (Stripe or Razorpay)
3. Click "Place Order"
4. Should create order and initiate payment
5. Navigate to "Orders" to see order status
```

#### 5. Test User Profile

```
1. Click user email in navbar
2. Navigate to "Profile"
3. Update any field
4. Click "Save Changes"
5. Should see success message
```

### 7.3 Backend API Testing

#### Using cURL

```bash
# 1. Register new user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@test.com",
    "password": "Test@123",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "9876543210",
    "date_of_birth": "1990-01-15",
    "gender": "male",
    "role": "patient"
  }'

# Expected response:
# {
#   "success": true,
#   "data": {
#     "user": {...},
#     "accessToken": "...",
#     "refreshToken": "..."
#   }
# }

# 2. Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient@test.com",
    "password": "password123"
  }'

# 3. Get products
curl http://localhost:5000/api/products \
  -H "Accept: application/json"

# 4. Get appointments (requires auth token)
curl http://localhost:5000/api/appointments \
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>"

# 5. Create appointment
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>" \
  -d '{
    "patient_id": "...",
    "doctor_id": "...",
    "appointment_date": "2024-03-15",
    "appointment_time": "10:30",
    "type": "in-person",
    "reason": "Regular checkup"
  }'
```

#### Using Postman

1. Import API collection (if available)
2. Set environment variables:
   - `baseUrl`: http://localhost:5000/api
   - `authToken`: (paste from login response)
3. Run requests from collection

### 7.4 Code Quality Checks

```bash
# Backend linting
cd backend
npm run lint

# Expected: Check output for any critical errors

# Backend formatting
npm run format

# Frontend linting
cd frontend
npm run lint

# Expected: No errors (some warnings may appear)

# Frontend build
npm run build

# Expected: "✓ Compiled successfully"
```

### 7.5 Database Verification

```bash
# Connect to PostgreSQL
psql -U postgres -d visioncare_dev

# Common queries:
\dt                              # List all tables
SELECT COUNT(*) FROM users;      # Count users
SELECT * FROM users LIMIT 5;     # View sample users
SELECT * FROM appointments;      # View appointments
\q                               # Exit
```

---

## 8. Production Deployment

### 8.1 Pre-Deployment Checklist

- [ ] All environment variables configured with production values
- [ ] Database backups configured
- [ ] SSL/TLS certificates obtained
- [ ] Payment gateway keys updated to live keys
- [ ] CORS_ORIGIN updated to production domain
- [ ] Sentry or error tracking configured
- [ ] Email service configured (SendGrid)
- [ ] Database migrations tested in production environment
- [ ] Backend and frontend builds verified locally
- [ ] Security headers configured

### 8.2 Docker Production Deployment

```bash
# Build production images
docker compose -f docker-compose.yml build

# Start services
docker compose -f docker-compose.yml up -d

# View logs
docker compose logs -f

# Check container health
docker compose ps
```

### 8.3 Environment-Specific Configuration

Create `docker-compose.prod.yml` for production overrides:

```yaml
version: '3.9'

services:
  postgres:
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_prod_data:/var/lib/postgresql/data
    restart: always

  redis:
    restart: always

  backend:
    environment:
      NODE_ENV: production
      DATABASE_URL: ${DATABASE_URL}
      JWT_SECRET: ${JWT_SECRET}
    restart: always

  frontend:
    environment:
      NEXT_PUBLIC_API_URL: https://api.your-domain.com
    restart: always

volumes:
  postgres_prod_data:
```

Run with:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### 8.4 Deployment Platforms

#### Heroku

```bash
# Install Heroku CLI
brew install heroku

# Login
heroku login

# Create apps
heroku create your-app-backend
heroku create your-app-frontend

# Set environment variables
heroku config:set -a your-app-backend JWT_SECRET=xxx
heroku addons:create heroku-postgresql:hobby-dev -a your-app-backend
heroku addons:create heroku-redis:premium-0 -a your-app-backend

# Deploy
git push heroku main
```

#### AWS EC2/ECS

```bash
# Push to ECR
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin <account>.dkr.ecr.us-east-1.amazonaws.com

docker tag visioncare-backend:latest <account>.dkr.ecr.us-east-1.amazonaws.com/visioncare-backend:latest
docker push <account>.dkr.ecr.us-east-1.amazonaws.com/visioncare-backend:latest

# Deploy using ECS
aws ecs create-service --cluster visioncare --service-name backend --task-definition visioncare-backend
```

#### DigitalOcean App Platform

```bash
# Install doctl
brew install doctl

# Authenticate
doctl auth init

# Deploy
doctl apps create --spec app.yaml
```

---

## 9. Troubleshooting Guide

### Common Issues & Solutions

#### Issue: Port Already in Use

```bash
# macOS/Linux - Find process using port
lsof -i :5000  # Backend
lsof -i :3000  # Frontend

# Kill process
kill -9 <PID>

# Or choose different port
PORT=5001 npm run dev  # Backend
PORT=3001 npm run dev  # Frontend
```

#### Issue: PostgreSQL Connection Failed

```bash
# Check if PostgreSQL is running
brew services list  # macOS
sudo systemctl status postgresql  # Linux

# Restart service
brew services restart postgresql  # macOS
sudo systemctl restart postgresql  # Linux

# Verify connection
psql -U postgres -h localhost

# Check database exists
psql -U postgres -l | grep visioncare
```

#### Issue: Redis Connection Error

```bash
# Check if Redis is running
redis-cli ping

# Restart service
brew services restart redis  # macOS
sudo systemctl restart redis-server  # Linux

# Check Redis configuration
redis-cli CONFIG GET "*"
```

#### Issue: Docker Container Exits Immediately

```bash
# View error logs
docker compose logs backend
docker compose logs frontend

# Common fix: Run migrations
docker compose exec backend npm run db:migrate

# Check environment variables
docker compose config | grep -A 50 "environment:"
```

#### Issue: Frontend Cannot Connect to Backend

```bash
# Verify backend is running
curl http://localhost:5000/api/health

# Check CORS_ORIGIN in backend .env
# Should match NEXT_PUBLIC_API_URL in frontend .env

# For Docker: use service name
NEXT_PUBLIC_API_URL=http://backend:5000/api
```

#### Issue: Payment Gateway Errors

```bash
# Stripe errors:
# - Invalid API key: Verify STRIPE_API_KEY format
# - Webhook signature mismatch: Check STRIPE_WEBHOOK_SECRET

# Razorpay errors:
# - Invalid key_id: Verify RAZORPAY_KEY_ID format
# - Signature verification failed: Check RAZORPAY_KEY_SECRET

# Test keys should start with:
# Stripe: sk_test_ or pk_test_
# Razorpay: rzp_test_
```

#### Issue: Database Migration Fails

```bash
# Check migration status
psql -U postgres -d visioncare_dev -c "SELECT * FROM schema_migrations;"

# Manually run migration
cd backend
node src/database/migrate.js

# Reset database (careful!)
npm run db:reset
```

### Getting Help

1. Check logs: `docker compose logs -f`
2. Read error messages carefully
3. Verify all environment variables are set
4. Check network connectivity
5. Review backend/frontend consoles for errors

---

## 10. API Documentation

### Authentication Endpoints

```
POST   /api/auth/register          # Register new user
POST   /api/auth/login             # Login user
POST   /api/auth/refresh           # Refresh access token
POST   /api/auth/logout            # Logout user
POST   /api/auth/forgot-password   # Request password reset
POST   /api/auth/reset-password    # Reset password with token
```

### User Management

```
GET    /api/users/me               # Get current user
PUT    /api/users/:id              # Update user profile
GET    /api/users/:id              # Get user by ID
```

### Appointments

```
GET    /api/appointments           # Get all appointments
POST   /api/appointments           # Book appointment
GET    /api/appointments/:id       # Get appointment details
PUT    /api/appointments/:id       # Update appointment
DELETE /api/appointments/:id       # Cancel appointment
GET    /api/appointments/upcoming  # Get upcoming appointments
```

### Products & Shopping

```
GET    /api/products               # Get all products
GET    /api/products/:id           # Get product details
GET    /api/products/featured      # Get featured products
POST   /api/products/:id/reviews   # Add product review
```

### Orders

```
GET    /api/orders                 # Get user orders
POST   /api/orders                 # Create order
GET    /api/orders/:id             # Get order details
PUT    /api/orders/:id             # Update order
DELETE /api/orders/:id             # Cancel order
```

### Payments

```
POST   /api/payments/stripe/intent      # Create Stripe payment intent
POST   /api/payments/razorpay/order     # Create Razorpay order
POST   /api/payments/razorpay/verify    # Verify Razorpay payment
POST   /api/payments/stripe/webhook     # Stripe webhook endpoint
```

### Doctors

```
GET    /api/doctors                # Get all doctors
GET    /api/doctors/:id            # Get doctor details
GET    /api/doctors/:id/availability  # Get availability slots
```

### Patients

```
GET    /api/patients/:id           # Get patient details
PUT    /api/patients/:id           # Update patient info
GET    /api/patients/:id/medical-history  # Get medical history
```

---

## Additional Resources

- **Backend README**: `backend/README.md`
- **Frontend README**: `frontend/README.md`
- **Database Schema**: `backend/src/database/migrations/001_initial_schema.sql`
- **API Environment Template**: `backend/.env.example`
- **Frontend Environment Template**: `frontend/.env.example`

---

## Version Information

- **Project Version**: 1.0.0
- **Created**: 2024-03-01
- **Last Updated**: 2024-03-01
- **Status**: Production Ready ✅

---

## Support & Maintenance

For issues or questions:

1. Check the Troubleshooting Guide (Section 9)
2. Review application logs
3. Verify environment configuration
4. Check system requirements
5. Review API documentation

---

**Happy Deployment! 🚀**
