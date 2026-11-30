# PILOT KNOWN LIMITATIONS — ORYN CONSULT
**Release Baseline:** Directive #011 Controlled Commercial Pilot

---

## 1. Known Architectural & Operational Boundaries
1. **Live Video Streaming Disabled:**
   - Real-time WebRTC media streams are deliberately disabled in healthcare pilot tenant configurations pending dedicated Coturn TURN/TLS 443 relay provisioning.
2. **Payment Mode Simulation:**
   - Stripe Live payments are gated behind human executive approval. Pilot bookings operate using verified idempotent test-mode transactions.
3. **Synthetic Tenant Dataset:**
   - Tenant fleet data (Apex Health, Al-Mansoor Law, Apex STEM) is synthetically generated for verification and must not be represented as contracted enterprise customers until legal agreements are finalized.
4. **Third-Party Telephony / SMS:**
   - WhatsApp and SMS notifications are logged and queued via provider adapter interfaces but require corporate Twilio / Infobip API key provisioning for real cellular dispatch.
5. **Reverse Proxy Edge Rate Limiting:**
   - API endpoints enforce concurrency and transaction-level idempotency; edge-level DDoS and IP-based rate limiting should be activated at Cloudflare / AWS WAF upon public domain mapping.
