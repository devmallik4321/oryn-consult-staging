# 07. DATA MODEL OVERVIEW — ORYN CONSULT

## Core Entity Relationship Diagram (Conceptual)

```
┌──────────────┐       1:N       ┌──────────────┐
│    Tenant    ├────────────────►│     User     │ (Roles: SUPER_ADMIN, TENANT_ADMIN,
└──────┬───────┘                 └──────┬───────┘  PROVIDER, CUSTOMER)
       │                                │
       │ 1:N                            │ 1:1
       ▼                                ▼
┌──────────────┐       1:N       ┌──────────────┐
│ServiceOffering│◄────────────────┤ProviderProfile│ (Bio, specialty, credentials)
└──────┬───────┘                 └──────┬───────┘
       │                                │
       │ 1:N                            │ 1:N
       ▼                                ▼
┌───────────────────────────────────────────────┐
│                    Booking                    │ (Status: PENDING, CONFIRMED,
│  (Customer, Provider, Service, ScheduledTime) │  IN_PROGRESS, COMPLETED, CANCELLED)
└──────┬──────────────────────┬─────────────────┘
       │ 1:1                  │ 1:1
       ▼                      ▼
┌──────────────┐       ┌──────────────┐
│   Payment    │       │ConsultSession│ (LiveKit Room Name, Call Duration,
└──────────────┘       └──────┬───────┘  Recording URL)
                              │ 1:1
                              ▼
                       ┌──────────────┐
                       │ClinicalNote  │ (SOAP Notes, ICD-10 Diagnosis,
                       │ &Prescription│  Digital Signature, PDF URL)
                       └──────────────┘
```

## Universal vs Domain-Specific Table Partitioning
- **Universal Core:** `Tenant`, `User`, `ProviderProfile`, `AvailabilityRule`, `ServiceOffering`, `Booking`, `Payment`, `AuditLog`.
- **Healthcare Extension:** `PatientHealthProfile`, `ClinicalEncounter`, `PrescriptionItem`, `MedicalDocumentAttachment`.
