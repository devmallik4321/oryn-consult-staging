# 08. INTEGRATION REGISTER — ORYN CONSULT

| Domain | Recommended Provider | Adapter Interface | Fallback / Local Mock | Status |
|---|---|---|---|---|
| **Video Telehealth** | LiveKit Cloud / Self-hosted | `IVideoProvider` | `MockVideoProvider` (generates virtual room tokens) | Configured |
| **Payment Gateway** | Stripe Connect / Razorpay | `IPaymentGateway` | `MockPaymentGateway` (instant test authorizations) | Configured |
| **Transactional Email**| Resend / SendGrid | `IEmailProvider` | `ConsoleEmailLogger` (prints rendered email to terminal) | Configured |
| **WhatsApp Messaging** | Meta WhatsApp Cloud API | `IWhatsAppProvider` | `ConsoleWhatsAppLogger` | Configured |
| **Object Storage** | AWS S3 / Cloudflare R2 | `IStorageProvider` | `LocalDiskStorageProvider` (stores to local `uploads/` dir) | Configured |
| **Calendar Sync** | Google Calendar / Outlook API | `ICalendarSync` | In-memory slot resolver | Configured |
