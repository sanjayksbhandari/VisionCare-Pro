# VisionCare Pro — Database Status

**Last updated:** 2026-07-03  
**Engine:** PostgreSQL 15  
**Schema:** `visioncare_dev` (configurable via `DB_SCHEMA`)  
**Migration:** `backend/src/database/migrations/001_initial_schema.sql`  
**Table count:** 19 application tables + 1 `migrations` tracking table

---

## Table inventory

| # | Table | Purpose | Written by app | Read by app | UI |
|---|-------|---------|----------------|-------------|-----|
| 1 | `users` | Accounts | ✅ | ✅ | ✅ |
| 2 | `user_addresses` | Shipping/billing | ✅ | ✅ | ❌ |
| 3 | `patients` | Patient profiles | ✅ | ✅ | 🚧 indirect |
| 4 | `doctors` | Doctor profiles | ✅ | ✅ | 🚧 list only |
| 5 | `doctor_qualifications` | Degrees | ✅ | ✅ | ❌ |
| 6 | `doctor_availability` | Weekly slots | ✅ | ✅ | ❌ |
| 7 | `appointments` | Bookings | ✅ | ✅ | ✅ |
| 8 | `prescriptions` | Rx header | ❌ | 🚧 joins only | ❌ |
| 9 | `medications` | Rx line items | ❌ | ❌ | ❌ |
| 10 | `medical_records` | Documents | ❌ | 🚧 history read | ❌ |
| 11 | `products` | Catalog | ✅ | ✅ | ✅ |
| 12 | `orders` | Orders | ✅ | ✅ | ✅ |
| 13 | `order_items` | Order lines | ✅ | ✅ | ✅ |
| 14 | `reviews` | Doctor/product reviews | ❌ | 🚧 aggregates | ❌ |
| 15 | `notifications` | In-app alerts | ❌ | ❌ | ❌ |
| 16 | `email_verification_tokens` | Email verify | ❌ | ❌ | ❌ |
| 17 | `password_reset_tokens` | Password reset | ❌ | ❌ | ❌ |
| 18 | `refresh_tokens` | Refresh JWT | ❌ | ❌ | ❌ |
| 19 | `audit_logs` | Compliance trail | ❌ | ❌ | ❌ |

**Note:** Token tables exist in schema but auth uses **Redis** for tokens in current implementation.

---

## Seed data (`npm run db:seed`)

| Entity | Created | Credentials |
|--------|---------|-------------|
| Admin user | Via migration SQL | `admin@visioncarepro.com` — see KNOWN_LIMITATIONS |
| Doctor | Seed script | `doctor@test.com` / `Password123!` |
| Patient | **Not seeded** | Register via UI |
| Products | 3 sample items | After seed |
| Appointments | None | — |
| Orders | None | — |

---

## Planned migrations (future phases)

| Phase | Proposed tables / changes |
|-------|---------------------------|
| 5 | `queues`, `queue_tokens`, `walk_in_registrations` |
| 8 | Extend `medical_records` usage; optional `clinical_notes` |
| 9 | Active use of `prescriptions`, `medications` |
| 10 | `eye_examinations` or JSONB on prescriptions |
| 11 | `optical_orders`, `optical_order_items` |
| 12 | `suppliers`, `purchase_orders`, `stock_movements` |
| 13 | `invoices`, `invoice_items`, `payments_ledger` |
| 17 | `hospital_settings`, `clinic_holidays` |
| 18 | Active use of `audit_logs` |

All new migrations will follow naming: `00N_description.sql` + rollback files.

---

## Commands

```bash
cd backend
npm run db:migrate    # Apply pending migrations
npm run db:seed       # Doctor + products
npm run db:reset      # Rollback + migrate (destructive)
npm run db:setup      # migrate + seed
```

---

## Environment variables

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Connection string (encode `@` in password) |
| `DB_SCHEMA` | PostgreSQL search_path schema |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Pool config fallback |

---

## Docker note

`docker-compose.yml` uses database name `visioncare_pro`; local `.env` often uses `visioncare_dev`. Align before production.

---

## Backup strategy (Phase 20)

- Not yet implemented
- Recommended: daily `pg_dump` of schema + WAL archiving for production
