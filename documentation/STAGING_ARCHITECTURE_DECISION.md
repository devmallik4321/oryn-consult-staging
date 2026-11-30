# STAGING DEPLOYMENT ARCHITECTURE DECISION — ORYN CONSULT
**Evaluation Scope:** First Controlled Staging & Pilot Deployment  
**Author:** HVA-1 / Execution Engineer  
**Status:** Architecture Recommendation (Awaiting Director AI Decision)

---

## 1. Architectural Comparison Matrix

| Evaluation Dimension | Option A: AWS ECS (Fargate) + RDS PostgreSQL | Option B: Vercel + Supabase (PostgreSQL) | Option C: DigitalOcean App Platform + Managed DB |
| :--- | :--- | :--- | :--- |
| **Initial Deployment Complexity** | **High** (VPC, IAM, ECR, Task Definitions, ALB) | **Very Low** (Git push, zero-config serverless) | **Low** (Simple YAML app spec, automated buildpacks) |
| **Estimated Monthly Cost (Pilot)** | **$85 – $140 / month** (ALB $25, Fargate $30, RDS $45) | **$25 – $50 / month** (Vercel Pro $20, Supabase Pro $25) | **$30 – $45 / month** (Basic App $12, Managed DB $15) |
| **Database Management & Backups** | Automated snapshots, point-in-time recovery | Daily automated backups, built-in connection pooler | Daily automated backups, 1-click restore |
| **Data Residency (UAE / GCC)** | **High** (AWS Middle East `me-central-1` UAE Region) | **Moderate** (Supabase Frankfurt / London / AWS regions) | **Low** (No native UAE data center; Frankfurt / Bangalore) |
| **Multi-Tenant SaaS Suitability** | Excellent (Dedicated VPC, strict IP boundaries) | Good (Row Level Security ready, fast edge routing) | Good (Straightforward container scaling) |
| **WebRTC & Coturn Integration** | Excellent (Co-locate Coturn on EC2 in same VPC) | Requires external VM for Coturn TURN server | Straightforward (Droplet in same VPC for Coturn) |
| **Vendor Dependency / Portability** | Pure Docker container (100% portable) | Partial lock-in to Next.js serverless runtimes | Pure Docker container (100% portable) |
| **Healthcare Compliance Alignment** | **Optimal** (UAE Federal Decree Law No. 45/2021) | Requires BAA / UAE data localization review | Requires custom compliance review |

---

## 2. Recommendation for ORYN's First Controlled Staging Deployment

### **RECOMMENDED: Option B (Vercel + Supabase) for Initial Controlled Staging**
- **Rationale:**
  1. **Speed to Pilot:** Zero infrastructure provisioning friction. Next.js 14 App Router runs natively with zero container build lag.
  2. **Cost Efficiency:** Lowest baseline operational expense ($25/mo vs $120+/mo on AWS) while operating in pilot evaluation mode.
  3. **Operational Workload:** Near zero maintenance overhead; built-in connection pooling handles PostgreSQL connection scaling effortlessly.

### **Production Migration Path: Option A (AWS UAE `me-central-1`)**
Once the pilot validates user adoption and Innobiz Advantix prepares for commercial enterprise onboarding with DHA/DoH healthcare licensing, the Dockerized modular monolith (`Dockerfile` already present in `development/Dockerfile`) should be transitioned smoothly to **AWS ECS + RDS PostgreSQL in UAE (`me-central-1`)** to fulfill sovereign GCC data residency requirements.
