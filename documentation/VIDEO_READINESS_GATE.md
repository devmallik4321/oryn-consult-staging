# VIDEO READINESS GATEWAY & REGULATORY COMPLIANCE — ORYN CONSULT
**Current Video Status:** **DISABLED FOR COMMERCIAL PILOT (GATED)**  
**Gate Authority:** Directive #011, Section 6 & Section 10

---

## 1. Gating Rationale & Carrier Constraints
1. **UAE TDRA Regulatory Context:**
   - Under TDRA VoIP Regulatory Framework (Article 4), enterprise peer-to-peer media streams require explicit clarification regarding encrypted DTLS-SRTP traffic over public cellular networks (Etisalat / du).
2. **Carrier CGNAT & Symmetric NAT Traversal:**
   - Standard WebRTC P2P direct connections fail across mobile data networks without an authenticated TURN server running TLS over port 443 (which masks WebRTC traffic as HTTPS/TLS).
3. **Operational Protection:**
   - Video consultation is intentionally feature-flagged off for healthcare pilot tenants until dedicated Coturn TURN/TLS relays are provisioned in sovereign GCC infrastructure.

---

## 2. Feature Flag Configuration
In `development/.env`:
```env
NEXT_PUBLIC_ENABLE_VIDEO_CONSULTATION=false
VIDEO_PROVIDER=native_webrtc
COTURN_TURN_URL=
COTURN_TURN_SECRET=
```
- When `NEXT_PUBLIC_ENABLE_VIDEO_CONSULTATION=false`, the booking and consultation console routes appointments smoothly into audio/chat/in-person consultation modes without invoking the WebRTC peer signaling gateway.

---

## 3. Road to Video Un-Gating (Track B)
1. Submit the 5 TDRA / Carrier clarification questions prepared in `documentation/PILOT_ONBOARDING_KIT.md`.
2. Provision dedicated Coturn TURN/TLS instance on port 443 (estimated $15/month).
3. Conduct 2-party end-to-end cellular traversal stress tests.
4. Execute Human Gate approval to toggle `NEXT_PUBLIC_ENABLE_VIDEO_CONSULTATION=true`.
