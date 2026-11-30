# TENANT FLEET REGISTER — ORYN CONSULT
**Current Inventory Date:** November 30, 2026  
**Registry State:** Standalone PostgreSQL Production Database (`oryn_consult`)  
**Fleet Size:** 10 Active Tenants

---

## 1. Fleet Inventory Table

| ID | Name | Slug | Vertical | Account Type | Status | Assigned Plan | Admins | Providers | Services | Branding |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ten_apex_01` | Apex Healthcare & Polyclinic | `apex-clinic` | `HEALTHCARE` | Synthetic Pilot | `ACTIVE` | Enterprise (Core) | Provisioned | 2 | 3 | Standard |
| `ten_oasis_02` | Oasis Telehealth & Family Medical | `oasis-wellness` | `HEALTHCARE` | Synthetic Test | `ACTIVE` | Professional | Provisioned | 1 | 1 | Standard |
| `87616fff...` | Al-Mansoor Corporate Law Chambers | `legal-chambers-1796007902` | `LEGAL` | Synthetic Pilot | `ACTIVE` | Professional | `counsel_...` | 1 | 2 | Custom |
| `3dea9fab...` | Apex Coding & STEM Academy | `stem-academy-1796007902` | `EDUCATION` | Synthetic Pilot | `ACTIVE` | Starter | `dean_...` | 1 | 2 | Custom |
| `7ba3e71b...` | Al-Mansoor Corporate Law Chambers | `legal-chambers-1796007916` | `LEGAL` | Synthetic Test | `ACTIVE` | Professional | `counsel_...` | 1 | 2 | Custom |
| `0a302f14...` | Apex Coding & STEM Academy | `stem-academy-1796007916` | `EDUCATION` | Synthetic Test | `ACTIVE` | Starter | `dean_...` | 1 | 2 | Custom |
| `51c9f2b9...` | Test Legal Practice | `test-l-99` | `LEGAL` | Synthetic Test | `ACTIVE` | Starter | `tl@demo.com` | 1 | 2 | Custom |
| `e82efcb9...` | Al-Mansoor Corporate Law Chambers | `legal-chambers-1796007951` | `LEGAL` | Synthetic Test | `ACTIVE` | Professional | `counsel_...` | 1 | 2 | Custom |
| `77ce89cb...` | Apex Coding & STEM Academy | `stem-academy-1796007951` | `EDUCATION` | Synthetic Pilot | `ACTIVE` | Starter | `dean_...` | 1 | 2 | Custom |
| `47d7d51b...` | Dr. Sarah Solo Clinic | `starter-clinic-1796008453` | `HEALTHCARE` | Synthetic Pilot | `ACTIVE` | Business Plan | `sarah_...` | 1 | 2 | Custom |

---

## 2. Cross-Tenant Isolation Enforcement
1. **Database-Level Isolation:** Every core transactional model (`Booking`, `ServiceOffering`, `ProviderProfile`, `ConsultationSession`, `LedgerTransaction`, `Prescription`) enforces strict foreign keys to `tenantId`.
2. **Access Control Verification:** API routes reject cross-tenant querying; requesting records or bookings belonging to Tenant A using credentials or session context from Tenant B yields HTTP 403 / 404.
3. **Data Protection Note:** No live or real patient/client data is stored. All records are synthetically generated for verification until formal onboarding agreements are executed.
