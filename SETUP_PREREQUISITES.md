# VisionCare Pro — Prerequisites Before Using the App

Follow these steps **once** on a fresh local setup before booking appointments or using the shop.

---

## 1. Infrastructure (required)

| Service | Purpose | Check |
|---------|---------|--------|
| **PostgreSQL** | Database | Backend connects on port `5432` |
| **Redis** | Sessions / cache | `redis-cli ping` → `PONG` |
| **Backend** | API on port `5000` | `curl http://localhost:5000/api/health` |
| **Frontend** | UI on port `3000` | Open http://localhost:3000 |

Configure `backend/.env` (database, JWT secrets, Redis) as described in the project setup docs.

Run migrations:

```bash
cd backend
npm install
npm run db:migrate
```

---

## 2. Seed sample data (required for appointments & shop)

The app does **not** ship with doctors or products in the database by default.  
`seed.js` was previously empty — use the seed command below.

```bash
cd backend
npm run db:seed
```

This creates:

| Item | Details |
|------|---------|
| **Sample doctor** | Email: `doctor@test.com` · Password: `Password123!` |
| **Specialization** | Ophthalmology |
| **Sample products** | 3 items for the Shop page |

Safe to run multiple times — it skips data that already exists.

---

## 3. User accounts

### Patient (to book appointments)

1. Open http://localhost:3000/register  
2. Choose role **Patient**  
3. Complete the form (password must include upper, lower, number, and special character, e.g. `Test@1234`)  
4. Log in  
5. Go to **Manage Appointments**

Registration automatically creates a **patient profile** linked to your user account.

### Doctor (optional — for staff testing)

1. Register with role **Doctor**, **or** use the seeded account: `doctor@test.com` / `Password123!`  
2. After login, a doctor must complete their professional profile via API (`POST /api/doctors`) unless created by `db:seed`  
3. Doctor must have `is_available = true` to appear in the booking dropdown  

The seed script already creates a full doctor profile for local testing.

---

## 4. Feature checklist

| Feature | Prerequisites |
|---------|----------------|
| **Book appointment** | Logged-in **patient** + at least **one available doctor** (`npm run db:seed`) |
| **Browse shop** | Backend running + `npm run db:seed` (or add products manually) |
| **Checkout / payments** | Stripe or Razorpay test keys in `.env` (optional for browsing) |
| **Profile update** | Logged in; mobile format e.g. `9990465087` or `+919990465087` |
| **Email/SMS notifications** | SendGrid / Twilio keys + feature flags enabled (optional) |

---

## 5. Typical local workflow

```bash
# Terminal 1 — backend
cd backend
npm run db:migrate    # first time only
npm run db:seed       # adds doctor + products
npm run dev

# Terminal 2 — frontend
cd frontend
npm install
npm run dev
```

Then in the browser:

1. Register / log in as a **patient**  
2. Click **Manage Appointments**  
3. Select **Dr. Ravi Sharma - Ophthalmology** from the dropdown  
4. Pick date, time, and reason → **Book**

---

## 6. Adding more doctors manually (API)

After registering a user with role `doctor`, create their profile (requires login token):

```bash
curl -X POST http://localhost:5000/api/doctors \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "specialization": "Ophthalmology",
    "licenseNumber": "DOC-LIC-002",
    "experience": 8,
    "consultationFee": 600,
    "qualifications": [
      {
        "degree": "MBBS",
        "institution": "Medical College",
        "year": 2012
      }
    ]
  }'
```

---

## 7. Troubleshooting

| Problem | Solution |
|---------|----------|
| Empty doctor dropdown | Run `npm run db:seed` in `backend/` |
| Redirected to login after booking click | Log in again; ensure `/api/auth/me` returns 200 |
| Registration fails on gender/password | Use `male`/`female`/`other` and a strong password |
| Shop shows no products | Run `npm run db:seed` |
| Redis connection error | Start Redis: `brew services start redis` |

---

**Summary:** Run **`npm run db:migrate`** then **`npm run db:seed`**, register as a **patient**, log in, then book an appointment.
