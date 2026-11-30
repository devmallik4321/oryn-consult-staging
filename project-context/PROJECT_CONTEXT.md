# Project Context — Unified Healthcare Marketplace (`01-unified-healthcare-marketplace`)

- **Parent Ecosystem:** HealthHub (`C:\Users\ThinkPad\Documents\mallik\healthhub`)
- **Portal Root:** `C:\Users\ThinkPad\Documents\mallik\healthhub\01-unified-healthcare-marketplace`
- **Primary Geography:** United Arab Emirates (all seven emirates), designed for future GCC expansion.
- **Current Status:** Directive `#007` — Foundation, Architecture & Initial Product Definition (awaiting Director AI review before Phase 1 build).

---

## 1. Marketplace Vision & Positioning (Not a Classifieds Board)

The **Unified Healthcare Marketplace** is a curated, confidentiality-first institutional **Healthcare Business, Asset & Capital Exchange** rather than a generic classified listings site. Healthcare M&A, greenfield joint ventures, and clinical real estate require identity protection (masked clinic/seller names before NDA), regulatory context (jurisdiction/facility licence category verification: DHA/DHCC/DoH/SHA/MOHAP), investment-grade financials, and controlled due-diligence Data Rooms.

While sharing HealthHub's foundational engineering security and clean light-first ergonomics, **Portal 01 must establish its own distinct transaction-exchange visual identity** (deal discovery, investment filters, confidential deal rooms, moderation queues) and NOT look like a copy of the HealthNexus consultancy brochure.

## 2. Principal Marketplace Participants

| Participant | Core Goals on the Platform | Key Permissions & Safeguards |
|---|---|---|
| **1. Facility Sellers / Operators** | Exit clinics, polyclinics, hospitals, diagnostics, pharmacies, or sell equipment/franchises discreetly without staff/patient disruption | Create moderated confidential listings (`PENDING_MODERATION`), approve NDA requests, grant/revoke timed Data Room access |
| **2. Qualified Healthcare Buyers** | Acquire operational UAE licensed facilities, active patient rosters, or turn-key turnkey clinics | Search redacted teasers, save watchlist, submit qualification brief + signed NDA, download Data Room packs |
| **3. Institutional / Angel Investors** | Deploy equity/debt/JV capital into greenfield hospitals, specialty roll-ups, or expansion rounds | Maintain confidential `InvestorProfile` (ticket AED range, emirate & asset preferences), receive mandate-matched deal briefs, access gated syndication rooms |
| **4. Healthcare Real Estate / Landlords** | Lease or sell medical-zoned buildings, shell-and-core retail spaces, and turnkey clinical floors | Publish zoning/authority readiness metadata (`DHA/DoH/MOHAP` suitability, floorplate sq.ft, parking/MEP specs) |
| **5. Strategic Deal & Setup Partners** | Provide verified due-diligence, healthcare valuation, medical fit-out, legal, EMR/HIS, or licensing advisory on live transactions | Listed in curated Transaction Support Directory (deferred deep RFP execution kept lightweight in Phase 1) |
| **6. Platform Admins & Deal Advisors** | Moderate all public teasers for accuracy/confidentiality, vet high-value NDA requests, maintain regulatory/legal disclaimers & AuditLog | `SUPER_ADMIN` / `PLATFORM_ADMIN` moderation, buyer vetting, Data Room override/revocation, pricing tier configuration |

## 3. Core Business Opportunities & Asset Verticals (Proposed)

1. **Operating Healthcare Facilities For Sale:** Outpatient clinics, dental centres, specialty polyclinics, diagnostic/radiology centres, day-surgery centres, hospitals, pharmacies (`CLINIC_FOR_SALE`).
2. **Greenfield Joint Ventures & Growth Equity:** Co-investment into new UAE clinical builds, hub-and-spoke expansions, or operator equity partnerships (`INVESTMENT_OPPORTUNITY`, `JOINT_VENTURE`).
3. **Healthcare Real Estate & Clinical Spaces:** Purpose-built medical centres, hospital shells, and authority-compatible retail clinical leases (`MEDICAL_REAL_ESTATE`).
4. **Medical Equipment Suites & Healthcare Franchises:** High-value imaging/surgical equipment packages and licensed clinical brand expansions (`EQUIPMENT_AND_FRANCHISE`).

## 4. End-to-End Core Workflows

1. **Public Teaser Discovery:** Unauthenticated visitors & logged-in users search/filter approved (`PUBLISHED`) opportunities by vertical, emirate, specialty, authority (`DHA/DoH/MOHAP/DHCC`), and AED valuation/ticket band. Confidential fields (`confidentialSellerName`, `confidentialContact`, `confidentialDetails`) are redacted server-side before response serialization.
2. **Seller Submission & Moderation:** Verified Sellers/Advisors submit opportunities into `PENDING_MODERATION` with structured capacity, regulatory metadata, teaser summary, confidential pack, and images. Admin moderation must approve before public visibility.
3. **Investor Mandate & Saved Deal Workspace:** Buyers/Investors manage saved watchlist opportunities and structured investment theses (`capitalMinAED`–`capitalMaxAED`, emirates, preferred deal types).
4. **Two-Step Gated NDA & Time-Limited Data Room:**
   - Buyer/Investor submits qualification enquiry (`SUBMITTED`).
   - User executes electronic/uploaded NDA (`NDA_PENDING_REVIEW` — execution alone NEVER auto-unlocks confidential files).
   - Seller or Admin explicitly grants timed `DataRoomAccess` (`DATA_ROOM_GRANTED`, default expiry e.g. 14–30 days), logging every document download (`DOCUMENT_ACCESSED`) and supporting immediate one-click revocation (`REVOKED` -> `403` + `DOCUMENT_ACCESS_DENIED` audit log).
5. **Advisory Triage & Deal Desk Routing:** Structured CRM handoff for valuation, legal due diligence, or greenfield licensing referral (linking cleanly back to HealthNexus consultancy where appropriate without hard coupling).

## 5. Essential Phase 1 Modules (Proposed Scope)

1. Distinct Transaction-Exchange Homepage & Public Deal Catalog (`/`, `/deals`, `/deals/[slug]`)
2. Multi-Faceted Search, Authority/Emirate/Capital Filters & Saved Watchlist
3. Seller / Landlord Listing Console (`POST/PATCH` with moderation workflow + photo/document uploads)
4. Buyer & Investor Mandate Workspace (`/portfolio` / thesis matching + NDA execution tracker)
5. Gated Two-Step NDA & Timed Audit-Logged Data Room (`/api/documents/.../download`)
6. Moderation, Verification & Deal-Desk Admin Console (`/admin` + `AuditLog`)
7. Auth & Portable Identity Adapter (compatible with standalone mode OR `.healthhub.*` subdomain SSO)

## 6. Commercial Model & Regulatory Guardrails (Unvalidated Proposed Assumptions)

Informed by prior market-opportunity analysis (`clinic-setup-buy-sell-marketplace/MedInfra_Business_Opportunities.xlsx` — marked strictly **PROPOSED ASSUMPTIONS requiring human legal/commercial validation**):
- **Seller Listing & Data Room Tiers:** e.g., Standard Confidential Teaser pass / Institutional Data Room tier / Featured Specialty Placement.
- **Qualified Investor Membership Pass:** Annual vetted deal-flow & Data Room access pass.
- **Verified Strategic Partner Directory:** Annual verified valuation/legal/BioMed advisor listing.
- **Regulatory Boundary (`HUMAN_GATE` before live launch):** In Phase 1, the platform performs **listing, verification, confidentiality gating, and informational introductions only**. It does **NOT** collect escrow funds, hold client money, execute regulated securities offerings, or charge regulated financial brokerage success fees without prior UAE corporate counsel approval (DED / SCA / DFSA / ADGM / healthcare facility ownership rules).
