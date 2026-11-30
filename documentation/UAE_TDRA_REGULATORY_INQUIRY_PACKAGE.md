# UAE TDRA REGULATORY CLARIFICATION INQUIRY PACKAGE — ORYN CONSULT
**Status:** DRAFT FOR EXECUTIVE / OWNER REVIEW ONLY (DO NOT SUBMIT)  
**Target Authority:** Telecommunications and Digital Government Regulatory Authority (TDRA) — United Arab Emirates  
**Entity:** Innobiz Advantix LLC  
**Application:** ORYN CONSULT Teleconsultation SaaS Platform

---

## 1. Intended Service Model & Technical Architecture
ORYN CONSULT is a universal, multi-tenant scheduling, appointment booking, and consultation software platform. In its healthcare vertical extension, it facilitates authenticated digital consultations between licensed UAE clinics (e.g. DHA/DoH registered facilities) and registered patients.

### Technical Transport Architecture
1. **Interactive Real-Time Media:** Direct browser-to-browser WebRTC encrypted media streams utilizing Secure Real-Time Transport Protocol (SRTP) negotiated via Datagram Transport Layer Security (DTLS).
2. **NAT Relay Infrastructure (Coturn):** Dedicated Traversal Using Relays around NAT (TURN) relays operating over port 443 with Transport Layer Security (TLS) to facilitate symmetric carrier CGNAT traversal across mobile cellular networks (Etisalat / du).
3. **Signaling & Authorization Gateway:** Proprietary WebSocket / HTTPS JSON signaling server performing strict end-to-end user authentication before issuing ephemeral consultation session tokens.
4. **Managed Telephony Alternative:** Hybrid PSTN/VoIP dial-in integration via TDRA-licensed local telecommunications carriers.

---

## 2. Five Specific Clarification Questions

### Question 1: Classification of Encrypted WebRTC Peer Streams
Under the TDRA VoIP Regulatory Framework (Article 4) and Internet Telephony policies, does peer-to-peer WebRTC audio/video communication—conducted exclusively within an authenticated enterprise telemedicine consultation session between a licensed physician and a verified patient—require an individual VoIP service provider license, or is it classified as an exempt closed-user-group (CUG) enterprise SaaS application?

### Question 2: Approval Status for Dedicated Coturn TURN/TLS Relays
Does the deployment of a self-hosted Coturn TURN relay server operating over port 443 TLS (transporting encrypted SRTP media packets across Etisalat and du mobile data subnets) require prior TDRA cryptographic registration or telecommunications carrier interconnection clearance?

### Question 3: Data Residency for Ephemeral Signaling vs. Clinical Recordings
Under UAE Federal Decree Law No. 45/2021 regarding Personal Data Protection and Health Data Localization Standards, is ephemeral in-memory signaling metadata permitted to transit multi-region cloud edge relays, provided all persistent consultation health records, SOAP clinical documentation, and diagnostic documents remain strictly domiciled in UAE sovereign cloud infrastructure (e.g. AWS `me-central-1`)?

### Question 4: Interconnection Requirements for Hybrid Carrier Voice Dial-In
For patients without stable 4G/5G mobile data connectivity, what specific carrier authorization or SIP trunking compliance mandates apply when interconnecting local UAE DID telephone numbers into the consultation bridge for audio-only access?

### Question 5: Digital Health Authority (DHA / DoH) Telehealth Alignment
Does the TDRA require tripartite regulatory certification alongside the Dubai Health Authority (DHA) and Department of Health Abu Dhabi (DoH) telehealth operational guidelines before commercial multi-clinic SaaS onboarding can commence?

---

> [!CAUTION]
> **Regulatory Boundary:** This document is prepared for internal executive review only. It must not be submitted to the TDRA, DHA, DoH, Etisalat, or du without explicit corporate authorization from Innobiz Advantix leadership.
