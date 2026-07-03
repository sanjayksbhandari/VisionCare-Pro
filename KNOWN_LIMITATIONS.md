# VisionCare Pro — Known Limitations

**Last updated:** 2026-07-03

Prioritized list of gaps between documentation claims and actual behavior.

---

## P0 — Critical (fix in Phase 1–2)

| ID | Limitation | Impact |
|----|------------|--------|
| P0-1 | **No role-based UI** — admin/doctor/patient share same navbar and pages | Wrong product experience; admin cannot operate |
| P0-2 | **RBAC not enforced in services** — users may access others' profiles/orders via API | Security risk |
| P0-3 | **`canAccessPatientRecord` bug** — compares wrong param name | Patient record access middleware ineffective |
| P0-4 | **Documentation claims "100% complete" / "production ready"** | Misleads stakeholders and testers |
| P0-5 | **Test credentials in docs wrong** — patient/admin not seeded; doctor password mismatch | Login failures during onboarding |

---

## P1 — High (fix in Phase 2–6)

| ID | Limitation | Impact |
|----|------------|--------|
| P1-1 | No token refresh on frontend — session expires abruptly | Poor UX |
| P1-2 | Auth emails not sent — tokens returned in API (dev mode) | Cannot verify email in production |
| P1-3 | No automated tests — zero test files | Regressions undetected |
| P1-4 | Docker compose doesn't run migrate/seed | Fresh Docker setup fails silently |
| P1-5 | Admin has no patient profile — shop/appointments break for admin login | Admin account unusable for patient flows |
| P1-6 | Doctor has no dashboard — must use patient booking UI | Doctor workflow blocked in UI |
| P1-7 | Stripe checkout not wired in UI | Incomplete payment option |
| P1-8 | No appointment cancel/reschedule in UI | Incomplete patient workflow |

---

## P2 — Medium (Phase 7–15)

| ID | Limitation | Impact |
|----|------------|--------|
| P2-1 | Prescriptions, medications — schema only | Clinical workflow missing |
| P2-2 | Medical records — no upload API | EMR not functional |
| P2-3 | Reviews — no CRUD | Social proof missing |
| P2-4 | Notifications — table unused | No alerts |
| P2-5 | Audit logs — table unused | No compliance trail |
| P2-6 | Telemedicine — `meeting_link` never populated | Telemedicine type is cosmetic |
| P2-7 | Feature flags in env not enforced in code | Flags have no effect |
| P2-8 | S3/Twilio/Sentry deps installed but unused | Dead dependencies |
| P2-9 | `staff` role in schema — almost no dedicated routes | Role undefined in product |
| P2-10 | No reception, queue, billing, inventory modules | Hospital ops incomplete |

---

## P3 — Low (Phase 16–20)

| ID | Limitation | Impact |
|----|------------|--------|
| P3-1 | No i18n, dark mode, a11y audit | Enterprise polish |
| P3-2 | No `docker-compose.prod.yml` despite docs | Production deploy gap |
| P3-3 | No LICENSE file despite README | Legal clarity |
| P3-4 | Rate limit env vars not wired — hardcoded constants | Config inflexibility |
| P3-5 | Unused rate limiters defined (`paymentLimiter`, etc.) | Dead code |
| P3-6 | APPOINTMENT_TYPES constant mismatch with DB values | Potential bugs |
| P3-7 | No Postman collection referenced in docs | API exploration harder |

---

## Documentation inaccuracies (to correct in Phase 1)

| Doc claim | Reality |
|-----------|---------|
| Frontend 100% complete | 10 pages; patient MVP only |
| 12+ pages | 10 `page.tsx` files |
| Login `patient@test.com` | Not seeded |
| Login `doctor@test.com` / `password123` | Password is `Password123!` |
| Login `admin@test.com` | Email is `admin@visioncarepro.com` |
| Health returns `{"status":"ok"}` | Returns `success`, `message`, `timestamp` |
| 17 tables | 19 application tables |
| Automated test suite | None exists |

---

## What works despite limitations

- Patient registration → login → book appointment (with seed)
- Shop → cart → Razorpay checkout → orders list
- Per-user cart persistence (logout clears; login restores)
- Logout with server token blacklist
- Backend API for admin/doctor operations (Postman only)

---

## Admin login note

Migration inserts `admin@visioncarepro.com` with a bcrypt hash commented as `Admin@123`. **Verify this hash works in your environment** — if login fails, reset password via DB or add admin to seed script in Phase 1.
