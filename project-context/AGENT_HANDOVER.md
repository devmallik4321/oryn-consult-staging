# Agent Handover Guide — `01-unified-healthcare-marketplace`

Follow these instructions when starting a fresh HVA session or moving development to a new computer.

## 1. Workstation Prerequisites
1. **Node.js 20+** and **npm**
2. **Python 3.11+** with packages: `playwright` (`playwright install chromium`), `openpyxl`, `websockets`
3. **Chrome** launched with isolated CDP profile on port `10000` (if running ACL with Director AI; operator logs in manually).

## 2. Mandatory Reading Order & Checkpoint Maintenance
1. Latest ChatGPT Continuity Checkpoint (authoritative recovery index):
   - `../../project-context/chatgpt-checkpoints/README.md`
   - `../../project-context/chatgpt-checkpoints/latest/DIRECTOR_AI_CURRENT_STATE.md`
   - `../../project-context/chatgpt-checkpoints/latest/ACTIVE_DECISIONS.md`
   - `../../project-context/chatgpt-checkpoints/latest/NEXT_ACTIONS.md`
   - (Use `NEW_CHATGPT_SESSION_PROMPT.md` if reconstructing a brand-new Director AI chat.)
2. Parent Ecosystem & Standards:
   - `../../README.md`
   - `../../project-context/HEALTHHUB_CONTEXT.md`
   - `../../project-context/ARCHITECTURE_OVERVIEW.md`
   - `../../project-context/CHATGPT_DIRECTOR_AI_PROTOCOL.md`
   - `../../parent-standards/DEVELOPMENT_STANDARDS.md`
   - `../../parent-standards/AGENT_EXECUTION_PROTOCOL.md`
3. Portal 01 Context:
   - `./PROJECT_CONTEXT.md` (product scope, personas, workflows, commercial boundaries)
   - `./DECISIONS.md` (settled architectural choices + open Director AI / Human gates)
   - `./PROGRESS.md` (completed milestones, open tasks, exact next directive state)
4. Authoritative Deliverables (once created in subsequent directives):
   - `../requirements/` (numbered `REQ-*` Excel register)
   - `../ui-ux/` (approved marketplace visual references)
   - `../development/` (Next.js app, `prisma/schema.prisma`, `.env.example`)
   - `../testing/` (Playwright & API verification suite)

> **Checkpoint Duty:** Increment `executionCount` in `../../project-context/chatgpt-checkpoints/README.md` after every completed directive and update `latest/` + dated `archive/` every 20 executions, at milestones, and when major decisions settle.

## 3. Environment Variables Template (Do Not Store Real Secrets in Repo)
When initializing `development/.env` on a machine, supply local or secret-managed values matching:
```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="<strong-random-32+-char-secret>"
AUTH_COOKIE_NAME="hh_session"
# Leave unset for localhost/standalone domain; set ".healthhub.ae" for shared subdomain SSO:
# AUTH_COOKIE_DOMAIN=""
```

## 4. Reference Baseline (Read-Only)
- HealthNexus (`..\..\..\clinic-setup-buy-sell-marketplace`) contains reference implementations for `jose` JWT session handling (`src/lib/auth.ts`), `sanitizeListingForViewer()` + `canDownloadDocument()` (`src/lib/rbac.ts`), `recordAuditLog()` (`src/lib/audit.ts`), two-step NDA/DataRoom workflows (`src/app/api/enquiries/[id]/route.ts`, `src/app/api/documents/[id]/download/route.ts`), and `MedInfra_Business_Opportunities.xlsx`.
- **Rule:** Read selectively and promote clean abstractions into `healthhub/shared-code/`; never overwrite files in `clinic-setup-buy-sell-marketplace`.
