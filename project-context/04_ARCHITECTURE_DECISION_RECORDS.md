# 04. ARCHITECTURE DECISION RECORDS (ADR) — ORYN CONSULT

## ADR-001: Modular Monolith vs Microservices
- **Status:** APPROVED
- **Context:** System requires rapid end-to-end development, high testability, and portability across machines.
- **Decision:** Adopt a modular monolith inside Next.js 14 / Node.js with clear domain directory boundaries (`lib/domains/*`).
- **Consequences:** Avoids distributed tracing and network serialization overhead in initial releases while preserving clean boundaries for extraction later.

## ADR-002: Prisma ORM with PostgreSQL
- **Status:** APPROVED
- **Context:** Strong typing, schema migrations, and relational integrity are non-negotiable for medical bookings and billing.
- **Decision:** Use Prisma ORM backed by PostgreSQL with connection pooling.
- **Consequences:** Immediate TypeScript type safety from DB to frontend components; seamless migration lifecycle.

## ADR-003: LiveKit WebRTC SFU for Video Consultations
- **Status:** APPROVED
- **Context:** High-quality, adaptive bitrate video with screen-sharing and audio recording is central to telemedicine.
- **Decision:** Standardize on LiveKit open-source WebRTC protocol behind an `IVideoProvider` adapter interface.
- **Consequences:** Zero vendor lock-in; allows seamless switching between LiveKit Cloud and self-hosted instances.

## ADR-004: Universal Booking Engine with Vertical Schema Extensions
- **Status:** APPROVED
- **Context:** Platform must serve doctors first, but scale to legal, financial, and tutoring domains without rewrite.
- **Decision:** Universal tables (`Tenant`, `User`, `ProviderProfile`, `ServiceOffering`, `Booking`, `Payment`) augmented by typed JSONB and extension tables for clinical records (`ClinicalEncounter`, `Prescription`).
- **Consequences:** Core scheduling logic is 100% reusable across any business vertical.
