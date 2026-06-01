# WEGO Logistics — DEMO Environment (`demowegoapp`)

Dedicated **demonstration** deployment of the WEGO Logistics ERP.  
This repository is **fully isolated** from production (`deliveryapp1`).

> **Never connect this app to the production Supabase project.**

---

## What is DEMO mode?

When `DEMO_MODE=true`:

- A visible **DEMO ENVIRONMENT** badge appears in the admin UI and login screen
- The app connects **only** to your demo Supabase Postgres database
- Demo users are pre-seeded (`admin@demo.com`, `employee@demo.com`)
- **Allowed:** create customers, orders, payments; view reports; export PDF/Excel
- **Blocked:** permanent deletes, real email/WhatsApp, changing demo user passwords
- **Reset Demo Database** restores original seed data (`/admin/system/reset-demo`)

---

## Demo login

| Role     | Email              | Default password      |
|----------|--------------------|-----------------------|
| Admin    | `admin@demo.com`   | `DemoAdmin2026!`      |
| Employee | `employee@demo.com`| `DemoEmployee2026!` |

Override via env: `DEMO_ADMIN_PASSWORD`, `DEMO_EMPLOYEE_PASSWORD`.

---

## Supabase setup (demo project only)

1. Create a **new** Supabase project (e.g. `wego-demo`)
2. Copy connection strings from **Project Settings → Database**
3. Set environment variables (local: `.env.local`, Vercel: project env):

```env
DEMO_MODE=true

# App database (public schema)
DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-eu-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[ref]:[password]@aws-0-eu-west-1.pooler.supabase.com:5432/postgres"

# Optional: block accidental production connection
PRODUCTION_DATABASE_URL="postgresql://...production-only..."

# Session signing (min 16 chars, random)
SESSION_SECRET="your-long-random-secret"

# Extended WEGO modules (wego_* tables in postgres schema "demo")
DEMO_DATABASE_URL="postgresql://...6543/postgres?pgbouncer=true&schema=demo"
DEMO_DIRECT_URL="postgresql://...5432/postgres?schema=demo"
```

---

## Local development

```bash
npm install
npm run db:migrate          # main ERP schema
npm run db:demo:migrate     # wego_* demo schema (optional)
npm run db:seed             # demo seed (customers, orders, payments, …)
npm run dev
```

Open [http://localhost:3000/admin-login](http://localhost:3000/admin-login)

---

## Prisma migrations

| Schema | Path | Command |
|--------|------|---------|
| Main ERP | `prisma/schema.prisma` | `npm run db:migrate` |
| WEGO modules | `prisma/demo/schema.prisma` | `npm run db:demo:migrate` |

Generate clients (runs on `postinstall`):

```bash
npm run db:generate
npm run db:demo:generate
```

---

## Seed process

Demo seed script: `prisma/seed-demo.ts`

```bash
npm run db:seed
```

Seeds:

- **Users:** admin + employee with permissions
- **Customers:** 12 demo customers (`DEMO-001` …)
- **Orders:** 24 orders across week `AH-119`
- **Payments:** 18 payment records
- **Reports activity:** audit log entries for report view/export
- **Tasks:** demo notifications
- **WEGO modules** (if `DEMO_DATABASE_URL` set): suppliers, expenses, tasks, reports

Idempotent marker: `>[WEGO-DEMO-SEED]<` in notes/metadata.

---

## Reset demo database

In the admin UI: **מערכת → איפוס DEMO** (`/admin/system/reset-demo`)

Or from CLI after starting the app DB:

1. Clears all business data changed during the demo session
2. Re-runs `seed-demo.ts` to restore original presentation data

Confirmation phrase: `RESET DEMO DATA`

---

## Vercel deployment

1. Import this repo: [github.com/wegodata001-ship-it/demowegoapp](https://github.com/wegodata001-ship-it/demowegoapp)
2. Set **all** env vars above in Vercel → Settings → Environment Variables
3. Ensure `DEMO_MODE=true` on Production, Preview, and Development
4. Build command: `npm run build` (runs `prisma generate` via postinstall)
5. After first deploy, run migrations against demo Supabase:

```bash
# From your machine with demo DIRECT_URL
npm run db:migrate
npm run db:demo:migrate
npm run db:seed
```

6. Optional: add Vercel **Deploy Hook** only for this demo project

---

## Repository isolation

| Item | Production (`deliveryapp1`) | Demo (`demowegoapp`) |
|------|----------------------------|----------------------|
| GitHub | `wegodata001-ship-it/deliveryapp1` | `wegodata001-ship-it/demowegoapp` |
| Supabase | Production project | **Separate** demo project |
| `DEMO_MODE` | `false` / unset | `true` |
| Seed | `prisma/seed.ts` (dev) | `prisma/seed-demo.ts` |

---

## Scripts reference

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build |
| `npm run db:migrate` | Apply main migrations |
| `npm run db:seed` | Run demo seed |
| `npm run db:demo:migrate` | Apply wego_* schema migrations |
| `npm run db:demo:seed` | Seed wego_* admin only |
| `npm run db:studio` | Prisma Studio (main DB) |

---

## Support

For production issues, use the main WEGO ERP repository.  
This demo repo is for **customer presentations and training only**.
