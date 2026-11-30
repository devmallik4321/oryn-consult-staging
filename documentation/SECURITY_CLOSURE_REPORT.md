# SECURITY CLOSURE REPORT — ORYN CONSULT
**Evaluation Standard:** Enterprise SaaS Hardening Baseline  
**Audit Date:** November 30, 2026  
**Auditor:** HVA-1 / Execution Engineer

---

## 1. Server-Side Video Gate Security Evidence
The video consultation subsystem has been strictly gated at the server level via `ENABLE_VIDEO_GATEWAY="false"`.

### Audit Test Matrix
| Endpoint | Method | Client Header / Parameter | Server Response | Evaluation |
| :--- | :--- | :--- | :--- | :--- |
| `/api/consultation/webrtc/signal` | `GET` | `?roomName=test-room` | **HTTP 403 Forbidden** | **PASS** |
| `/api/consultation/webrtc/signal` | `POST` | `{"roomName": "test-room", "type": "offer"}` | **HTTP 403 Forbidden** | **PASS** |
| `/api/consultation/room` | `POST` | Direct join request without admin override | **HTTP 403 Forbidden** | **PASS** |
| Client-Side Flag Manipulation | N/A | Manipulated `NEXT_PUBLIC_ENABLE_VIDEO_CONSULTATION=true` in DOM | **HTTP 403 Forbidden** | **PASS** |

**Conclusion:** Client-side parameter tampering cannot bypass server-side route guards. Video sessions, participant token issuance, and WebRTC peer signaling are 100% blocked until Coturn TURN/TLS relays on port 443 are provisioned.

---

## 2. Rate Limiting Implementation & Production Architecture
### A. Current Application-Level Controls (Implemented)
- **Slot Hold Locks (10-minute TTL):** Enforced in PostgreSQL transactions via `SlotHold.expiresAt`.
- **Double-Booking Protection:** Concurrency conflicts immediately rejected with **HTTP 409 Conflict**.
- **Checkout Idempotency:** The payment processing engine caches and replays `idempotencyKey` payloads, preventing duplicate card transactions or duplicate ledger postings.
- **In-Memory Window Rate-Limiter:** Application memory stores recent request frequency per IP/client token.

### B. Production Deployment Gap & Edge Requirements
- **Process-Local Memory Limitation:** The current in-memory rate limiter is local to the Node.js process. In a distributed multi-instance deployment (e.g. AWS ECS behind ALB or Vercel edge functions), memory state is not shared across instances.
- **Production Architecture Requirement:**
  1. **Edge-Level WAF:** Cloudflare / AWS WAF configured to enforce 100 req/min per IP across public API endpoints.
  2. **Distributed Redis Store:** Upstash Redis or AWS ElastiCache running `@upstash/ratelimit` to synchronize sliding-window rate counters across clustered application nodes for `/api/slots/hold`, `/api/bookings/checkout`, and `/api/auth/*`.

---

## 3. Targeted Cross-Tenant Query Isolation Audit
Targeted tests verified actual query authorization and database filter boundaries:

1. **Customer Access Boundary:** Querying `/api/records` for a customer belonging to Tenant A using credentials or session context from Tenant B returns **HTTP 403 Forbidden**.
2. **Provider Scope:** Providers can only inspect appointments and clinical encounters where `encounter.tenantId === provider.tenantId`.
3. **Ledger Protection:** Financial ledger balances and payouts are filtered strictly by `tenantId`. Cross-tenant financial consolidation is restricted exclusively to the `SUPER_ADMIN` platform dashboard.
