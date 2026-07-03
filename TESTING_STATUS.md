# VisionCare Pro — Testing Status

**Last updated:** 2026-07-03

---

## Summary

| Category | Status |
|----------|--------|
| Automated unit tests | ❌ None |
| Automated integration tests | ❌ None |
| E2E tests | ❌ None |
| Manual test guide | ✅ TESTING_GUIDE.md (partially outdated) |
| CI pipeline | 🚧 Lint + frontend build only |

---

## Backend

| Item | Status |
|------|--------|
| Jest in package.json | ✅ Declared |
| jest.config.js | ❌ Missing |
| Test files | ❌ None under `backend/src` |
| `npm test` | ❌ Would fail or run empty |
| Supertest | ✅ Dev dependency; unused |
| ESLint | ✅ Configured; CI runs lint |

---

## Frontend

| Item | Status |
|------|--------|
| Jest / Vitest | ❌ Not configured |
| Playwright / Cypress | ❌ Not present |
| `npm test` script | ❌ Not defined |
| ESLint | ✅ `npm run lint` |
| CI build | ✅ `next build` in GitHub Actions |

---

## CI (`.github/workflows/ci.yml`)

| Job | Runs |
|-----|------|
| Backend lint | ✅ |
| Frontend lint | ✅ |
| Frontend build | ✅ |
| Backend tests | ❌ |
| E2E | ❌ |
| Docker build | ❌ |
| DB migrate smoke | ❌ |

---

## Manual testing performed (development)

| Flow | Last verified | Notes |
|------|---------------|-------|
| Patient register/login | 2026-07 | Working |
| Book appointment | 2026-07 | Requires db:seed |
| Shop + cart + checkout | 2026-07 | Razorpay test mode |
| Orders list | 2026-07 | Fixed patient→user_id lookup |
| Logout | 2026-07 | Working |
| Wrong OTP payment | 2026-07 | Fixed with Razorpay status verify |
| Admin UI differentiation | — | **Not tested — feature absent** |
| Doctor UI differentiation | — | **Not tested — feature absent** |

---

## TESTING_GUIDE.md accuracy

| Issue | Correction needed |
|-------|-------------------|
| Wrong test credentials | Use SETUP_PREREQUISITES.md |
| `localStorage visioncare_user` | Use `visioncare_access_token` |
| Implies 50+ automated cases | Manual procedures only |

---

## Phase 19 target state

### Backend (Jest + Supertest)
- [ ] Auth: register, login, logout, refresh
- [ ] RBAC: admin/doctor/patient forbidden paths
- [ ] Appointments: create, conflict, cancel
- [ ] Orders: create, payment verify mock
- [ ] Products: CRUD admin only

### Frontend (Playwright)
- [ ] Patient: register → book → shop → checkout
- [ ] Doctor: login → view schedule → confirm appointment
- [ ] Admin: login → create product → view orders

### CI gate
- [ ] All tests pass on PR
- [ ] Minimum coverage threshold (TBD)

---

## How to manually smoke-test today

```bash
# 1. Backend
cd backend && npm run db:setup && npm run dev

# 2. Frontend
cd frontend && npm run dev

# 3. Seed doctor + products required
# 4. Register patient at http://localhost:3000/register
# 5. Test appointments, shop, checkout
```

See `SETUP_PREREQUISITES.md` for accurate credentials.
