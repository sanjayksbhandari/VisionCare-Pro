# VisionCare Pro Frontend

Next.js 14 + TypeScript frontend for VisionCare Pro.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Redux Toolkit
- Axios

## Implemented Routes

- `/` - Landing and module navigation
- `/login` - User login
- `/register` - User signup
- `/profile` - Profile update
- `/appointments` - Book and view upcoming appointments
- `/shop` - Product catalog with filtering
- `/shop/[productId]` - Product detail
- `/cart` - Cart management
- `/checkout` - Create order and initiate payment
- `/orders` - Fetch patient orders

## Environment

Set in `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
NEXT_PUBLIC_RAZORPAY_KEY_ID=
```
