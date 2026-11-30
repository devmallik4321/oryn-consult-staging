# Operational Runbook: ORYN CONSULT Cloud Deployment

## 1. Overview
ORYN CONSULT is architected as a modular monolith Next.js 14 App Router application backed by PostgreSQL. It is fully containerized and cloud-agnostic.

## 2. Deployment Targets

### Option A: AWS ECS (Fargate) + AWS Aurora PostgreSQL
1. **Container Build & Registry:**
   ```bash
   docker build -t oryn-consult:latest ./development
   aws ecr get-login-password --region eu-west-1 | docker login --username AWS --password-stdin <ECR_URL>
   docker tag oryn-consult:latest <ECR_URL>/oryn-consult:latest
   docker push <ECR_URL>/oryn-consult:latest
   ```
2. **Task Definition Environment Variables:**
   - `DATABASE_URL`: `postgresql://app_user:<SECRET>@aurora-cluster.endpoint:5432/oryn_consult?schema=public`
   - `NODE_ENV`: `production`
   - `PORT`: `3000`
   - `LIVEKIT_URL`: (Optional) `wss://oryn-livekit.cloud`
   - `LIVEKIT_API_KEY`: (Optional) `<API_KEY>`
   - `LIVEKIT_API_SECRET`: (Optional) `<API_SECRET>`
3. **Database Migration:**
   Run one-off task with command: `npx prisma db push` or `npx prisma migrate deploy`.

### Option B: DigitalOcean App Platform + Managed PostgreSQL
1. Connect Git repository.
2. Add Managed Database service (`PostgreSQL 15`).
3. Set Web Service build command: `npm run build` and run command: `npm start`.
4. Attach environment variable `DATABASE_URL: ${db.DATABASE_URL}`.

### Option C: Vercel + Supabase
1. Create Supabase project; copy pooled transaction connection string to `DATABASE_URL`.
2. Push repository to GitHub and link to Vercel.
3. Configure Root Directory to `development`.
4. Deploy!

## 3. Operational Health Checks
- **HTTP Health Probe:** `GET /api/health` or `GET /` (Expect HTTP 200).
- **Super Admin Monitoring:** `GET /platform-admin` (Tracks fleet active state and database transaction reconciliation).
