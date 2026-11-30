# ORYN CONSULT Commercial Pilot Onboarding Kit & Tenant Playbook

## 1. Executive Summary & Strategy
ORYN CONSULT has transitioned into a **Controlled Commercial Pilot** phase. The platform is architected to support two parallel operational tracks:
1. **Track A (Immediate Deployment — 100% Active):** Full commercial multi-tenant SaaS appointment booking, availability calculation, 10-minute optimistic slot holds, customer intake, idempotent card payment simulation, financial ledger commission accounting, and post-consultation documentation.
2. **Track B (Live Video Gate):** 1:1 sessions operating on WebRTC Native peer-to-peer with Coturn TURN/TLS 443 gateway deployment for mobile network CGNAT traversal.

---

## 2. Commercial Pilot Tenant Cohort
The pilot cohort represents real-world service businesses operating on the single shared core:

### Pilot Tenant 1: Apex Health & Longevity Clinic (Healthcare Vertical)
- **Slug:** `apex-clinic`
- **Domain:** `https://apex.orynconsult.com` (or `http://localhost:3000/doctors?tenant=apex-clinic`)
- **Primary Color:** `#1E3A8A` (Trust Navy)
- **Active Physicians:** Dr. Elena Rostova (Cardiology, AED 350), Dr. Marcus Vance (General Medicine, AED 250)
- **Features Activated:** Dynamic 30-min slot calculation, patient intake notes, provider SOAP editor, digital prescription sign-off, printable consultation reports, and pharmacy demonstration dispatch.

### Pilot Tenant 2: Al-Mansoor Corporate Law Chambers (Legal Vertical)
- **Slug:** `legal-chambers`
- **Domain:** `consult.mansoorlaw.ae` (or `http://localhost:3000/doctors?tenant=legal-chambers`)
- **Primary Color:** `#0F172A` (Slate Navy)
- **Lead Counsel:** Advocate Tariq Al-Mansoor (Corporate Structuring & M&A, AED 750)
- **Features Activated:** Retainer advisory appointments, contract brief intake, document vault uploads, and net earnings ledger tracking.

### Pilot Tenant 3: Apex Coding & STEM Academy (Education/Training Vertical)
- **Slug:** `stem-academy`
- **Domain:** `learn.stemacademy.ae`
- **Primary Color:** `#7C3AED` (Royal Purple)
- **Lead Instructor:** Prof. David Miller (Python & Algorithmic Design, AED 250)
- **Features Activated:** 1-on-1 tutoring sessions, lesson progress notes, homework attachment sharing, and automated tutor earnings balance.

---

## 3. UAE TDRA & Regulatory Clarification Guidelines

### 3.1 Regulatory Baseline & Exemption Status
- **Governing Law:** UAE Federal Decree-Law No. 3 of 2003 regarding the Regulation of the Telecommunications Sector, and subsequent amendments by TDRA.
- **Enterprise Consultation vs Consumer VoIP:** TDRA regulates consumer Voice over Internet Protocol (VoIP) calling (e.g., Skype consumer, WhatsApp voice). Custom enterprise software providing encrypted B2C video consultation within a medical, legal, or educational application is permitted provided it operates through secure, authenticated sessions over standard TLS.
- **Mandatory Carrier Traversal (Etisalat & du):** Both Etisalat by e& and du operate carrier-grade NAT (CGNAT) on 4G/5G mobile data. A Coturn server listening on port 443 with valid TLS certificates must be deployed to ensure zero dropped connections across mobile networks.

### 3.2 Formal Questions for TDRA / Carrier Clarification
1. *Does an authenticated multi-tenant enterprise consultation SaaS platform require an individual IoT / Telemedicine Class License from TDRA when voice/video is an embedded feature of the appointment workflow?*
2. *Are there specific IP/port whitelisting procedures recommended for Coturn TURN relays operating on port 443 to prevent false-positive traffic throttling by Etisalat or du deep packet inspection (DPI)?*
3. *What are the specific data residency mandates regarding ephemeral audio/video media signaling vs persistent EHR database storage within the UAE?*

---

## 4. Operational Pilot Checklist
- [x] Multi-Tenant PostgreSQL database active on port 5432.
- [x] Next.js 14 App Router production build active on port 3000.
- [x] Super Admin Fleet console active at `/platform-admin`.
- [x] Commercial SaaS Plans seeded (`STARTER`, `PROFESSIONAL`, `BUSINESS`, `ENTERPRISE`).
- [x] Server-enforced entitlement checks operational.
- [x] 100% automated test verification across Directives #001 through #010.
