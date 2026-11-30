# 01. PROJECT MASTER CONTEXT — ORYN CONSULT

- **Product Name:** ORYN CONSULT
- **System Classification:** Universal Appointment, Booking, Scheduling, Payment & Online Consultation SaaS Platform
- **Lead Architecture:** Multi-tenant Modular Monolith (TypeScript, Next.js 14 App Router, PostgreSQL, Prisma ORM, Tailwind CSS)
- **Primary Business Vertical:** Healthcare, Polyclinics, Doctors, and Telemedicine
- **Future Verticals Supported by Shared Core:** Legal, Financial Advisory, Tutoring, Home Services, Asset/Equipment Booking
- **Status:** Directive `#001` Complete — Project Initialization, Comprehensive Requirements Engineering, Research & Portability Baseline
- **Protocol:** ACL v2.0 (Deterministic Director AI — HVA Communication Loop)

---

## 1. Executive Summary & Product Vision

ORYN CONSULT is engineered as an institutional-grade, multi-tenant SaaS platform delivering end-to-end appointment scheduling, real-time calendar availability, frictionless payments, and WebRTC video consultations. 

The system implements a universal, domain-agnostic booking and resource scheduling engine at its foundation. Domain-specific entities (such as patients, doctors, medical charts, prescriptions, and clinical follow-ups) are layered as modular vertical extensions rather than hardcoded monoliths.

### Commercial Pillars
1. **First-Party Operating Platform:** Turnkey telehealth and consultation business operations.
2. **Multi-Tenant SaaS:** Tiered subscription offering for individual practitioners, clinics, and multi-location medical groups.
3. **White-Label Deployment:** Tenant-isolated branding, custom domains, independent styling, and dedicated transactional email/SMS routing.
4. **Transaction Revenue:** Marketplace booking fees and integrated payment processing splits.

---

## 2. Core Architectural Pillars

- **Modular Monolith First:** Domain boundaries are cleanly decoupled into typed service layers (`booking`, `calendar`, `video`, `payment`, `notification`, `clinical`) within a single portable repository, avoiding premature microservice distributed complexity.
- **Provider-Neutral Integration Layer:** Abstract interfaces (`IVideoProvider`, `IPaymentGateway`, `IMessagingProvider`, `IStorageProvider`) allow switching between LiveKit/Daily, Stripe/Razorpay, Resend/Meta WhatsApp, and S3/R2 with zero business logic alterations.
- **Multi-Tenant Row-Level Security:** Shared database architecture with strict tenant scoping (`tenantId`), row-level security policies, and isolated object storage namespaces.
- **Resilient Timezone Engine:** All schedule availability and timestamps stored in UTC and computed dynamically across client and provider IANA timezones.

---

## 3. Directory Layout & SDLC Governance

```
C:\Users\ThinkPad\Documents\mallik\online-consultation\
├── project-context/       # 15 continuity and architecture records
├── requirements/          # Master Excel workbook (26 sheets) & functional specs
├── documentation/         # API specifications, competitive research, ADRs
├── ui-ux/                 # Visual design system, high-fidelity reference screens
├── development/           # Application source code (modular monolith)
├── testing/               # E2E Playwright, integration, and unit test suites
├── project-standards/     # Coding standards, linting, and compliance rules
├── snapshots/             # Build artifacts, deployment backups, DB migrations
└── scratch/               # ACL runner scripts, DOM bridge, daemon listeners
```
