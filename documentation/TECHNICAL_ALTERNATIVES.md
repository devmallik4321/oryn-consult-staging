# TECHNICAL ALTERNATIVES EVALUATION — ORYN CONSULT

## 1. Application Architecture

| Dimension | Option 1: Modular Monolith (Selected) | Option 2: Microservices | Option 3: Pure Serverless |
|---|---|---|---|
| **Development Velocity** | Very High | Low (Distributed setup) | Moderate |
| **Operational Overhead** | Low (Single deployment target) | High (K8s, API Gateways) | Moderate (Cold starts) |
| **Code Portability** | 100% (Runs on any Node.js host) | Complex container mesh | Cloud provider lock-in |
| **Domain Decoupling** | High (Strict module boundaries) | Highest | Moderate |
| **Recommendation** | **Adopt Option 1 (Modular Monolith)**. Migrate specific domains (e.g. video signaling) only under proven scale bottlenecks. |

## 2. Video Infrastructure

| Dimension | Option 1: LiveKit SFU (Selected) | Option 2: Daily.co | Option 3: Twilio Video (Deprecated) / Agora |
|---|---|---|---|
| **Self-Hosting Capability** | Yes (Open source Docker) | Cloud only | Cloud only |
| **HIPAA Compliance** | Supported on Cloud & Self-host | Supported | Supported |
| **Cost at Scale** | Lowest (compute only) | Usage tiers ($0.004/min) | High per-minute fees |
| **Recommendation** | **Adopt Option 1 (LiveKit)** behind `IVideoProvider`. |

## 3. Database & ORM

| Dimension | Option 1: Prisma + PostgreSQL (Selected) | Option 2: Drizzle ORM | Option 3: MongoDB |
|---|---|---|---|
| **Schema Migrations** | Robust, declarative, automated | Manual / semi-automated | Schema-less (unsuitable for billing) |
| **Type Safety** | End-to-end generated types | High (TypeScript-first) | Weak |
| **Ecosystem & Tools** | Prisma Studio, broad community | Fast growing | High |
| **Recommendation** | **Adopt Option 1 (Prisma + PostgreSQL)** for guaranteed relational integrity and developer velocity. |
