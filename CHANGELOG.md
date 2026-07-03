# VisionCare Pro — Changelog

All notable changes to this project. Format based on [Keep a Changelog](https://keepachangelog.com/).

---

## [Unreleased]

### Planning
- Added enterprise implementation planning documentation set (Phase 0)
- PROJECT_STATUS.md, IMPLEMENTATION_PLAN.md, PHASE_TRACKER.md, FEATURE_MATRIX.md
- API_STATUS.md, DATABASE_STATUS.md, KNOWN_LIMITATIONS.md, TESTING_STATUS.md
- CHANGELOG.md, RELEASE_NOTES.md

### Fixed (development sessions — pre-planning)
- Auth bootstrap, validation error messages, successResponse parameter order
- Appointments: auto-load upcoming, patient profile auto-fill, UX copy
- Checkout: auto patient profile, INR formatting, Razorpay modal + verify
- Orders: patient→user_id lookup fix, order items display
- Cart: localStorage persistence per user; clear on logout
- Logout button + server token blacklist fix
- Payment: Razorpay status verification; failed payment recording
- Database: schema search_path, migration rollback exclusion, seed doctor/products

### Known gaps documented
- No role-based UI; clinical modules schema-only; docs overstated completeness

---

## [0.1.0] — 2024-03 (historical baseline)

### Added
- Initial Express backend with auth, users, patients, doctors, appointments, products, orders, payments
- PostgreSQL migration with 19 tables
- Next.js frontend: login, register, profile, appointments, shop, cart, checkout, orders
- Docker compose for postgres, redis, backend, frontend
- Stripe and Razorpay payment service stubs
- Extensive documentation (README, QUICKSTART, DEPLOYMENT_GUIDE, etc.)

### Known issues at 0.1.0
- Frontend marked "100% complete" inaccurately
- Many DB tables without API or UI
- RBAC middleware incomplete at service layer

---

## Versioning policy (from Phase 1 onward)

- **MAJOR:** Breaking API or migration changes
- **MINOR:** New phase completion with user-visible features
- **PATCH:** Bug fixes within a phase

Each completed phase → update this file + RELEASE_NOTES.md.
