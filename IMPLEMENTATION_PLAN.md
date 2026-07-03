# VisionCare Pro — Master Implementation Plan

**Last updated:** 2026-07-03  
**Objective:** Transform VisionCare Pro into a production-grade, multi-role eye-care hospital platform with integrated optical store.

**Strategy:** Phased delivery. Each phase is independently deployable, tested, and documented before the next begins.

---

## Guiding principles

1. **Extend, don’t duplicate** — reuse existing services/repos where they exist
2. **Backend first for new domains** — API + RBAC + migrations before UI
3. **Role-specific UI** — never reuse patient pages for doctor/admin
4. **No placeholders** — each shipped feature is end-to-end
5. **Docs stay in sync** — update tracking files at end of every phase

---

## Phase overview

| Phase | Name | Goal | Deployable outcome |
|-------|------|------|-------------------|
| 0 | Architecture Analysis | Truthful audit + roadmap | Planning docs (this set) |
| 1 | Foundation & Truth | Fix gaps, RBAC shell, Docker, docs | Stable dev env + role nav skeleton |
| 2 | Auth & Security Hardening | Refresh tokens, ownership checks, audit start | Secure API baseline |
| 3 | Patient Portal (Complete) | Full patient UX | Patient can use hospital + shop end-to-end |
| 4 | Doctor Portal | Schedule, appointments, availability | Doctor daily workflow in UI |
| 5 | Reception & Front Desk | Walk-ins, queue, check-in | Reception operational dashboard |
| 6 | Admin Portal | Users, catalog, orders, settings | Admin controls without Postman |
| 7 | Appointment System (Advanced) | Slots, calendar, telemedicine links | Enterprise scheduling |
| 8 | EMR & Medical Records | Upload, view, clinical notes | Patient history in UI |
| 9 | Prescription System | Rx create/view, medications | Post-consultation workflow |
| 10 | Optometry & Vision Records | Eye measurements, lens Rx | Optical clinical data |
| 11 | Optical Store (Enhanced) | Rx-required products, optical orders | Store aligned with prescriptions |
| 12 | Inventory & Suppliers | Stock, POs, low-stock alerts | Inventory management |
| 13 | Billing & Invoices | Invoices, insurance fields | Financial records |
| 14 | Payments (Production) | Stripe UI, webhooks, refunds | Payment parity |
| 15 | Notifications | Email, SMS, in-app | Patient/doctor alerts |
| 16 | Reports & Analytics | Dashboards, exports | Management insights |
| 17 | System Settings | Hospital config, feature flags | Configurable deployment |
| 18 | Audit & Compliance | Audit logs UI, activity trail | Compliance readiness |
| 19 | Testing & QA | Unit, integration, E2E | CI test gate |
| 20 | Production Hardening | Monitoring, backup, perf, a11y | Production launch |

Phases 5, 10, 12–13 may be reordered based on hospital priority; dependencies noted in PHASE_TRACKER.md.

---

## Phase 0 — Architecture Analysis ✅

**Deliverables:**
- PROJECT_STATUS.md, IMPLEMENTATION_PLAN.md, PHASE_TRACKER.md, FEATURE_MATRIX.md
- API_STATUS.md, DATABASE_STATUS.md, KNOWN_LIMITATIONS.md, TESTING_STATUS.md
- CHANGELOG.md, RELEASE_NOTES.md

**Exit criteria:** Stakeholder review of honest current state vs target.

---

## Phase 1 — Foundation & Truth

**Scope:**
- Fix misleading README/QUICKSTART credentials and “100% complete” claims
- Docker compose: migrate + seed entrypoint, env alignment (`CORS_ORIGINS`, `DB_SCHEMA`)
- Role-based layout shell: `(patient|doctor|admin|reception)` route groups
- Navbar/dashboard layout per role (menus only; pages may be stubs with “coming soon” only if blocked — prefer minimal working pages)
- Centralize API error handling; token refresh hook on frontend
- Fix known RBAC bugs (patient record param, order ownership)

**Files (expected):** `docker-compose.yml`, `frontend/src/components/layout/*`, `backend/src/middleware/authorization.js`, docs

**Exit criteria:** Each role sees different navigation after login; Docker one-command dev boot documented and working.

---

## Phase 2 — Auth & Security Hardening

**Scope:**
- Implement `POST /auth/refresh-token` on frontend
- Remove dev-only token leakage in auth responses
- Enforce resource ownership in User, Order, Appointment, Doctor services
- Password reset + change password UI
- Email verification flow (wire SendGrid/SMTP)
- Begin `audit_logs` writes for auth and admin actions
- CSRF strategy for cookie-based flows if adopted; XSS output review

**Exit criteria:** Security review checklist pass; no cross-user data access in manual tests.

---

## Phase 3 — Patient Portal (Complete)

**Scope:**
- Patient dashboard (appointments, orders, profile summary)
- Appointment cancel/reschedule UI
- Order detail page; retry failed payment
- Patient medical info view (read-only until Phase 8)
- Register flow ensures patient profile creation
- Empty/loading/error states polished

**Exit criteria:** Patient never needs Postman; all patient APIs have UI.

---

## Phase 4 — Doctor Portal

**Scope:**
- Doctor dashboard: today’s appointments, pending confirmations
- Appointment status updates (confirm, complete, no-show)
- Availability & slot management UI
- Doctor profile management
- Patient list for assigned appointments (not full EMR yet)

**Exit criteria:** Doctor never uses patient booking page as primary workflow.

---

## Phase 5 — Reception & Front Desk

**Scope:**
- Reception dashboard: daily schedule across doctors
- Walk-in appointment creation
- Check-in / queue / token number (new tables if needed)
- Quick patient lookup/register

**Exit criteria:** Reception can run front desk without admin access.

---

## Phase 6 — Admin Portal

**Scope:**
- Admin dashboard (KPIs from existing stats endpoints)
- User management (list, deactivate, roles)
- Product CRUD, stock management, low-stock view
- Order management (status, recent, sales)
- Doctor onboarding approval (if required)

**Exit criteria:** Admin never needs Postman for daily ops.

---

## Phase 7 — Appointment System (Advanced)

**Scope:**
- Slot generation from doctor_availability
- Conflict detection hardening
- Calendar views (day/week)
- Telemedicine: Jitsi link generation on confirm
- Reminder hooks (Phase 15 integration point)

---

## Phase 8 — EMR & Medical Records

**Scope:**
- Medical record upload (S3/local storage abstraction)
- Patient medical history UI
- Clinical notes on appointments
- Doctor access scoped to treating relationship

**Database:** Use existing `medical_records`; extend if needed.

---

## Phase 9 — Prescription System

**Scope:**
- Full prescription CRUD API (new routes/services/repos)
- Medications linked to prescriptions
- Patient view prescriptions; doctor create after appointment
- PDF export (optional sub-task)

**Database:** `prescriptions`, `medications` — currently schema-only.

---

## Phase 10 — Optometry & Vision Records

**Scope:**
- Eye examination records (SPH, CYL, AXIS, ADD, PD, etc.)
- Link to prescription / optical order
- Optometrist role workflows (may extend `staff` role)

**Database:** New migration `eye_examinations` or JSONB on prescriptions.

---

## Phase 11 — Optical Store (Enhanced)

**Scope:**
- Prescription-required product enforcement at checkout
- Optical order workflow (frame + lens selection)
- Link orders to prescriptions
- Enhanced product catalog (categories, filters using existing API)

---

## Phase 12 — Inventory & Suppliers

**Scope:**
- Suppliers, purchase orders, stock movements
- Reorder alerts integration with admin dashboard
- Returns to supplier

**Database:** New tables: `suppliers`, `purchase_orders`, `stock_movements`.

---

## Phase 13 — Billing & Invoices

**Scope:**
- Invoice generation for appointments + orders
- Insurance fields on patient (existing columns)
- Payment allocation tracking
- GST/tax rules (India)

**Database:** New `invoices`, `invoice_items`.

---

## Phase 14 — Payments (Production)

**Scope:**
- Stripe Checkout UI parity with Razorpay
- Webhook hardening, idempotency
- Refunds API + admin UI
- Reconciliation report

---

## Phase 15 — Notifications

**Scope:**
- Email service (transactional)
- SMS (Twilio) for appointment reminders
- In-app notifications (`notifications` table)
- WhatsApp-ready adapter interface (implementation optional)

---

## Phase 16 — Reports & Analytics

**Scope:**
- Admin reports: revenue, appointments, inventory
- Doctor performance
- Export CSV/PDF
- Charts on dashboards

---

## Phase 17 — System Settings

**Scope:**
- Hospital profile, clinic timings, holidays
- Feature flags enforced in code (`ENABLE_*`)
- Payment gateway config UI (admin)
- Email/SMS template management

---

## Phase 18 — Audit & Compliance

**Scope:**
- Audit log API + admin viewer
- Activity on all sensitive mutations
- Data retention policies documented
- HIPAA-ready checklist (organizational items documented)

---

## Phase 19 — Testing & QA

**Scope:**
- Jest + Supertest backend suite
- Playwright E2E for critical flows per role
- CI runs tests on PR
- Load test baseline for appointments + checkout

---

## Phase 20 — Production Hardening

**Scope:**
- Sentry integration
- Structured logging + log aggregation guide
- `docker-compose.prod.yml` + health checks
- Backup/restore runbook
- Performance budgets, a11y audit, SEO for public pages
- i18n scaffolding (English first)

---

## Dependency graph (simplified)

```
Phase 0 → 1 → 2 → 3 ──────────────────────────────┐
              ↓                                      │
              4 (Doctor) ←── 3                       │
              ↓                                      │
              5 (Reception) ←── 4                    │
              ↓                                      │
              6 (Admin) ←── 2                        │
              ↓                                      │
              7 (Appointments+) ←── 4, 5             │
              ↓                                      │
              8 (EMR) ←── 2, 4                       │
              ↓                                      │
              9 (Rx) ←── 8                           │
              ↓                                      │
              10 (Optometry) ←── 9                   │
              ↓                                      │
              11 (Store+) ←── 9, 10, 3 ──────────────┘
              ↓
              12 (Inventory) ←── 6, 11
              ↓
              13 (Billing) ←── 11, 14
              ↓
              14 (Payments prod)
              ↓
              15 (Notifications) ←── 7, 13
              ↓
              16 (Reports) ←── 6, 12, 13
              ↓
              17 (Settings)
              ↓
              18 (Audit) ←── 2
              ↓
              19 (Testing) — ongoing from Phase 2
              ↓
              20 (Production)
```

---

## Estimated effort (rough)

| Phases | Calendar (1 senior full-stack) |
|--------|--------------------------------|
| 0–1 | 1–2 weeks |
| 2–3 | 2–3 weeks |
| 4–6 | 4–6 weeks |
| 7–11 | 6–10 weeks |
| 12–18 | 8–12 weeks |
| 19–20 | 3–4 weeks |

**Total:** ~6–9 months for one engineer; parallel team reduces wall-clock time.

---

## Success definition

The project reaches “production-grade” when:

- Every role in FEATURE_MATRIX.md marked ✅ for core workflows
- TESTING_STATUS.md shows automated coverage on critical paths
- KNOWN_LIMITATIONS.md has no P0 items
- Documentation matches code (no false “100% complete” claims)
- A hospital can operate daily on the platform without Postman
