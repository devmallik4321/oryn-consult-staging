# CONTROLLED PILOT ONBOARDING GUIDE — ORYN CONSULT
**Release State:** Controlled Pilot Evaluation Programme  
**Target Date:** November 30, 2026  
**Confidentiality & Compliance:** Strictly Synthetic Dataset (No Real Patient / Client Records)

---

## 1. Programme Overview & Tenant Cohorts
This package establishes the structured pilot evaluation protocol for three demonstration verticals:

| Vertical | Organisation Entity | Slug | Onboarding State | Dataset Classification |
| :--- | :--- | :--- | :--- | :--- |
| **Healthcare** | Apex Healthcare & Polyclinic | `apex-clinic` | Provisioned & Verified | Synthetic Demo Cohort |
| **Legal** | Al-Mansoor Corporate Law Chambers | `legal-chambers-1796007902` | Provisioned & Verified | Synthetic Demo Cohort |
| **Education** | Apex Coding & STEM Academy | `stem-academy-1796007902` | Provisioned & Verified | Secondary Validation |

> [!IMPORTANT]
> All evaluation environments operate on isolated synthetic datasets. These entities are invited demonstration cohorts and must not be described as contracted commercial enterprise clients until legal master services agreements (MSAs) are signed.

---

## 2. Test Account Profiles & Roles
For each evaluation tenant, separate customer and provider roles are provisioned:

### A. Apex Healthcare & Polyclinic
- **Tenant Administrator:** `admin@apexclinic.demo` (Role: `TENANT_ADMIN`)
- **Doctor / Provider:** Dr. Sarah Jenkins (`sarah.jenkins@apexclinic.demo`, Cardiology Specialist)
- **Customer / Patient:** `test.patient@orynconsult.demo` (Role: `CUSTOMER`)
- **Core Services:** Cardiovascular Teleconsultation (350 AED, 30m), Urgent Chest Triage (200 AED, 15m)

### B. Al-Mansoor Corporate Law Chambers
- **Tenant Administrator:** `admin@mansoorlaw.demo` (Role: `TENANT_ADMIN`)
- **Legal Counsel:** Tariq Al-Mansoor (`counsel_1796007902@mansoorlaw.demo`, Corporate Law Specialist)
- **Corporate Client:** `client.corporate@orynconsult.demo` (Role: `CUSTOMER`)
- **Core Services:** Corporate Retainer Consultation (600 AED, 45m), Commercial Contract Review (450 AED, 30m)

### C. Apex Coding & STEM Academy
- **Tenant Administrator:** `dean@stemacademy.demo` (Role: `TENANT_ADMIN`)
- **Lead Tutor:** Dr. Alex Rivera (`dean_1796007902@stemacademy.demo`, Computer Science Instructor)
- **Student / Guardian:** `student.guardian@orynconsult.demo` (Role: `CUSTOMER`)
- **Core Services:** 1-on-1 Python & Algorithms Mentorship (250 AED, 45m)

---

## 3. Step-by-Step Onboarding Workflow
1. **Accessing Tenant Dashboard:**
   - Navigate to `http://localhost:3000/[slug]` or `http://localhost:3000/doctors`
2. **Provider Availability Inspection:**
   - Verify active working hours in provider dashboard (`/provider/dashboard`).
3. **Public Booking Reservation:**
   - Select service -> Choose date/time -> Slot hold locked for 10 minutes (`/api/slots/hold`).
4. **Checkout (Simulated Test Mode):**
   - Provide intake notes -> Submit checkout -> Idempotency token verified -> Booking confirmed.
5. **Post-Session Documentation:**
   - Provider finalizes encounter notes / clinical SOAP notes (`/api/consultation/clinical`).
   - Customer accesses authorized printable summary record (`/api/records/report`).

---

## 4. Feedback Mechanism & Issue Escalation
- **Feedback Submission:** Pilot participants submit issues directly via the in-app support widget or email `pilot-feedback@orynconsult.com`.
- **Severity Classification:**
  - **Severity 1 (Blocker):** Slot hold failure, double-booking corruption, or ledger mismatch (immediate hotfix).
  - **Severity 2 (High):** Navigation confusion, mobile rendering defect, or email notice delay (<4h SLA).
  - **Severity 3 (Minor):** Copy clarity, UI spacing, or feature suggestion.
