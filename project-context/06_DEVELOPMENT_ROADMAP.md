# 06. DEVELOPMENT ROADMAP — ORYN CONSULT

## Stage 1: Functional-First Telehealth MVP (Sprints 1–4)
- **Phase 01 (Foundation & Specs):** Project initialization, SDLC setup, requirements workbook, context portability [DONE - Directive #001].
- **Phase 02 (Core Data Model & Migrations):** Prisma schema definition, tenant seed script, provider catalog and service offerings.
- **Phase 03 (Booking & Calendar Engine):** Availability computation, slot hold lock, checkout form, mock payment flow.
- **Phase 04 (Doctor & Customer Portals):** Customer appointment management, doctor schedule cockpit, consultation dashboard.
- **Phase 05 (WebRTC Video Room):** LiveKit SFU integration, video room layout, camera/mic controls, in-call chat.
- **Phase 06 (Clinical Module):** SOAP notes, digital prescription generator (PDF download), medical document uploads.
- **Phase 07 (Omnichannel Comms):** Automated email/WhatsApp notifications for booking confirmations and reminders.

## Stage 2: Security & Technical Hardening (Sprints 5–6)
- Multi-tenant Row-Level Security verification.
- HIPAA/GDPR clinical audit trail and encrypted PHI fields.
- End-to-end Playwright automated test suites.
- Containerization (Dockerfile, docker-compose.yml).

## Stage 3: Commercialization & Multi-Verticals (Sprints 7+)
- White-label clinic subdomains & custom DNS routing.
- Stripe Connect split payouts and commission accounting.
- Business vertical templates (Legal, Financial, Tutoring).
