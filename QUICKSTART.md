# VisionCare Pro - Quick Start Guide

**Get up and running in 5 minutes!**

## Option 1: Docker (Easiest - Recommended)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop) installed

### Steps

```bash
# 1. Clone and navigate to project
git clone <repository-url>
cd VisionCare-Pro

# 2. Start all services
docker compose up --build

# 3. Wait for output showing:
# visioncare-backend  | Server running on port 5000
# visioncare-frontend | Ready in X.Xs
```

### Access Services
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api

### Test Login
- **Email**: patient@test.com
- **Password**: password123

---

## Option 2: Local Development (macOS/Linux)

### Prerequisites
- Node.js 20+ ([install](https://nodejs.org/))
- PostgreSQL 15+ ([install](https://www.postgresql.org/download/))
- Redis 7+ ([install](https://redis.io/download/))

### Quick Setup

```bash
# Backend
cd backend
npm install
cp .env.example .env
npm run db:migrate
npm run dev

# In another terminal, Frontend
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

### Access
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000/api

---

## Verifying Installation

### Test Backend Health

```bash
curl http://localhost:5000/api/health
# Expected: {"status":"ok","timestamp":"..."}
```

### Test Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"patient@test.com","password":"password123"}'
```

### Test Products

```bash
curl http://localhost:5000/api/products
```

---

## Test Workflows

### 1. User Registration & Login
- [ ] Go to http://localhost:3000/login
- [ ] Click "Register"
- [ ] Fill form and submit
- [ ] Login with credentials

### 2. Book an Appointment
- [ ] Go to "Appointments"
- [ ] Select doctor and date
- [ ] Click "Book Appointment"
- [ ] View in "My Appointments"

### 3. Shop & Add to Cart
- [ ] Go to "Shop"
- [ ] Click "Add to Cart" on any product
- [ ] Click "Cart" to view items
- [ ] Verify cart count increases

### 4. Checkout
- [ ] Click "Proceed to Checkout"
- [ ] Fill shipping address
- [ ] Select payment method
- [ ] Click "Place Order"

### 5. View Orders
- [ ] Go to "Orders"
- [ ] View order status

---

## Default Test Users

| Email | Password | Role |
|-------|----------|------|
| patient@test.com | password123 | Patient |
| doctor@test.com | password123 | Doctor |
| admin@test.com | password123 | Admin |

---

## Useful Commands

### Docker
```bash
docker compose logs -f backend      # View backend logs
docker compose logs -f frontend     # View frontend logs
docker compose down                 # Stop all services
docker compose down -v              # Stop and remove data
```

### Backend
```bash
npm run dev          # Start dev server
npm run lint         # Check code
npm run db:migrate   # Run database migrations
npm run db:seed      # Load sample data
```

### Frontend
```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run lint         # Check code
```

---

## Troubleshooting

**Docker error 127?**
```bash
# Make sure Docker Desktop is running, then:
docker compose restart
```

**Port already in use?**
```bash
# Linux/macOS
lsof -i :5000
kill -9 <PID>
```

**Database connection failed?**
```bash
# Verify PostgreSQL running
pg_isready
# Or reset database
npm run db:reset
```

**Still stuck?** See detailed guide in `DEPLOYMENT_GUIDE.md` (Section 9: Troubleshooting)

---

## Next Steps

1. ✅ Application is running
2. 📖 Read `DEPLOYMENT_GUIDE.md` for production setup
3. 🔧 Update environment variables in `.env` files
4. 🔐 Configure payment gateways (Stripe/Razorpay)
5. 🚀 Deploy to production

---

**Happy coding! 🎉**
