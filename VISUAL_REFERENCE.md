# VisionCare Pro - Visual Reference Guide

## 🎯 Getting Started in 3 Steps

### Step 1: Install & Start (5 minutes)

```
┌─────────────────────────────────────┐
│  OPTION A: Docker (Recommended)     │
├─────────────────────────────────────┤
│ docker compose up --build           │
│                                     │
│ ✓ PostgreSQL starts                 │
│ ✓ Redis starts                      │
│ ✓ Backend starts (port 5000)        │
│ ✓ Frontend starts (port 3000)       │
│                                     │
│ Wait for: "Ready in X.Xs"           │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ OPTION B: Local Development         │
├─────────────────────────────────────┤
│ Terminal 1: cd backend && npm dev   │
│ Terminal 2: cd frontend && npm dev  │
│                                     │
│ Wait for both to show ready status  │
└─────────────────────────────────────┘
```

### Step 2: Access Application (1 minute)

```
┌────────────────────────────────────────┐
│  OPEN IN BROWSER                       │
├────────────────────────────────────────┤
│  Frontend: http://localhost:3000       │
│  Backend API: http://localhost:5000/api│
│  Database: localhost:5432              │
│  Cache: localhost:6379                 │
└────────────────────────────────────────┘
```

### Step 3: Test Login (1 minute)

```
┌──────────────────────────────────┐
│  TEST USER ACCOUNTS              │
├──────────────────────────────────┤
│  Email: patient@test.com         │
│  Password: password123           │
│                                  │
│  OR                              │
│                                  │
│  Email: doctor@test.com          │
│  Password: password123           │
└──────────────────────────────────┘

✓ Click Login
✓ See home page with user email in navbar
✓ Explore Appointments, Shop, Orders
```

---

## 📊 Architecture Overview

```
┌──────────────────────────────────────────────────────────┐
│                    CLIENT BROWSER                         │
├──────────────────────────────────────────────────────────┤
│  • Next.js 14.2.5 (React Framework)                       │
│  • TypeScript (Type Safety)                               │
│  • Redux Toolkit (State Management)                       │
│  • Tailwind CSS (Styling)                                 │
│  • Axios (HTTP Client with auth)                          │
└─────────────────────────┬──────────────────────────────────┘
                          │ HTTP/HTTPS
                          │
┌─────────────────────────▼──────────────────────────────────┐
│                   BACKEND API                              │
├──────────────────────────────────────────────────────────┤
│  • Express.js 4.18.2 (Web Framework)                       │
│  • Node.js 20.x (Runtime)                                  │
│  • JWT Authentication                                      │
│  • RBAC (Role-Based Access Control)                        │
│  • Request Validation & Error Handling                     │
│  • Rate Limiting & Security                                │
└──────────────────────────┬──────────────────────────────────┘
                          │ SQL/Queries
                          │
        ┌─────────────────┼──────────────────┐
        │                 │                  │
        ▼                 ▼                  ▼
    ┌───────┐        ┌────────┐      ┌──────────┐
    │PostgreSQL      │ Redis  │      │Payment   │
    │  15.x          │  7.x   │      │Gateway   │
    │─────────────   │─────────      ├──────────┤
    │• 17 Tables     │• Cache │      │ Stripe   │
    │• Indexes       │• Rate  │      │ Razorpay │
    │• Constraints   │  Limit │      └──────────┘
    │• Migrations    │• Sessions     
    └───────┘        └────────┘      
```

---

## 📂 Directory Structure Deep Dive

```
VisionCare-Pro/
│
├── 📁 backend/
│   ├── src/
│   │   ├── 📁 controllers/
│   │   │   ├── AuthController.js
│   │   │   ├── UserController.js
│   │   │   ├── AppointmentController.js
│   │   │   ├── ProductController.js
│   │   │   ├── OrderController.js
│   │   │   └── PaymentController.js
│   │   │
│   │   ├── 📁 services/
│   │   │   ├── AuthService.js
│   │   │   ├── UserService.js
│   │   │   ├── AppointmentService.js
│   │   │   ├── OrderService.js
│   │   │   └── PaymentService.js (NEW)
│   │   │
│   │   ├── 📁 repositories/
│   │   │   ├── UserRepository.js
│   │   │   ├── AppointmentRepository.js
│   │   │   ├── ProductRepository.js
│   │   │   ├── OrderRepository.js
│   │   │   └── (8 repositories total)
│   │   │
│   │   ├── 📁 middleware/
│   │   │   ├── auth.js (JWT verification)
│   │   │   ├── errorHandler.js
│   │   │   ├── validation.js
│   │   │   ├── rateLimiter.js
│   │   │   └── requestLogger.js
│   │   │
│   │   ├── 📁 routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── userRoutes.js
│   │   │   ├── appointmentRoutes.js
│   │   │   ├── productRoutes.js
│   │   │   ├── orderRoutes.js
│   │   │   └── paymentRoutes.js (NEW)
│   │   │
│   │   ├── 📁 database/
│   │   │   ├── migrations/
│   │   │   │   └── 001_initial_schema.sql (17 tables)
│   │   │   ├── migrate.js
│   │   │   └── seed.js
│   │   │
│   │   ├── 📁 utils/
│   │   │   ├── constants.js (Updated with correct enums)
│   │   │   ├── validators.js
│   │   │   ├── helpers.js
│   │   │   └── errorResponse.js
│   │   │
│   │   ├── 📁 config/
│   │   │   ├── database.js
│   │   │   ├── redis.js
│   │   │   └── environment.js
│   │   │
│   │   └── server.js (Entry point)
│   │
│   ├── .env.example
│   ├── package.json (with scripts)
│   └── Dockerfile
│
├── 📁 frontend/
│   ├── src/
│   │   ├── 📁 app/
│   │   │   ├── layout.tsx (with Navbar)
│   │   │   ├── page.tsx (Home)
│   │   │   ├── login/
│   │   │   │   └── page.tsx (NEW)
│   │   │   ├── register/
│   │   │   │   └── page.tsx (NEW)
│   │   │   ├── profile/
│   │   │   │   └── page.tsx (NEW)
│   │   │   ├── appointments/
│   │   │   │   └── page.tsx (NEW)
│   │   │   ├── shop/
│   │   │   │   ├── page.tsx (NEW)
│   │   │   │   └── [productId]/
│   │   │   │       └── page.tsx (NEW)
│   │   │   ├── cart/
│   │   │   │   └── page.tsx (NEW)
│   │   │   ├── checkout/
│   │   │   │   └── page.tsx (NEW)
│   │   │   └── orders/
│   │   │       └── page.tsx (NEW)
│   │   │
│   │   ├── 📁 components/
│   │   │   ├── layout/
│   │   │   │   └── Navbar.tsx (NEW)
│   │   │   ├── shop/
│   │   │   │   └── ProductCard.tsx (NEW)
│   │   │   └── (other components)
│   │   │
│   │   ├── 📁 lib/
│   │   │   ├── api/
│   │   │   │   ├── client.ts (With auth interceptor)
│   │   │   │   ├── products.ts (NEW)
│   │   │   │   ├── appointments.ts (NEW)
│   │   │   │   ├── orders.ts (NEW)
│   │   │   │   ├── payments.ts (NEW)
│   │   │   │   └── users.ts (NEW)
│   │   │   └── hooks.ts
│   │   │
│   │   ├── 📁 store/
│   │   │   ├── store.ts
│   │   │   ├── slices/
│   │   │   │   ├── authSlice.ts (Extended)
│   │   │   │   └── cartSlice.ts (NEW)
│   │   │   └── hooks.ts (NEW)
│   │   │
│   │   ├── 📁 types/
│   │   │   └── api.ts (NEW)
│   │   │
│   │   └── 📁 styles/
│   │       └── globals.css
│   │
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   ├── .eslintrc.json
│   └── Dockerfile
│
├── docker-compose.yml
│
├── 📄 Documentation Files
│   ├── README.md
│   ├── QUICKSTART.md ⭐ (Start here!)
│   ├── DEPLOYMENT_GUIDE.md (Comprehensive guide)
│   ├── SYSTEM_STACK.md (Tech details)
│   ├── TESTING_GUIDE.md (Test procedures)
│   ├── COMPLETE_SETUP_SUMMARY.md (This summary)
│   └── check-requirements.sh (Auto-check script)
```

---

## 🔄 User Flow Diagrams

### Authentication Flow
```
┌─────────────┐
│   Visitor   │
└──────┬──────┘
       │
       ▼
┌──────────────────┐
│  Register/Login  │
└────────┬─────────┘
         │
         ▼
┌──────────────────────┐
│ Email & Password     │
│ (Form Validation)    │
└────────┬─────────────┘
         │
         ▼
┌──────────────────────┐      ┌─────────────────┐
│  Backend API         │◄─────┤ Hash & Verify   │
│  /api/auth/login     │      │ (bcryptjs)      │
└────────┬─────────────┘      └─────────────────┘
         │
         ▼
┌──────────────────────┐
│ Issue JWT Tokens     │
│ • accessToken (15m)  │
│ • refreshToken (7d)  │
└────────┬─────────────┘
         │
         ▼
┌──────────────────────┐
│ Store in localStorage│
│ Set Redux state      │
└────────┬─────────────┘
         │
         ▼
┌──────────────────────┐
│  Authenticated User  │
│  Access all features │
└──────────────────────┘
```

### Appointment Booking Flow
```
┌──────────────┐
│ Patient Home │
└──────┬───────┘
       │
       ▼
┌───────────────────────┐
│ Click "Appointments"  │
└──────┬────────────────┘
       │
       ▼
┌──────────────────────────────┐
│ Fill Appointment Form        │
│ • Doctor (dropdown)          │
│ • Date (future date)         │
│ • Time (available slot)      │
│ • Type (in-person/tele)      │
│ • Reason & Notes             │
└──────┬───────────────────────┘
       │
       ▼
┌──────────────────────────────┐
│ Submit Form                  │
│ POST /api/appointments       │
└──────┬───────────────────────┘
       │
       ▼
┌──────────────────────────────┐
│ Backend Validation           │
│ • Check doctor available     │
│ • Verify slot not booked     │
│ • Create appointment record  │
└──────┬───────────────────────┘
       │
       ▼
┌──────────────────────────────┐
│ Return Success Response      │
│ Appointment ID & Status      │
└──────┬───────────────────────┘
       │
       ▼
┌──────────────────────────────┐
│ Update Redux State           │
│ Show in "My Appointments"    │
└──────────────────────────────┘
```

### Shopping & Payment Flow
```
┌────────────────────┐
│   Browse Shop      │
│ /shop              │
└────────┬───────────┘
         │
         ▼
┌────────────────────────────┐
│ View Product Details       │
│ /shop/[productId]          │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│ Add to Cart                │
│ Redux Action: addToCart    │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│ View Cart                  │
│ /cart                      │
│ • Show all items           │
│ • Modify quantities        │
│ • Update total             │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│ Click Checkout             │
│ /checkout                  │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│ Enter Shipping Address     │
│ Select Payment Gateway     │
│ • Stripe                   │
│ • Razorpay                 │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│ Place Order                │
│ POST /api/orders           │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│ Create Payment             │
│ • Stripe: payment intent   │
│ • Razorpay: order creation │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│ Payment Gateway            │
│ Process Payment            │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│ Webhook Verification       │
│ Update Order Status: PAID  │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│ View Order                 │
│ /orders                    │
│ Status: Confirmed          │
└────────────────────────────┘
```

---

## 📋 API Endpoint Summary

### Authentication
```
POST   /api/auth/register             Register new user
POST   /api/auth/login                Login user
POST   /api/auth/refresh              Refresh token
POST   /api/auth/logout               Logout
```

### Users
```
GET    /api/users/me                  Current user
PUT    /api/users/:id                 Update profile
```

### Appointments
```
GET    /api/appointments              Get appointments
POST   /api/appointments              Book appointment
PUT    /api/appointments/:id          Update appointment
DELETE /api/appointments/:id          Cancel appointment
```

### Products
```
GET    /api/products                  Get all products
GET    /api/products/:id              Get product details
GET    /api/products/featured         Get featured
```

### Orders
```
GET    /api/orders                    Get orders
POST   /api/orders                    Create order
GET    /api/orders/:id                Get order details
```

### Payments
```
POST   /api/payments/stripe/intent    Stripe intent
POST   /api/payments/razorpay/order   Razorpay order
POST   /api/payments/razorpay/verify  Verify payment
```

---

## 🔐 Security Layers

```
┌────────────────────────────────────────────┐
│           APPLICATION SECURITY             │
├────────────────────────────────────────────┤
│                                            │
│  LAYER 1: TRANSPORT                       │
│  ├── HTTPS/TLS Encryption                 │
│  └── Secure Headers (Helmet)              │
│                                            │
│  LAYER 2: AUTHENTICATION                  │
│  ├── JWT with secure signing              │
│  ├── bcryptjs password hashing            │
│  ├── Token refresh mechanism              │
│  └── Session timeout                      │
│                                            │
│  LAYER 3: AUTHORIZATION                   │
│  ├── Role-Based Access Control (RBAC)     │
│  ├── Resource ownership validation        │
│  └── Endpoint permission checks           │
│                                            │
│  LAYER 4: INPUT VALIDATION                │
│  ├── Schema validation (express-validator)│
│  ├── Type checking (TypeScript)           │
│  ├── SQL injection prevention             │
│  └── XSS protection                       │
│                                            │
│  LAYER 5: RATE LIMITING                   │
│  ├── Request throttling                   │
│  ├── Per-IP limits                        │
│  └── Endpoint-specific limits             │
│                                            │
│  LAYER 6: PAYMENT SECURITY                │
│  ├── Stripe signature verification        │
│  ├── Razorpay HMAC verification           │
│  ├── PCI compliance                       │
│  └── No sensitive data logging            │
│                                            │
│  LAYER 7: LOGGING & MONITORING            │
│  ├── Request logging                      │
│  ├── Error tracking                       │
│  └── Suspicious activity alerts           │
│                                            │
└────────────────────────────────────────────┘
```

---

## 📊 Database Schema Summary

```
┌─────────────────────────────────────┐
│           USERS TABLE               │
├─────────────────────────────────────┤
│ id, email, password_hash            │
│ first_name, last_name               │
│ role (patient/doctor/admin/staff)   │
│ phone, date_of_birth, gender        │
└──────────────────┬──────────────────┘
                   │
        ┌──────────┼──────────┐
        │          │          │
        ▼          ▼          ▼
┌─────────────┐ ┌─────────┐ ┌────────────┐
│ PATIENTS    │ │ DOCTORS │ │ ADDRESSES  │
├─────────────┤ ├─────────┤ ├────────────┤
│ blood_group │ │license# │ │street      │
│ allergies   │ │special. │ │city/state  │
│emergency_*  │ │rating   │ │zip_code    │
└──────┬──────┘ └────┬────┘ └────────────┘
       │             │
       └─────────┬───┘
                 │
                 ▼
        ┌─────────────────────┐
        │  APPOINTMENTS       │
        ├─────────────────────┤
        │ patient_id          │
        │ doctor_id           │
        │ date, time, type    │
        │ status, reason      │
        └──────────┬──────────┘
                   │
        ┌──────────┼──────────┐
        │          │          │
        ▼          ▼          ▼
┌──────────────┐ ┌────────┐ ┌──────────┐
│PRESCRIPTIONS │ │PRODUCTS│ │ORDERS    │
├──────────────┤ ├────────┤ ├──────────┤
│appointment_id│ │name    │ │patient_id│
│medications   │ │price   │ │items[]   │
│notes         │ │stock   │ │total     │
└──────────────┘ └───┬────┘ └──────┬───┘
                     │            │
                     ▼            ▼
                 ┌─────────┐ ┌──────────────┐
                 │ REVIEWS │ │ ORDER_ITEMS  │
                 ├─────────┤ ├──────────────┤
                 │rating   │ │order_id      │
                 │comment  │ │product_id    │
                 └─────────┘ │quantity      │
                             └──────────────┘
```

---

## 🚀 Deployment Architecture

```
┌────────────────────────────────────────────────┐
│           PRODUCTION DEPLOYMENT                │
├────────────────────────────────────────────────┤
│                                                │
│  LOAD BALANCER (Optional)                      │
│  └── Distributes traffic                       │
│                                                │
│  ┌──────────────────────────────────────────┐  │
│  │         DOCKER CONTAINERS                │  │
│  ├──────────────────────────────────────────┤  │
│  │                                          │  │
│  │  ┌─────────────────────┐                 │  │
│  │  │ Frontend Container  │                 │  │
│  │  │ • Next.js 14.2.5   │                 │  │
│  │  │ • Port: 3000       │                 │  │
│  │  │ • 2-4 replicas     │                 │  │
│  │  └─────────────────────┘                 │  │
│  │                                          │  │
│  │  ┌─────────────────────┐                 │  │
│  │  │ Backend Container   │                 │  │
│  │  │ • Express.js       │                 │  │
│  │  │ • Port: 5000       │                 │  │
│  │  │ • 3-6 replicas     │                 │  │
│  │  └─────────────────────┘                 │  │
│  │                                          │  │
│  │  ┌─────────────────────┐                 │  │
│  │  │ Database Container  │                 │  │
│  │  │ • PostgreSQL 15    │                 │  │
│  │  │ • Port: 5432       │                 │  │
│  │  │ • Volume: 100GB+   │                 │  │
│  │  └─────────────────────┘                 │  │
│  │                                          │  │
│  │  ┌─────────────────────┐                 │  │
│  │  │ Cache Container     │                 │  │
│  │  │ • Redis 7          │                 │  │
│  │  │ • Port: 6379       │                 │  │
│  │  └─────────────────────┘                 │  │
│  │                                          │  │
│  └──────────────────────────────────────────┘  │
│                                                │
│  MONITORING & LOGGING                          │
│  ├── Prometheus (metrics)                      │
│  ├── ELK Stack (logs)                          │
│  ├── Sentry (error tracking)                   │
│  └── Health checks (automated)                 │
│                                                │
└────────────────────────────────────────────────┘
```

---

## 📈 Performance Targets

```
┌─────────────────────────────────────┐
│     PERFORMANCE BENCHMARKS          │
├─────────────────────────────────────┤
│                                     │
│  Response Times:                    │
│  ├── GET requests:  < 500ms         │
│  ├── POST requests: < 1s            │
│  └── Database:      < 100ms         │
│                                     │
│  Throughput:                        │
│  ├── Requests/sec: > 100            │
│  ├── Concurrent users: > 100        │
│  └── Database QPS: > 1000           │
│                                     │
│  Availability:                      │
│  ├── SLA: 99.9%                     │
│  ├── Downtime/month: < 45 min       │
│  └── Recovery time: < 5 min         │
│                                     │
│  Resource Usage:                    │
│  ├── CPU: < 70%                     │
│  ├── Memory: < 80%                  │
│  ├── Disk: < 85%                    │
│  └── Network: < 90%                 │
│                                     │
└─────────────────────────────────────┘
```

---

## ✅ Verification Checklist

```
┌──────────────────────────────────┐
│   PRE-LAUNCH VERIFICATION        │
├──────────────────────────────────┤
│                                  │
│  □ Services Running              │
│    ├─ PostgreSQL: OK             │
│    ├─ Redis: OK                  │
│    ├─ Backend: OK                │
│    └─ Frontend: OK               │
│                                  │
│  □ Database                      │
│    ├─ Migrations run             │
│    ├─ Seed data loaded           │
│    └─ Tables created             │
│                                  │
│  □ Authentication                │
│    ├─ Register works             │
│    ├─ Login works                │
│    ├─ Token issued               │
│    └─ Logout works               │
│                                  │
│  □ Features                      │
│    ├─ Appointments book          │
│    ├─ Products display           │
│    ├─ Cart works                 │
│    ├─ Checkout completes         │
│    └─ Orders saved               │
│                                  │
│  □ Payments                      │
│    ├─ Stripe intent created      │
│    ├─ Razorpay order created     │
│    ├─ Webhooks received          │
│    └─ Order status updated       │
│                                  │
│  □ API                           │
│    ├─ Health check works         │
│    ├─ Auth endpoints work        │
│    ├─ Protected routes guarded    │
│    └─ Error handling correct     │
│                                  │
│  □ Frontend                      │
│    ├─ No console errors          │
│    ├─ Responsive on mobile       │
│    ├─ Images loading             │
│    ├─ Forms validate             │
│    └─ Navigation works           │
│                                  │
└──────────────────────────────────┘
```

---

## 📚 Documentation Quick Links

| Guide | Purpose | Time | Status |
|-------|---------|------|--------|
| **QUICKSTART.md** | Fast setup | 5 min | ⭐ START HERE |
| **check-requirements.sh** | Verify system | 1 min | Automated |
| **SYSTEM_STACK.md** | Tech details | 30 min | Comprehensive |
| **DEPLOYMENT_GUIDE.md** | Full setup | 45 min | Detailed |
| **TESTING_GUIDE.md** | Test procedures | 30 min | Complete |
| **COMPLETE_SETUP_SUMMARY.md** | Overview | 20 min | This file |
| **README.md** | Project info | 10 min | Overview |

---

## 🎯 Next Actions

```
1. Run System Check
   └─ bash check-requirements.sh

2. Follow QUICKSTART.md
   └─ 5 minutes to get running

3. Test Features
   └─ Follow TESTING_GUIDE.md

4. For Production
   └─ Follow DEPLOYMENT_GUIDE.md

5. Review Security
   └─ See DEPLOYMENT_GUIDE.md Section 7
```

---

**Status**: ✅ Production Ready  
**Last Updated**: March 2024  
**Version**: 1.0.0

🚀 **You're all set to launch!**
