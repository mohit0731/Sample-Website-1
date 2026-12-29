# XYZ — Minimalist Luxury Menswear & Streetwear Storefront

Full-stack e-commerce platform built for **XYZ**, an independent minimalist menswear brand (India / INR `₹`).

## Stack
- **Frontend:** Next.js 15 App Router, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons, `next/image` (WebP/AVIF)
- **Backend & Persistence:** Next.js Route Handlers with Zod runtime validation, SQLite (`node:sqlite` + formal migrations in `src/lib/migrations.ts`) and RLS-protected PostgreSQL schema (`supabase/schema.sql`)
- **Payments:** Razorpay Checkout integration with server-side HMAC-SHA256 verification, Razorpay Payments API reconciliation, and raw-body Webhook signature verification
- **Authentication:** Argon2id password hashing, stateful DB-backed `HttpOnly` / `Secure` / `SameSite=Lax` sessions, rate limiting, and expiring single-use password reset & email verification tokens

## Setup & Running
1. Copy `.env.example` to `.env.local` and configure required secrets (`XYZ_AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, and Razorpay credentials).
2. Provision an administrator account securely via CLI:
   ```bash
   XYZ_ADMIN_EMAIL="owner@yourdomain.com" XYZ_ADMIN_PASSWORD="StrongPassword!123" node scripts/provision-admin.mjs
   ```
3. Install dependencies, build, and start:
   ```bash
   npm install
   npm run build
   npm run start
   ```

## Operations & Testing
- **Database Backup:** `node scripts/backup-db.mjs`
- **Automated Test Suite:** `npm test`
- **Type Check & Lint:** `npx tsc --noEmit && npm run lint`
