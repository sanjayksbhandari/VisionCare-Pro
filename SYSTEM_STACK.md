# VisionCare Pro - System Stack & Software Requirements

## Complete Technical Stack Overview

### Project Information
- **Project Name**: VisionCare Pro
- **Type**: Full-Stack Web Application (Hospital Management + E-Commerce)
- **Version**: 1.0.0
- **Status**: Production Ready ✅
- **Last Updated**: March 2024

---

## 📦 Core Technology Stack

### Backend Architecture
```
Express.js (Web Framework)
    ├── Node.js 20.x (Runtime)
    ├── PostgreSQL 15 (Primary Database)
    ├── Redis 7 (Caching & Sessions)
    ├── JWT (Authentication)
    ├── Stripe/Razorpay (Payments)
    └── Advanced Features
        ├── Rate Limiting
        ├── Request Logging
        ├── Error Handling
        ├── Validation
        └── Role-Based Access Control
```

### Frontend Architecture
```
Next.js 14.2.5 (React Framework)
    ├── React 18.3.1 (UI Library)
    ├── TypeScript 5.5.3 (Type Safety)
    ├── Tailwind CSS 3.4.4 (Styling)
    ├── Redux Toolkit 2.2.6 (State Management)
    ├── Axios 1.7.2 (HTTP Client)
    └── Features
        ├── SSR/SSG
        ├── API Routes
        ├── Image Optimization
        └── Code Splitting
```

### Infrastructure
```
Docker & Docker Compose
    ├── Containerization
    ├── Multi-container Orchestration
    └── Development & Production Parity
```

---

## 🔧 Software Requirements by Component

### 1. Development Machine Setup

#### Operating Systems Supported
- **macOS**: 10.15 (Catalina) or newer
  - Intel Macs ✅
  - Apple Silicon (M1/M2/M3) ✅
- **Linux**: Ubuntu 18.04+, CentOS 7+, Debian 10+
- **Windows**: Windows 10/11 with WSL2 or Docker Desktop

#### Minimum Hardware
| Component | Minimum | Recommended | Production |
|-----------|---------|-------------|------------|
| CPU Cores | 2 | 4 | 8+ |
| RAM | 4 GB | 8 GB | 16+ GB |
| Disk Space | 10 GB | 20 GB | 50+ GB |
| Network | 1 Mbps | 10+ Mbps | 100+ Mbps |

---

## 📋 Installation Checklist

### Global Prerequisites

#### 1. Node.js & npm

**Version**: Node.js 20.x LTS, npm 10.x

**Installation**:

**macOS**:
```bash
# Option 1: Homebrew
brew install node@20

# Option 2: Download installer
# https://nodejs.org/download/release/v20.x.x/

# Verify
node --version  # v20.x.x
npm --version   # 10.x.x
```

**Linux (Ubuntu/Debian)**:
```bash
# NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify
node --version
npm --version
```

**Windows**:
```powershell
# Using Chocolatey
choco install nodejs

# Or download from https://nodejs.org/
```

---

#### 2. PostgreSQL Database

**Version**: PostgreSQL 15

**Installation**:

**macOS**:
```bash
# Homebrew
brew install postgresql@15
brew services start postgresql@15

# Verify
psql --version
```

**Linux (Ubuntu/Debian)**:
```bash
# APT repository
sudo sh -c 'echo "deb http://apt.postgresql.org/pub/repos/apt $(lsb_release -cs)-pgdg main" > /etc/apt/sources.list.d/pgdg.list'
wget --quiet -O - https://www.postgresql.org/media/keys/ACCC4CF8.asc | sudo apt-key add -
sudo apt-get update
sudo apt-get install -y postgresql-15 postgresql-contrib-15

# Start service
sudo systemctl start postgresql

# Verify
psql --version
```

**Configuration**:
```sql
-- Connect to PostgreSQL
psql -U postgres

-- Create database
CREATE DATABASE visioncare_dev;

-- Create user
CREATE USER visioncare_user WITH PASSWORD 'your_secure_password';

-- Grant privileges
ALTER ROLE visioncare_user SET client_encoding TO 'utf8';
ALTER ROLE visioncare_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE visioncare_user SET default_transaction_deferrable TO on;
ALTER ROLE visioncare_user SET default_transaction_deferrable TO on;
GRANT ALL PRIVILEGES ON DATABASE visioncare_dev TO visioncare_user;

-- Verify
\l  # List databases
\du # List users
```

---

#### 3. Redis Cache

**Version**: Redis 7

**Installation**:

**macOS**:
```bash
# Homebrew
brew install redis
brew services start redis

# Verify
redis-cli ping  # Should return: PONG
```

**Linux (Ubuntu/Debian)**:
```bash
# APT
sudo apt-get install -y redis-server redis-tools

# Start service
sudo systemctl start redis-server

# Verify
redis-cli ping
```

**Configuration** (Optional):
```bash
# For production, edit /etc/redis/redis.conf
sudo nano /etc/redis/redis.conf

# Key settings:
# bind 127.0.0.1          # Restrict to localhost
# port 6379               # Standard port
# databases 16            # Number of databases
# save 900 1              # Persistence settings
# appendonly yes          # AOF persistence
```

---

#### 4. Docker & Docker Compose (For Containerization)

**Versions**: Docker 24.x, Docker Compose 2.x

**Installation**:

**macOS**:
```bash
# Download Docker Desktop
# https://www.docker.com/products/docker-desktop

# Or use Homebrew
brew install docker docker-compose

# Verify
docker --version
docker compose --version
```

**Linux (Ubuntu/Debian)**:
```bash
# Add Docker repository
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Add user to docker group (avoid sudo)
sudo usermod -aG docker $USER

# Verify
docker --version
docker compose --version
```

**Windows**:
```powershell
# Download Docker Desktop
# https://www.docker.com/products/docker-desktop

# Or use Chocolatey
choco install docker-desktop
```

---

#### 5. Git Version Control

**Version**: Git 2.x

**Installation**:

**macOS**:
```bash
brew install git
git --version
```

**Linux**:
```bash
sudo apt-get install -y git
git --version
```

**Windows**:
```powershell
choco install git
# Or download: https://git-scm.com/download/win
```

---

#### 6. Development Tools

**Optional but Recommended**:

```bash
# macOS: Install Homebrew package manager
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Code Editor: VS Code
brew install visual-studio-code
# Or download: https://code.visualstudio.com/

# API Testing: Postman
brew install postman
# Or download: https://www.postman.com/downloads/

# Database GUI: pgAdmin (PostgreSQL)
brew install pgadmin4
# Or Docker: docker run -p 80:80 dpage/pgadmin4

# API Documentation: Insomnia
brew install insomnia
# Or download: https://insomnia.rest/
```

---

## 🐳 Docker Installation Details

### Docker Desktop (Recommended for Development)

**System Requirements**:
- macOS 11.x or newer
- Windows 10/11 Pro/Enterprise
- VT-x/AMD-V virtualization enabled

**What Docker Desktop Includes**:
- Docker Engine
- Docker CLI
- Docker Compose
- Docker Desktop GUI
- Kubernetes support (optional)

### Docker Engine (Linux)

For native Linux installations:

```bash
# Set up Docker repository
sudo apt-get update
sudo apt-get install ca-certificates curl gnupg

# Add Docker's official GPG key
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# Set up repository
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Verify
sudo docker run hello-world
```

---

## 📦 Backend Dependencies

### Production Dependencies

```json
{
  "@sentry/node": "^7.91.0",              // Error tracking
  "aws-sdk": "^2.1489.0",                 // AWS S3 for file uploads
  "bcryptjs": "^2.4.3",                   // Password hashing
  "compression": "^1.7.4",                // Response compression
  "cookie-parser": "^1.4.6",              // Cookie handling
  "cors": "^2.8.5",                       // CORS middleware
  "date-fns": "^2.30.0",                  // Date utilities
  "dotenv": "^16.3.1",                    // Environment variables
  "express": "^4.18.2",                   // Web framework
  "express-rate-limit": "^7.1.5",         // Rate limiting
  "express-validator": "^7.0.1",          // Input validation
  "helmet": "^7.1.0",                     // Security headers
  "jsonwebtoken": "^9.1.2",               // JWT handling
  "nodemailer": "^6.9.7",                 // Email service
  "pg": "^8.11.3",                        // PostgreSQL client
  "redis": "^4.6.12",                     // Redis client
  "stripe": "^14.12.0",                   // Stripe API
  "razorpay": "^2.9.1"                    // Razorpay API
}
```

### Development Dependencies

```json
{
  "eslint": "^8.57.0",                    // Code linting
  "jest": "^29.7.0",                      // Testing framework
  "nodemon": "^3.0.2",                    // Auto-restart on changes
  "prettier": "^3.1.1",                   // Code formatting
  "supertest": "^6.3.3"                   // HTTP testing
}
```

---

## 📦 Frontend Dependencies

### Production Dependencies

```json
{
  "@reduxjs/toolkit": "^2.2.6",           // State management
  "axios": "^1.7.2",                      // HTTP client
  "next": "14.2.5",                       // React framework
  "react": "18.3.1",                      // UI library
  "react-dom": "18.3.1",                  // DOM rendering
  "react-redux": "^9.1.2"                 // Redux React bindings
}
```

### Development Dependencies

```json
{
  "@types/node": "^20.14.10",             // Node.js types
  "@types/react": "^18.3.3",              // React types
  "@types/react-dom": "^18.3.0",          // React DOM types
  "autoprefixer": "^10.4.19",             // CSS prefixer
  "eslint": "^8.57.0",                    // Linting
  "eslint-config-next": "14.2.5",         // Next.js ESLint config
  "postcss": "^8.4.39",                   // CSS processing
  "tailwindcss": "^3.4.4",                // Utility CSS
  "typescript": "^5.5.3"                  // TypeScript compiler
}
```

---

## 🔐 Third-Party Services

### Payment Gateways

#### Stripe
- **Website**: https://stripe.com
- **Test Mode Keys Available**: Yes
- **Webhook Support**: Yes
- **Currencies**: 135+

**Keys Needed**:
```
- Stripe API Key (sk_test_... for development)
- Stripe Webhook Secret (whsec_...)
- Stripe Publishable Key (pk_test_... for frontend)
```

#### Razorpay
- **Website**: https://razorpay.com
- **Test Mode Keys Available**: Yes
- **Webhook Support**: Yes
- **Primary Market**: India

**Keys Needed**:
```
- Razorpay Key ID (rzp_test_...)
- Razorpay Key Secret
```

### Email Service (Optional)

#### SendGrid
- **Website**: https://sendgrid.com
- **Free Tier**: 100 emails/day
- **Pricing**: Starting $19.95/month

**Setup**:
```
1. Create account at https://sendgrid.com
2. Generate API key
3. Add to backend .env as SENDGRID_API_KEY
```

### AWS Services (Optional)

#### S3 File Storage
- **Use Case**: Product images, user avatars
- **Pricing**: $0.023 per GB stored

**Setup**:
```
1. Create AWS account
2. Create S3 bucket
3. Generate access keys
4. Configure AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY in .env
```

---

## 🚀 Environment Variables Summary

### Backend (.env)

| Variable | Purpose | Example |
|----------|---------|---------|
| NODE_ENV | Environment mode | development/production |
| PORT | Backend port | 5000 |
| DATABASE_URL | PostgreSQL connection | postgresql://user:pass@host/db |
| REDIS_URL | Redis connection | redis://localhost:6379/0 |
| JWT_SECRET | JWT signing key | your-secret-key |
| STRIPE_API_KEY | Stripe secret key | sk_test_... |
| RAZORPAY_KEY_ID | Razorpay public key | rzp_test_... |

### Frontend (.env.local)

| Variable | Purpose | Example |
|----------|---------|---------|
| NEXT_PUBLIC_API_URL | Backend API URL | http://localhost:5000/api |
| NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY | Stripe public key | pk_test_... |
| NEXT_PUBLIC_RAZORPAY_KEY_ID | Razorpay public key | rzp_test_... |

---

## 📊 Port Configuration

### Default Ports

| Service | Port | Protocol |
|---------|------|----------|
| Frontend (Next.js) | 3000 | HTTP |
| Backend (Express) | 5000 | HTTP |
| PostgreSQL | 5432 | TCP |
| Redis | 6379 | TCP |

### Changing Ports

```bash
# Frontend
PORT=3001 npm run dev

# Backend
PORT=5001 npm run dev

# Docker
# Edit docker-compose.yml ports section
```

---

## 🔍 Verification Steps

### After Installation

```bash
# 1. Verify Node.js
node --version     # v20.x.x
npm --version      # 10.x.x

# 2. Verify PostgreSQL
psql --version
psql -U postgres -d postgres -c "SELECT 1"

# 3. Verify Redis
redis-cli ping     # PONG

# 4. Verify Docker
docker --version
docker compose --version

# 5. Verify project structure
ls -la backend/
ls -la frontend/
```

---

## 📋 Quick Reference: Installation Commands

### One-Line Installations

**macOS (with Homebrew)**:
```bash
brew install node@20 postgresql@15 redis docker git
```

**Linux (Ubuntu)**:
```bash
sudo apt-get update && sudo apt-get install -y nodejs postgresql-15 redis-server docker.io git
```

**Verify All**:
```bash
bash check-requirements.sh  # Run from project root
```

---

## 💾 Storage Requirements

| Component | Typical Size | Production Size |
|-----------|--------------|-----------------|
| Code (Backend) | 50 MB | 50 MB |
| Code (Frontend) | 30 MB | 30 MB |
| node_modules (Backend) | 500 MB | 500 MB |
| node_modules (Frontend) | 400 MB | 400 MB |
| Database (empty) | 10 MB | 1+ GB |
| Database (with data) | 100 MB | 10+ GB |
| **Total (dev)** | **~2 GB** | **~15+ GB** |

---

## 🔒 Security Considerations

### Environment Variables
- Store in `.env` (never commit to git)
- Use strong, random values for secrets
- Rotate secrets periodically

### Database
- Use strong passwords
- Enable SSL/TLS for connections
- Regular backups
- Principle of least privilege

### API Keys
- Never expose publishable keys in backend
- Rotate keys regularly
- Use separate dev/prod keys
- Monitor usage

### Docker
- Don't run containers as root
- Use specific image versions (not `latest`)
- Scan images for vulnerabilities
- Keep Docker updated

---

## 📖 Additional Resources

- **Node.js**: https://nodejs.org/docs/
- **Express.js**: https://expressjs.com/
- **PostgreSQL**: https://www.postgresql.org/docs/
- **Docker**: https://docs.docker.com/
- **Next.js**: https://nextjs.org/docs/
- **React**: https://react.dev/
- **TypeScript**: https://www.typescriptlang.org/docs/
- **Redux Toolkit**: https://redux-toolkit.js.org/

---

## ✅ Installation Complete Checklist

- [ ] Node.js 20+ installed
- [ ] npm 10+ installed
- [ ] PostgreSQL 15 installed and running
- [ ] Redis 7 installed and running
- [ ] Docker installed (optional)
- [ ] Git installed
- [ ] Project cloned
- [ ] Backend dependencies installed (`npm install`)
- [ ] Frontend dependencies installed (`npm install`)
- [ ] Backend .env configured
- [ ] Frontend .env.local configured
- [ ] Database migrations run
- [ ] Services started successfully
- [ ] Applications accessible via browser

---

**Status**: ✅ Production Ready  
**Last Updated**: March 2024  
**Version**: 1.0.0
