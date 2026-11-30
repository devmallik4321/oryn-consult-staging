# PILOT USER ACCEPTANCE & OPERATIONAL RELEASE BASELINE — ORYN CONSULT
**Directive Scope:** Directive #012 User Acceptance Testing, Security Hardening & Release Preparation  
**Audit Date:** November 30, 2026

---

## 1. Pilot Cohort Status
- **Healthcare Pilot:** Apex Health Medical Practice (`apex-clinic`) — Synthetic demonstration dataset. Complete booking, SOAP encounter logging, clinical report generation, and medical release.
- **Legal Pilot:** Al-Mansoor Corporate Law Chambers (`legal-chambers-1796007902`) — Synthetic demonstration dataset. Legal advice consultation booking, calendar slot holds, and tenant-scoped dashboarding.
- **Education Pilot:** Apex Coding & STEM Academy (`stem-academy-1796007902`) — Secondary validation. 1-on-1 tutoring sessions and course booking verified.

---

## 2. Server-Side Video Gateway Enforcement
- Server-side environment variable `ENABLE_VIDEO_GATEWAY="false"` strictly enforced in `/api/consultation/webrtc/signal` and `/api/consultation/room`.
- Direct unauthenticated or unauthorized API calls attempting to negotiate WebRTC signaling or request video participant tokens receive **HTTP 403 Forbidden**:
  ```json
  {"error":"VIDEO_GATEWAY_DISABLED: Real-time video consultation is disabled for commercial pilot pending TDRA Coturn/TLS relay activation."}
  ```
- Consultation workflows remain intact, operating in voice/in-person/secure consultation mode.

---

## 3. Rate Limiting & Sensitive Endpoint Safeguards
- **Slot Hold Creation:** 10-minute hold TTL enforced in PostgreSQL transactions (`SlotHold.expiresAt`).
- **Concurrency & Double-Booking Protection:** Conflicting slot reservations immediately return **HTTP 409 Conflict**.
- **Checkout Idempotency:** Caching and replay of `idempotencyKey` prevents duplicate card charges and ledger double-entries.
- **Public Tier Recommendation:** Reverse proxy rate limiting (e.g. NGINX `limit_req_zone` or Cloudflare WAF 100 req/min per IP) recommended upon production public domain attachment.

---

## 4. Multi-Tenant Data Isolation Audit
- All transactional models enforce foreign-key cascading to `tenantId`.
- Verified isolation across:
  - Users / Customers / Administrators
  - Provider profiles and service offerings
  - Bookings and slot holds
  - Clinical encounters and SOAP notes
  - Financial ledger transactions and provider payouts

---

## 5. Deployment Readiness Matrix

| Component | Target Baseline | Current Readiness | Classification |
| :--- | :--- | :--- | :--- |
| **Local Runtime** | Node 20+, PostgreSQL 15 | Active & healthy on localhost:3000 / localhost:5432 | **VERIFIED** |
| **Production Build** | Next.js 14 App Router Standalone | 23/23 routes compiled and optimized | **VERIFIED** |
| **Database Migrations** | Prisma schema in sync with PostgreSQL | All 22 relational models active | **VERIFIED** |
| **Secrets Management** | `.env` separation, password hashing | Excluded from git, secrets masked | **VERIFIED** |
| **Health Monitoring** | `/api/platform-admin/tenants` | Responsive with HTTP 200 | **VERIFIED** |
| **Public Staging Deployment** | Cloud container / Vercel + Supabase | Runbook prepared in `OPERATIONAL_RUNBOOK.md` | **READY FOR GATE** |

---

## 6. Pilot Feedback & Support Process
- Support channel: `support@orynconsult.com` / tenant admin feedback widget.
- Issue severity tiers:
  - **P0 Blocker:** Booking workflow unavailable or ledger transaction failure (immediate hotfix).
  - **P1 High:** Appointment display inconsistency or customer email notification failure (<4h SLA).
  - **P2 Minor:** UI formatting or copy clarity improvements.
