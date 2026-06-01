# WEGO Logistics — DEMO (`demowegoapp`)

Isolated **demonstration** deployment. Never connect to production.

## DEMO database

| Setting | Value |
|---------|--------|
| Supabase project | `khwwxynldoimdrnecfan` |
| PostgreSQL schema | `hlwait` |
| Prisma schema | `prisma/schema.prisma` |

Copy `.env.example` → `.env.local` and set the database password from the DEMO Supabase dashboard.

```bash
npm install
npx prisma db execute --file prisma/sql/create_hlwait_schema.sql
npm run prisma:push
npm run prisma:seed
npm run dev
```

## Demo login (after seed)

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@demo.com` | `Demo123456` |
| Employee | `employee@demo.com` | `Demo123456` |

## Scripts

| Script | Description |
|--------|-------------|
| `npm run prisma:generate` | Generate Prisma Client |
| `npm run prisma:push` | Sync `hlwait` tables |
| `npm run prisma:seed` | Seed demo data |
| `npm run demo:reset` | Force-reset DB + seed |
| `npm run build` | Production build |

## Safety

With `DEMO_MODE=true`, the app refuses `DATABASE_URL` values that do not include project ref `khwwxynldoimdrnecfan` or that reference the legacy project `qileqmeisvibtkvpigct`.
