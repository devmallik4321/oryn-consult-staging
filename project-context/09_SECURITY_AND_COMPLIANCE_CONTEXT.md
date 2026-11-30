# 09. SECURITY AND COMPLIANCE CONTEXT — ORYN CONSULT

## 1. Regulatory Context
The system is architected to satisfy major international medical privacy and consumer protection standards:
- **HIPAA (Health Insurance Portability and Accountability Act - US)**: Privacy rule, Security rule, Business Associate Agreement (BAA) readiness.
- **GDPR (General Data Protection Regulation - EU)**: Right to erasure, data minimization, consent management.
- **UAE Federal Law No. 2 of 2019 (Use of ICT in Health Fields)**: Health data residency and authorization standards.

## 2. Technical Safeguards
1. **Zero Unauthenticated Access to PHI**: Protected Health Information (clinical notes, lab reports, patient history) strictly gated behind authenticated role checks.
2. **Short-Lived Presigned URLs**: Medical documents stored in private S3 buckets and accessed only via presigned URLs with 15-minute expirations.
3. **Immutable Audit Logging**: Every view, download, update, or deletion of clinical records generates an uneditable entry in `AuditLog`.
4. **End-to-End Media Encryption**: WebRTC video channels use DTLS 1.2 and SRTP protocols.
