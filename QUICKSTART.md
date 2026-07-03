# VisionCare Pro - Quick Start Guide

**Get up and running in 5 minutes.**

## Option 1: Docker (Recommended)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop) installed

### Steps

```bash
# 1. Clone and navigate to project
git clone <repository-url>
cd VisionCare-Pro

# 2. Start all services (migrations + seed run automatically)
docker compose up --build

# 3. Wait for output showing:
# visioncare-backend  | Starting VisionCare Pro backend...
# visioncare-frontend | Ready in X.Xs
```

### Access Services
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api

### Seeded Accounts

| Role | Email | Password | Portal after login |
|------|-------|----------|-------------------|
| Admin | admin@visioncarepro.com | Admin@123 | `/admin/dashboard` |
| Doctor | doctor@test.com | Password123! | `/doctor/dashboard` |
| Patient | Register at `/register` | Your choice | `/patient/dashboard` |

---

## Option 2: Local Development (macOS/Linux)

### Prerequisites
- Node.js 20+
- PostgreSQL 15+
- Redis 7+

See [SETUP_PREREQUISITES.md](./SETUP_PREREQUISITES.md) for detailed local setup.

### Quick Setup

```bash
# Backend
cd backend
npm install
cp .env.example .env
npm run db:setup
npm run dev

# In another terminal, Frontend
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

### Access
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000/api (or port in your `.env`)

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
  -d '{"email":"doctor@test.com","password":"Password123!"}'
```

---

## Role-Based Portals (Phase 1)

After login, each role is redirected to its dashboard with role-specific navigation:

- **Patient**: Dashboard, appointments, shop, cart, orders
- **Doctor**: Dashboard, appointments, availability, profile
- **Admin/Staff**: Dashboard, products, orders, users

Patient-only routes (`/appointments`, `/cart`, `/checkout`, `/orders`) redirect other roles to their dashboards.

---

## Common Issues

### Backend won't start locally
- Confirm PostgreSQL and Redis are running
- Check `DATABASE_URL`, `DB_SCHEMA`, and `CORS_ORIGINS` in `backend/.env`
- Run `npm run db:setup` after schema changes

### Docker backend exits during migrate
- Ensure port 5432 is free or change the compose port mapping
- Run `docker compose down -v` for a clean database volume, then `docker compose up --build`

### Login works but wrong menu appears
- Clear browser localStorage and log in again
- Confirm the account role in the admin users page or database

### CORS errors from frontend
- Set `CORS_ORIGINS=http://localhost:3000` in backend env (note plural `ORIGINS`)

---

## Next Steps

1. Register a patient account and book an appointment with the seeded doctor
2. Log in as doctor and confirm/reschedule from `/doctor/appointments`
3. Log in as admin and manage products at `/admin/products`
4. Review [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) for Phase 2+ roadmap
