/**
 * WEGO Logistics DEMO database seed.
 * Uses DEMO_DATABASE_URL only — never production DATABASE_URL.
 */
import { config as loadEnv } from "dotenv";

loadEnv({ path: ".env.local" });
loadEnv();

import { PrismaClient } from "@prisma-demo/client";
import bcrypt from "bcryptjs";

if (!process.env.DEMO_DATABASE_URL) {
  console.error("DEMO_DATABASE_URL is required. Set it in .env.local before seeding.");
  process.exit(1);
}

const prisma = new PrismaClient();

const DEFAULT_PERMISSIONS = [
  { key: "wego.view_dashboard", name: "View dashboard", module: "admin" },
  { key: "wego.manage_users", name: "Manage users", module: "admin" },
  { key: "wego.view_customers", name: "View customers", module: "customers" },
  { key: "wego.manage_customers", name: "Manage customers", module: "customers" },
  { key: "wego.view_orders", name: "View orders", module: "orders" },
  { key: "wego.manage_orders", name: "Manage orders", module: "orders" },
  { key: "wego.view_payments", name: "View payments", module: "payments" },
  { key: "wego.manage_payments", name: "Manage payments", module: "payments" },
  { key: "wego.view_inventory", name: "View inventory", module: "inventory" },
  { key: "wego.view_reports", name: "View reports", module: "reports" },
] as const;

async function main() {
  const adminRole = await prisma.wego_roles.upsert({
    where: { key: "admin" },
    update: { name: "Administrator", description: "Full demo access" },
    create: {
      key: "admin",
      name: "Administrator",
      description: "Full demo access",
    },
  });

  for (const perm of DEFAULT_PERMISSIONS) {
    const permission = await prisma.wego_permissions.upsert({
      where: { key: perm.key },
      update: { name: perm.name, module: perm.module },
      create: perm,
    });

    await prisma.wego_role_permissions.upsert({
      where: {
        roleId_permissionId: { roleId: adminRole.id, permissionId: permission.id },
      },
      update: {},
      create: { roleId: adminRole.id, permissionId: permission.id },
    });
  }

  const passwordHash = await bcrypt.hash(process.env.DEMO_ADMIN_PASSWORD ?? "WegoDemo2026!", 10);

  await prisma.wego_users.upsert({
    where: { username: "demo-admin" },
    update: {
      fullName: "WEGO Demo Admin",
      passwordHash,
      roleId: adminRole.id,
      isActive: true,
    },
    create: {
      username: "demo-admin",
      email: "demo-admin@wego-logistics.demo",
      fullName: "WEGO Demo Admin",
      passwordHash,
      roleId: adminRole.id,
    },
  });

  console.log("WEGO demo database seeded.");
  console.log("  Login: demo-admin /", process.env.DEMO_ADMIN_PASSWORD ? "(from DEMO_ADMIN_PASSWORD)" : "WegoDemo2026!");
}

main()
  .catch((error) => {
    console.error("Demo seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
