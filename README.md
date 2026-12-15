# NyayaSetu — Legal, Tax & Corporate Intelligence Ecosystem (FRD + Working UI POC)

This repository combines:
1. **Functional Requirements & Architecture Documentation (MkDocs)** under `docs/` and `mkdocs.yml`.
2. **Next.js (App Router, TypeScript, Tailwind CSS) Working UI POC** backed by **standard PostgreSQL (`pg`)** with **Supabase-portable SQL migrations** under `supabase/migrations/`.

---

## 1. Web UI POC Setup (Local PostgreSQL → Supabase Portable)

### A. Install Dependencies
```powershell
npm install
```

### B. Configure Local PostgreSQL
1. Ensure PostgreSQL 16/18 is running and create a database (e.g., `legal_ui_poc`):
   ```sql
   CREATE DATABASE legal_ui_poc;
   ```
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL` and `AUTH_SESSION_SECRET`:
   ```powershell
   Copy-Item .env.example .env.local
   ```
3. Run the Supabase-portable schema & seed migrations (`0001_init_poc.sql`, `0002_seed_poc.sql`, `0003_seed_rate_schedules.sql`):
   ```powershell
   npm run db:migrate
   ```
4. Run the test suite (deterministic engines, bitemporal SCD2 schedules, PDF/DOCX/ZIP generators, auth/credits, and CI ethics guardrails):
   ```powershell
   npm test
   ```
5. Start the development server:
   ```powershell
   npm run dev
   ```
   Open `http://localhost:3000`.

### C. Migrating the POC to Supabase
1. Create a Supabase project (select **Mumbai `ap-south-1`** for India DPDP residency alignment).
2. Update `.env.local` with your Supabase connection pooler string and enable SSL:
   ```env
   DATABASE_URL=postgresql://postgres.<PROJECT_REF>:<DB_PASSWORD>@aws-0-ap-south-1.pooler.supabase.com:6543/postgres
   DATABASE_SSL=true
   ```
3. Run `npm run db:migrate` (or `supabase db push` via Supabase CLI) to apply `supabase/migrations/0001_init_poc.sql`, `0002_seed_poc.sql`, and `0003_seed_rate_schedules.sql`.
4. When adopting Supabase Auth JWTs directly in the browser/API, apply `supabase/supabase_rls_template.sql` to activate Row-Level Security (`auth.uid()`).

---

## 2. MkDocs Documentation Setup

- `mkdocs.yml` — Site configuration, theme, extensions, and navigation hierarchy
- `docs/vision-and-strategy/` — Executive summary, Dual Flywheel, personas, and RBAC matrix
- `docs/services/` — Three-layer service catalog
- `docs/customer-blueprints/` — Low-level UI & deterministic service blueprints for Law Firms, Individual Advocates, CAs, CSs, and Common Citizens
- `docs/functional-requirements/` — Detailed specifications `FR-01` through `FR-09`
- `docs/architecture/` — Canonical PostgreSQL + Bitemporal SCD Type 2 data model, Build-Time Intelligence & Intent-Gap Flywheel, ingestion pipeline, and REST API contract
- `docs/governance-and-business/` — India DPDP Act 2023 compliance, CI/CD ethics guardrails, SLAs, and monetization tiers
- `docs/roadmap/` — Phased implementation roadmap (`implementation-roadmap.md`) and living status & next-steps handoff plan (`current-status-and-next-steps.md`)

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
mkdocs serve
mkdocs build --strict
```
