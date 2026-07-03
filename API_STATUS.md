# VisionCare Pro — API Status

**Last updated:** 2026-07-03  
**Base URL:** `http://localhost:5000/api`  
**Total route modules:** 9  
**Estimated endpoints:** ~74

---

## Legend

| Symbol | Meaning |
|--------|---------|
| ✅ | Implemented and used in UI |
| 🔌 | Implemented; API-only (no UI) |
| ⚠ | Implemented with known issues |
| ❌ | Not implemented |

---

## Health & meta

| Method | Path | Auth | Roles | UI | Status |
|--------|------|------|-------|-----|--------|
| GET | `/health` | Public | — | — | 🔌 |
| GET | `/version` | Public | — | — | 🔌 |

---

## Authentication (`/auth`)

| Method | Path | Auth | UI | Status |
|--------|------|------|-----|--------|
| POST | `/register` | Public | ✅ | ✅ |
| POST | `/login` | Public | ✅ | ✅ |
| POST | `/refresh-token` | Public | ❌ | 🔌 |
| POST | `/logout` | JWT | ✅ | ✅ |
| POST | `/forgot-password` | Public | ❌ | 🔌 |
| POST | `/reset-password` | Public | ❌ | 🔌 |
| POST | `/change-password` | JWT | ❌ | 🔌 |
| POST | `/verify-email` | Public | ❌ | 🔌 |
| POST | `/resend-verification` | Public | ❌ | 🔌 |
| GET | `/me` | JWT | ✅ | ✅ |

---

## Users (`/users`)

| Method | Path | Auth | Roles | UI | Status |
|--------|------|------|-------|-----|--------|
| GET | `/statistics` | JWT | admin | ❌ | 🔌 |
| GET | `/` | JWT | admin | ❌ | 🔌 |
| GET | `/:userId` | JWT | any | ⚠ | ⚠ no ownership check |
| PUT | `/:userId` | JWT | any | ✅ profile | ⚠ no ownership check |
| PUT | `/:userId/avatar` | JWT | any | ❌ | 🔌 |
| POST | `/:userId/deactivate` | JWT | admin | ❌ | 🔌 |
| POST | `/:userId/reactivate` | JWT | admin | ❌ | 🔌 |

---

## Patients (`/patients`)

| Method | Path | Auth | UI | Status |
|--------|------|------|-----|--------|
| POST | `/` | JWT patient | ❌ | 🔌 |
| GET | `/user/:userId` | JWT | ✅ | ✅ |
| GET | `/:patientId` | JWT | ❌ | 🔌 |
| PUT | `/:patientId/medical-info` | JWT | ❌ | 🔌 |
| GET | `/:patientId/medical-history` | JWT | ❌ | 🔌 |
| GET | `/:patientId/appointments` | JWT | ❌ | 🔌 |
| GET | `/:patientId/orders` | JWT | ❌ | 🔌 |
| GET | `/:patientId/statistics` | JWT | ❌ | 🔌 |

---

## Doctors (`/doctors`)

| Method | Path | Auth | UI | Status |
|--------|------|------|-----|--------|
| GET | `/top-rated` | Public | ❌ | 🔌 |
| GET | `/` | Public | ✅ list | ✅ |
| POST | `/` | JWT doctor | ❌ | 🔌 |
| GET | `/user/:userId` | JWT | ❌ | 🔌 |
| GET | `/:doctorId` | Public | ❌ | 🔌 |
| PUT | `/:doctorId` | JWT doctor/admin | ❌ | 🔌 |
| PUT | `/:doctorId/availability` | JWT doctor/admin | ❌ | 🔌 |
| GET | `/:doctorId/availability-slots` | Public | ❌ | 🔌 |
| POST | `/:doctorId/availability-slots` | JWT doctor/admin | ❌ | 🔌 |
| GET | `/:doctorId/appointments` | JWT doctor/admin | ❌ | 🔌 |
| GET | `/:doctorId/statistics` | JWT doctor/admin | ❌ | 🔌 |

---

## Appointments (`/appointments`)

| Method | Path | Auth | UI | Status |
|--------|------|------|-----|--------|
| GET | `/statistics` | JWT | ❌ | 🔌 |
| GET | `/upcoming` | JWT | ✅ | ✅ |
| GET | `/range` | JWT | ❌ | 🔌 |
| POST | `/` | JWT | ✅ | ✅ |
| GET | `/:appointmentId` | JWT | ❌ | 🔌 |
| PUT | `/:appointmentId/status` | JWT | ❌ | 🔌 |
| POST | `/:appointmentId/cancel` | JWT | ❌ | 🔌 client exists |
| PUT | `/:appointmentId/reschedule` | JWT | ❌ | 🔌 |

---

## Products (`/products`)

| Method | Path | Auth | Roles | UI | Status |
|--------|------|------|-------|-----|--------|
| GET | `/categories` | Public | — | ❌ | 🔌 |
| GET | `/brands` | Public | — | ❌ | 🔌 |
| GET | `/featured` | Public | — | ❌ | 🔌 |
| GET | `/low-stock` | JWT | admin | ❌ | 🔌 |
| GET | `/statistics` | JWT | admin | ❌ | 🔌 |
| GET | `/` | Public | — | ✅ | ✅ |
| POST | `/` | JWT | admin | ❌ | 🔌 |
| GET | `/sku/:sku` | Public | — | ❌ | 🔌 |
| GET | `/:productId` | Public | — | ✅ | ✅ |
| PUT | `/:productId` | JWT | admin | ❌ | 🔌 |
| DELETE | `/:productId` | JWT | admin | ❌ | 🔌 |
| PUT | `/:productId/stock` | JWT | admin | ❌ | 🔌 |
| GET | `/:productId/stock-check` | Public | — | ❌ | 🔌 |
| GET | `/:productId/related` | Public | — | ❌ | 🔌 |

---

## Orders (`/orders`)

| Method | Path | Auth | Roles | UI | Status |
|--------|------|------|-------|-----|--------|
| GET | `/statistics` | JWT | admin | ❌ | 🔌 |
| GET | `/recent` | JWT | admin | ❌ | 🔌 |
| GET | `/sales` | JWT | admin | ❌ | 🔌 |
| GET | `/status/:status` | JWT | admin | ❌ | 🔌 |
| POST | `/` | JWT | any | ✅ | ✅ |
| GET | `/patient/:patientId` | JWT | any | ✅ | ⚠ was broken; fixed |
| GET | `/number/:orderNumber` | JWT | any | ❌ | 🔌 |
| GET | `/:orderId` | JWT | any | ❌ | 🔌 |
| PUT | `/:orderId/status` | JWT | admin | ❌ | 🔌 |
| PUT | `/:orderId/payment-status` | JWT | any | ❌ | 🔌 |
| POST | `/:orderId/cancel` | JWT | any | ❌ | 🔌 |

---

## Payments (`/payments`)

| Method | Path | Auth | UI | Status |
|--------|------|------|-----|--------|
| POST | `/stripe/intent` | JWT | ❌ | 🔌 |
| POST | `/razorpay/order` | JWT | ✅ | ✅ |
| POST | `/razorpay/verify` | JWT | ✅ | ✅ |
| POST | `/razorpay/failed` | JWT | ✅ | ✅ |
| POST | `/payments/stripe/webhook` | Stripe sig | — | 🔌 |

---

## Not implemented (no routes)

| Domain | Validators exist | Tables exist |
|--------|------------------|--------------|
| Prescriptions | ✅ | ✅ |
| Reviews | ✅ | ✅ |
| Notifications | ❌ | ✅ |
| Medical record upload | ❌ | ✅ |
| Audit logs | ❌ | ✅ |
| File uploads | ❌ | — |
| Telemedicine/Jitsi | ❌ | ✅ column |
| Reception / queue | ❌ | ❌ |
| Billing / invoices | ❌ | ❌ |
| Inventory / suppliers | ❌ | ❌ |

---

## Frontend API modules

| Module | File | Endpoints wrapped |
|--------|------|-------------------|
| auth | `lib/api/auth.ts` | login, register, me, logout |
| users | `lib/api/users.ts` | profile update |
| patients | `lib/api/patients.ts` | byUserId |
| doctors | `lib/api/doctors.ts` | list |
| appointments | `lib/api/appointments.ts` | create, upcoming, cancel*, byId* |
| products | `lib/api/products.ts` | list, byId, featured*, categories* |
| orders | `lib/api/orders.ts` | create, byPatient, byId* |
| payments | `lib/api/payments.ts` | stripe, razorpay, verify, failed |

\* defined but unused in UI

---

## Authorization issues to fix (Phase 1–2)

1. `canAccessPatientRecord` uses `req.params.id` but routes use `patientId`
2. Order/appointment list endpoints don't scope to `req.user`
3. Doctor profile update doesn't verify doctor ownership
4. User GET/PUT by ID lacks ownership check
5. Payment create endpoints don't verify order belongs to user (except razorpay/failed)
