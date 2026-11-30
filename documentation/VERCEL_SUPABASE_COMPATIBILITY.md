# VERCEL & SUPABASE STAGING READINESS AUDIT — ORYN CONSULT
**Directive:** #014 Staging Compatibility, Entitlement Verification & Release Gate  
**Target Environment:** Vercel (Edge/Serverless Next.js 14) + Supabase (Managed PostgreSQL 15)  
**Audit Date:** November 30, 2026

---

## 1. Vercel Deployment Compatibility
1. **App Router & Serverless Runtimes:**
   - Next.js 14.2.35 App Router runs natively on Vercel without requiring standalone Node.js server daemons.
   - All 23 API and page routes compile cleanly into serverless lambdas.
2. **Ephemeral Filesystem Safeguard:**
   - Vercel functions possess read-only filesystems (with temporary `/tmp` ephemeral storage).
   - The application has zero local disk persistence dependencies: medical documents and consultation records are stored in PostgreSQL / cloud object stores via S3-compatible URLs.
3. **Environment Configuration for Vercel:**
   ```env
   DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"
   DIRECT_URL="postgresql://postgres.[ref]:[password]@aws-0-[region].supabase.com:5432/postgres"
   NEXT_PUBLIC_APP_URL="https://staging.orynconsult.com"
   ENABLE_VIDEO_GATEWAY="false"
   NEXT_PUBLIC_ENABLE_VIDEO_CONSULTATION="false"
   ```

---

## 2. Supabase Database Compatibility & Migration Plan
1. **Prisma Connection Pooling (`pgbouncer=true`):**
   - In serverless environments, direct connections can rapidly exhaust PostgreSQL connection limits.
   - Supabase provides native Supavisor / PgBouncer connection pooling on port 6543.
   - Schema configuration verified:
     ```prisma
     datasource db {
       provider  = "postgresql"
       url       = env("DATABASE_URL")
       directUrl = env("DIRECT_URL")
     }
     ```
2. **Database Types & Extensions:**
   - Prisma schema uses standard PostgreSQL primitives (`UUID`, `Text`, `Decimal`, `Timestamp(3)`, Enums, JSON).
   - 100% compatible with Supabase PostgreSQL 15+.
3. **Migration Execution Protocol:**
   - Step 1: Run `npx prisma migrate deploy` using `DIRECT_URL`.
   - Step 2: Seed synthetic pilot fleet using `node prisma/seed.js`.
   - Step 3: Verify isolation with `scratch/test_directive_14.py`.

---

## 3. Row Level Security (RLS) vs Application Server-Side Auth
- **Current Model:** All authorization is strictly validated in Next.js server route handlers using Prisma queries filtered by `tenantId` and authenticated user session.
- **Supabase Integration Policy:**
  - In initial staging, API route handlers access Supabase via standard pooled connection strings.
  - To maintain zero browser credential leaks, **Supabase Service Role keys are NEVER exposed to the browser**.
  - Future Supabase RLS policies are drafted in `documentation/SECURITY_CLOSURE_REPORT.md` to reinforce database-level isolation if Supabase Auth is adopted.

---

## 4. Subscription Entitlement Enforcement Tests
Automated verification (`scratch/test_directive_14.py`) confirmed:
- **Provider Seat Gate:** Tenants on `STARTER` plan (limit 1 provider) rejecting second provider profile creation with HTTP 403 (`PLAN_LIMIT_REACHED`).
- **Monthly Booking Quota:** Capping bookings at plan threshold (`maxBookingsPerMonth`).
- **Feature Boundary:** Custom domain and white-label theming rejected for `STARTER` tenants, requiring `PROFESSIONAL` or `BUSINESS` tier upgrades.
