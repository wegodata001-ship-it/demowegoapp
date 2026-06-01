# WEGO Logistics — Demo Database

Dedicated PostgreSQL database for **demonstrations and customer presentations only**.

## Rules

1. Every table is prefixed with `wego_`.
2. Use `DEMO_DATABASE_URL` / `DEMO_DIRECT_URL` — **never** `DATABASE_URL`.
3. Production data must never be connected to this database.
4. The demo Prisma client lives at `@prisma-demo/client` (separate from production `@prisma/client`).

## Schema location

```
prisma/demo/schema.prisma
prisma/demo/seed.ts
prisma/demo/migrations/
```

## Environment variables

Add to `.env.local` (Prisma demo commands load **`.env.local` first**):

```env
# WEGO DEMO — use a separate Supabase project, OR the same project with schema=demo:
DEMO_DATABASE_URL="postgresql://USER:PASSWORD@HOST:6543/postgres?pgbouncer=true&schema=demo"
DEMO_DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/postgres?schema=demo"

# Optional demo admin password override for seed
DEMO_ADMIN_PASSWORD="WegoDemo2026!"
```

> **Local dev shortcut:** Same Supabase credentials as `DATABASE_URL`, with `&schema=demo` / `?schema=demo`.
> Demo tables live in the `demo` postgres schema — production tables in `public` stay untouched.

## Commands

| Command | Description |
|---------|-------------|
| `npm run db:demo:generate` | Generate `@prisma-demo/client` |
| `npm run db:demo:migrate` | Apply demo migrations |
| `npm run db:demo:push` | Push schema without migration (dev only) |
| `npm run db:demo:seed` | Seed roles, permissions, demo admin |
| `npm run db:demo:studio` | Open Prisma Studio for demo DB |

## Table modules

| Module | Tables |
|--------|--------|
| Administration | `wego_users`, `wego_roles`, `wego_permissions`, `wego_role_permissions`, `wego_audit_logs` |
| Customers | `wego_customers`, `wego_customer_contacts`, `wego_customer_ledger` |
| Orders | `wego_orders`, `wego_order_items`, `wego_order_status_history` |
| Payments | `wego_payments`, `wego_payment_allocations` |
| Suppliers | `wego_suppliers`, `wego_supplier_payments` |
| Inventory | `wego_products`, `wego_product_categories`, `wego_inventory`, `wego_inventory_movements` |
| Finance | `wego_expenses`, `wego_financial_transactions` |
| Tasks | `wego_tasks`, `wego_notifications` |
| Reports | `wego_reports` |

## Indexed business keys

- `wego_customers.customer_code`
- `wego_orders.order_number`
- `wego_payments.payment_number`
- `wego_suppliers.supplier_code`

## Application usage

```ts
import { getDemoPrisma } from "@/lib/demo-db/client";

const demo = getDemoPrisma();
const customers = await demo.wego_customers.findMany();
```

Only call `getDemoPrisma()` in demo-specific code paths (e.g. presentation mode, demo environment flag).
