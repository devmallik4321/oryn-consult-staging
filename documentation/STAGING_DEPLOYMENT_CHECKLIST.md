# STAGING DEPLOYMENT PREPARATION CHECKLIST — ORYN CONSULT
**Target Staging Stack:** Vercel (Next.js 14) + Supabase (PostgreSQL 15)  
**Execution Gate:** Requires Owner Approval (Directive #014, Section 11)

---

## 1. Pre-Deployment Configuration Checklist

- [x] **1. Codebase Portability & Build Verification:**
  - Standalone Next.js 14 App Router compiled cleanly (`npm run build`).
  - Zero local disk state dependencies (ephemeral serverless compatibility verified).
- [x] **2. Database Schema & Migration Verification:**
  - All 22 Prisma models compatible with Supabase PostgreSQL 15+.
  - Automated migration plan (`npx prisma migrate deploy`) prepared.
- [x] **3. Server-Side Video Gating Enforced:**
  - `ENABLE_VIDEO_GATEWAY="false"` strictly enforced in route handlers.
  - Direct signaling and room joining requests reject with HTTP 403.
- [x] **4. Rate Limiting Strategy:**
  - Application-level slot hold locks (10m TTL) and 409 double-booking rejection active.
  - Production shared Redis requirement documented for edge cluster deployment.
- [x] **5. Synthetic Data Exclusivity:**
  - 10 active demonstration tenants registered.
  - Zero real patient/client data loaded.
- [ ] **6. Human Owner Approval (STOP GATE):**
  - [ ] Approval to create external Vercel project.
  - [ ] Approval to provision Supabase staging database instance.
  - [ ] Approval to configure environment secrets in Vercel dashboard.
- [ ] **7. Post-Deployment Verification (Pending Owner Approval):**
  - Run `scratch/test_directive_14.py` against live staging URL.
  - Invite designated pilot clinicians, counsel, and tutors for evaluation.
