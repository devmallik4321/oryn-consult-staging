# 03. ARCHITECTURE OVERVIEW — ORYN CONSULT

## 1. High-Level System Architecture

```
[ Customer / Patient ]  [ Provider / Doctor ]  [ Tenant Admin ]  [ Super Admin ]
          │                     │                    │                 │
          └─────────────────────┴─────────┬──────────┴─────────────────┘
                                          │
                         [ Next.js 14 App Router ]
                   (Edge Middleware: Subdomain & Auth Routing)
                                          │
       ┌──────────────────────────────────┴──────────────────────────────────┐
       │                 Modular Domain Service Layer                        │
       │  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐ ┌──────────┐  │
       │  │ Booking Engine│ │Calendar Engine│ │Payment Engine │ │Video SFU │  │
       │  └───────────────┘ └───────────────┘ └───────────────┘ └──────────┘  │
       │  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐ ┌──────────┐  │
       │  │ Clinical Notes│ │ Document S3   │ │ Notification  │ │Tenant RLS│  │
       │  └───────────────┘ └───────────────┘ └───────────────┘ └──────────┘  │
       └──────────────────────────────────┬──────────────────────────────────┘
                                          │
                  ┌───────────────────────┼──────────────────────┐
                  ▼                       ▼                      ▼
         [ PostgreSQL DB ]         [ Redis Cache ]        [ LiveKit SFU ]
       (Prisma / Drizzle ORM)    (Slot Lock / Queues)   (WebRTC Video Engine)
```

## 2. Core Subsystems

### A. Calendar & Availability Engine
- Computes real-time availability slots combining provider recurrent weekly schedules, custom date overrides, and existing bookings.
- Applies pre-consultation (5m) and post-consultation (10m) safety buffers to prevent doctor burnout and schedule cascade.
- Implements distributed optimistic/pessimistic lock on selected slot for 10 minutes during checkout.

### B. Provider-Neutral Integration Abstractions
- `IVideoProvider`: Methods `createRoom()`, `generateAccessToken()`, `closeRoom()`, `getRecording()`.
- `IPaymentGateway`: Methods `createPaymentIntent()`, `capture()`, `refund()`, `handleWebhook()`.
- `IMessagingProvider`: Methods `sendEmail()`, `sendWhatsApp()`, `sendSMS()`.
- `IStorageProvider`: Methods `getUploadPresignedUrl()`, `getDownloadPresignedUrl()`, `deleteFile()`.

### C. Multi-Tenant Data Isolation
- Tenant identifiers (`tenantId`) stamped on all operational tables.
- PostgreSQL Row-Level Security (RLS) enforcement ensures strict mathematical isolation between clinics.
