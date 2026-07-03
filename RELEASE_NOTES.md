# VisionCare Pro — Release Notes

---

## Release 0.2.0-planning (2026-07-03) — Phase 0 Documentation

**Type:** Planning release (no production deployment)

### What's included
- Honest architecture analysis of entire codebase
- 20-phase master implementation plan toward enterprise eye-care platform
- Feature matrix mapping ~70 capabilities to implementation status
- API and database status inventories
- Known limitations register (P0–P3)
- Testing status truth report

### What is NOT included
- No new user-facing features in this release
- No role-based dashboards yet
- No clinical modules (prescriptions, EMR) yet

### Current usable product (unchanged)
Patients who register can:
- Book eye-care appointments (after `npm run db:seed`)
- Browse optical products and checkout with Razorpay
- View order history

### Recommended reading order
1. `PROJECT_STATUS.md` — start here
2. `FEATURE_MATRIX.md` — what exists vs missing
3. `IMPLEMENTATION_PLAN.md` — roadmap
4. `KNOWN_LIMITATIONS.md` — don't get surprised
5. `SETUP_PREREQUISITES.md` — how to run dev environment today

### Next release target
**0.3.0 — Phase 1 Foundation**
- Role-based navigation shells
- Docker bootstrap fixes
- Documentation credential corrections
- Critical RBAC fixes

---

## Release 0.1.0 (2024-03) — Initial scaffold

Initial open-source style scaffold with backend API, patient-facing frontend MVP, and comprehensive (but aspirational) documentation.

See `CHANGELOG.md` for technical history.

---

## Test credentials (accurate as of 2026-07-03)

| Role | Email | Password | How to get |
|------|-------|----------|------------|
| Patient | Your email | Your password | Register at `/register` (role: Patient) |
| Doctor | `doctor@test.com` | `Password123!` | `cd backend && npm run db:seed` |
| Admin | `admin@visioncarepro.com` | `Admin@123` (verify) | Created by migration |

**Do not use** `patient@test.com`, `admin@test.com`, or `password123` from older docs — those are incorrect.

---

## Support

For implementation progress, see `PHASE_TRACKER.md`.
