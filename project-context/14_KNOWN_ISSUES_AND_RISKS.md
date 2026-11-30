# 14. KNOWN ISSUES AND RISKS — ORYN CONSULT

| ID | Issue / Risk Description | Severity | Likelihood | Mitigation Strategy | Status |
|---|---|---|---|---|---|
| **RSK-01** | WebRTC strict corporate NAT / firewall blocking peer connections | High | Med | Deploy fallback TURN server (Coturn / LiveKit Cloud) on TCP 443 | Monitored |
| **RSK-02** | Timezone desynchronization across patient and doctor calendars | High | Low | Force UTC persistence in DB; compute client time dynamically using IANA tz names | Addressed in Design |
| **RSK-03** | Race conditions during concurrent slot booking checkout | High | Med | Distributed 10-minute pessimistic hold lock on slot state in DB | Addressed in Design |
| **RSK-04** | Health authority approval for telemedicine prescription formatting | Med | Med | Configurable digital signature and regulatory license footer templates | Planned Phase 6 |
