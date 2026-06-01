/**
 * WEGO Logistics — DEMO environment seed.
 * Run: npm run db:seed (when DEMO_MODE=true) or npm run db:demo:seed-app
 */
import { config as loadEnv } from "dotenv";

loadEnv({ path: ".env.local" });
loadEnv();

import {
  OrderStatus,
  PaymentMethod,
  Prisma,
  PrismaClient,
  UserRole,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  DEMO_ADMIN_EMAIL,
  DEMO_EMPLOYEE_EMAIL,
  assertDemoDatabaseSafe,
  isDemoMode,
} from "../src/lib/demo-mode";

const SEED_MARKER = ">[WEGO-DEMO-SEED]<";
const DEMO_PASSWORD = process.env.DEMO_ADMIN_PASSWORD?.trim() || "DemoAdmin2026!";
const DEMO_EMPLOYEE_PASSWORD = process.env.DEMO_EMPLOYEE_PASSWORD?.trim() || "DemoEmployee2026!";

const DEFAULT_PERMISSIONS = [
  { key: "manage_users", name: "Manage users" },
  { key: "manage_permissions", name: "Manage permissions" },
  { key: "view_customers", name: "View customers" },
  { key: "manage_customers", name: "Manage customers" },
  { key: "create_orders", name: "Create orders" },
  { key: "view_orders", name: "View orders" },
  { key: "edit_orders", name: "Edit orders" },
  { key: "receive_payments", name: "Receive payments" },
  { key: "view_payment_control", name: "View payment control" },
  { key: "view_customer_card", name: "View customer card" },
  { key: "view_reports", name: "View reports" },
  { key: "import_excel", name: "Import Excel" },
  { key: "manage_settings", name: "Manage settings" },
] as const;

const CUSTOMERS = [
  { code: "DEMO-001", name: "ARWA JAZMAWI", city: "נצרת", phone: "052-800-1001" },
  { code: "DEMO-002", name: "SHRIN HOSH", city: "חיפה", phone: "052-800-1002" },
  { code: "DEMO-003", name: "NASRINE AZAME", city: "עכו", phone: "052-800-1003" },
  { code: "DEMO-004", name: "NUR ALCMOR", city: "טמרה", phone: "052-800-1004" },
  { code: "DEMO-005", name: "SALIM ABU ALKAH", city: "שפרעם", phone: "052-800-1005" },
  { code: "DEMO-006", name: "AMAN OBEID ZABI", city: "רהט", phone: "052-800-1006" },
  { code: "DEMO-007", name: "RAGHAD ALBATOUF", city: "סח׳נין", phone: "052-800-1007" },
  { code: "DEMO-008", name: "AFNAN ABU MOKH", city: "לוד", phone: "052-800-1008" },
  { code: "DEMO-009", name: "HANEN HASSAN", city: "טייבה", phone: "052-800-1009" },
  { code: "DEMO-010", name: "JOEL ASLAN", city: "ירושלים", phone: "052-800-1010" },
  { code: "DEMO-011", name: "DIMA DRAWSHA", city: "רמלה", phone: "052-800-1011" },
  { code: "DEMO-012", name: "YASEER ABU GHANEM", city: "רהט", phone: "052-800-1012" },
] as const;

const SUPPLIERS = [
  { code: "SUP-TR-01", name: "Istanbul Textile Co.", country: "Turkey" },
  { code: "SUP-CN-01", name: "Guangzhou Export Ltd.", country: "China" },
  { code: "SUP-AE-01", name: "Dubai Logistics Hub", country: "UAE" },
] as const;

const EXPENSES = [
  { category: "Shipping", description: "Weekly freight — Istanbul", amountIls: 4200 },
  { category: "Customs", description: "Import clearance fees", amountIls: 1850 },
  { category: "Office", description: "Demo warehouse utilities", amountIls: 890 },
] as const;

const TASKS = [
  { title: "Follow up open orders AH-119", priority: "HIGH" as const },
  { title: "Review customer balances report", priority: "MEDIUM" as const },
  { title: "Prepare demo presentation data", priority: "LOW" as const },
] as const;

type RunOptions = { skipWipe?: boolean };

async function wipeDemoSeed(prisma: PrismaClient) {
  await prisma.paymentCheck.deleteMany({ where: { payment: { paymentCode: { startsWith: "DEMO-P-" } } } });
  await prisma.payment.deleteMany({ where: { paymentCode: { startsWith: "DEMO-P-" } } });
  await prisma.orderEditRequest.deleteMany({ where: { order: { notes: { contains: SEED_MARKER } } } });
  await prisma.order.deleteMany({ where: { notes: { contains: SEED_MARKER } } });
  await prisma.receiptControl.deleteMany({ where: { notes: { contains: SEED_MARKER } } });
  await prisma.customer.deleteMany({ where: { notes: { contains: SEED_MARKER } } });
  await prisma.auditLog.deleteMany({ where: { metadata: { equals: { wegoDemoSeed: true } } } });
  await prisma.userNotification.deleteMany({ where: { title: { contains: SEED_MARKER } } });
}

async function seedPermissions(prisma: PrismaClient) {
  for (const p of DEFAULT_PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key: p.key },
      create: { key: p.key, name: p.name, isActive: true },
      update: { name: p.name, isActive: true },
    });
  }
}

async function seedUsers(prisma: PrismaClient) {
  const adminHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  const employeeHash = await bcrypt.hash(DEMO_EMPLOYEE_PASSWORD, 12);

  const admin = await prisma.user.upsert({
    where: { email: DEMO_ADMIN_EMAIL },
    create: {
      fullName: "Demo Admin",
      username: DEMO_ADMIN_EMAIL,
      email: DEMO_ADMIN_EMAIL,
      passwordHash: adminHash,
      role: UserRole.ADMIN,
      isActive: true,
    },
    update: {
      fullName: "Demo Admin",
      username: DEMO_ADMIN_EMAIL,
      passwordHash: adminHash,
      role: UserRole.ADMIN,
      isActive: true,
    },
  });

  const employee = await prisma.user.upsert({
    where: { email: DEMO_EMPLOYEE_EMAIL },
    create: {
      fullName: "Demo Employee",
      username: DEMO_EMPLOYEE_EMAIL,
      email: DEMO_EMPLOYEE_EMAIL,
      passwordHash: employeeHash,
      role: UserRole.EMPLOYEE,
      isActive: true,
    },
    update: {
      fullName: "Demo Employee",
      username: DEMO_EMPLOYEE_EMAIL,
      passwordHash: employeeHash,
      role: UserRole.EMPLOYEE,
      isActive: true,
    },
  });

  const permRows = await prisma.permission.findMany({
    where: {
      key: {
        in: [
          "view_orders",
          "create_orders",
          "edit_orders",
          "view_customers",
          "manage_customers",
          "receive_payments",
          "view_payment_control",
          "view_customer_card",
          "view_reports",
        ],
      },
    },
  });

  await prisma.userPermission.deleteMany({ where: { userId: employee.id } });
  if (permRows.length) {
    await prisma.userPermission.createMany({
      data: permRows.map((p) => ({ userId: employee.id, permissionId: p.id })),
      skipDuplicates: true,
    });
  }

  return { admin, employee };
}

async function seedFinancial(prisma: PrismaClient) {
  await prisma.financialSettings.deleteMany();
  await prisma.financialSettings.create({
    data: {
      baseDollarRate: new Prisma.Decimal("3.40"),
      dollarFee: new Prisma.Decimal("0.10"),
      finalDollarRate: new Prisma.Decimal("3.50"),
      defaultCommissionPercent: new Prisma.Decimal("3.45"),
      source: "DEMO",
    },
  });
}

async function seedBusinessData(prisma: PrismaClient, adminId: string) {
  const rate = new Prisma.Decimal("3.50");
  const weekCode = "AH-119";
  const orderDate = new Date("2026-04-20T10:00:00");

  const customers = [];
  for (const c of CUSTOMERS) {
    const row = await prisma.customer.create({
      data: {
        customerCode: c.code,
        displayName: c.name,
        phone: c.phone,
        city: c.city,
        country: "Israel",
        notes: `${SEED_MARKER} ${c.code}`,
        isActive: true,
      },
    });
    customers.push(row);
  }

  const orders = [];
  const statuses = [OrderStatus.OPEN, OrderStatus.COMPLETED, OrderStatus.SENT, OrderStatus.WAITING_FOR_EXECUTION];
  for (let i = 0; i < 24; i++) {
    const cust = customers[i % customers.length]!;
    const usd = new Prisma.Decimal(500 + i * 320);
    const totalIls = usd.mul(rate).toDecimalPlaces(2);
    const order = await prisma.order.create({
      data: {
        orderNumber: `DEMO-${weekCode}-${String(i + 1).padStart(4, "0")}`,
        customerId: cust.id,
        customerCodeSnapshot: cust.customerCode,
        customerNameSnapshot: cust.displayName,
        weekCode,
        status: statuses[i % statuses.length]!,
        orderDate: new Date(orderDate.getTime() + i * 86400000),
        amountUsd: usd,
        totalUsd: usd,
        totalIls,
        amountIls: totalIls,
        exchangeRate: rate,
        notes: `${SEED_MARKER} order ${i + 1}`,
        createdById: adminId,
        isActive: true,
      },
    });
    orders.push(order);
  }

  let payNum = 1;
  const payments = [];
  for (let i = 0; i < 18; i++) {
    const order = orders[i]!;
    const amount = order.totalIls ?? new Prisma.Decimal(0);
    const payment = await prisma.payment.create({
      data: {
        paymentCode: `DEMO-P-${String(payNum).padStart(5, "0")}`,
        paymentNumber: payNum,
        customerId: order.customerId,
        orderId: order.id,
        weekCode,
        paymentDate: new Date(orderDate.getTime() + i * 86400000 + 3600000),
        currency: "ILS",
        amountIls: amount,
        totalIlsWithVat: amount,
        paymentMethod: i % 2 === 0 ? PaymentMethod.CASH : PaymentMethod.BANK_TRANSFER,
        isPaid: i % 5 !== 0,
        notes: `${SEED_MARKER} payment ${payNum}`,
        createdById: adminId,
      },
    });
    payments.push(payment);
    payNum++;
  }

  await prisma.auditLog.createMany({
    data: [
      ...orders.slice(0, 8).map((o) => ({
        userId: adminId,
        actionType: "ORDER_CREATED",
        entityType: "Order",
        entityId: o.id,
        metadata: { wegoDemoSeed: true, orderNumber: o.orderNumber },
        createdAt: o.orderDate ?? new Date(),
      })),
      ...payments.slice(0, 6).map((p) => ({
        userId: adminId,
        actionType: "PAYMENT_RECEIVED",
        entityType: "Payment",
        entityId: p.id,
        metadata: { wegoDemoSeed: true, paymentCode: p.paymentCode },
        createdAt: p.paymentDate ?? new Date(),
      })),
      {
        userId: adminId,
        actionType: "REPORT_VIEWED",
        entityType: "Report",
        metadata: { wegoDemoSeed: true, reportKey: "weeklySummary", title: "Weekly summary demo" },
      },
      {
        userId: adminId,
        actionType: "REPORT_EXPORTED",
        entityType: "Report",
        metadata: { wegoDemoSeed: true, reportKey: "customerBalance", format: "excel" },
      },
    ],
  });

  await prisma.userNotification.createMany({
    data: TASKS.map((t, i) => ({
      userId: adminId,
      kind: "demo_task",
      title: `${SEED_MARKER} ${t.title}`,
      body: `Demo task (${t.priority})`,
      payload: { priority: t.priority, wegoDemoSeed: true },
      createdAt: new Date(Date.now() - i * 3600000),
    })),
  });

  return { customers: customers.length, orders: orders.length, payments: payments.length };
}

async function seedWegoExtendedModules() {
  if (!process.env.DEMO_DATABASE_URL) return { suppliers: 0, expenses: 0, tasks: 0, reports: 0 };

  const { PrismaClient: DemoPrisma } = await import("@prisma-demo/client");
  const demo = new DemoPrisma();

  try {
    const adminRole = await demo.wego_roles.upsert({
      where: { key: "admin" },
      update: { name: "Administrator" },
      create: { key: "admin", name: "Administrator" },
    });

    const adminUser = await demo.wego_users.upsert({
      where: { email: DEMO_ADMIN_EMAIL },
      update: { fullName: "Demo Admin", roleId: adminRole.id },
      create: {
        fullName: "Demo Admin",
        email: DEMO_ADMIN_EMAIL,
        username: "admin",
        passwordHash: await bcrypt.hash(DEMO_PASSWORD, 12),
        roleId: adminRole.id,
      },
    });

    await demo.wego_suppliers.deleteMany({ where: { supplierCode: { startsWith: "SUP-" } } });
    for (const s of SUPPLIERS) {
      await demo.wego_suppliers.create({
        data: { supplierCode: s.code, name: s.name, country: s.country, notes: SEED_MARKER },
      });
    }

    await demo.wego_expenses.deleteMany({ where: { description: { contains: SEED_MARKER } } });
    for (const e of EXPENSES) {
      await demo.wego_expenses.create({
        data: {
          expenseDate: new Date(),
          category: e.category,
          description: `${SEED_MARKER} ${e.description}`,
          amountIls: new Prisma.Decimal(e.amountIls),
          currency: "ILS",
          paidById: adminUser.id,
        },
      });
    }

    await demo.wego_tasks.deleteMany({ where: { title: { contains: SEED_MARKER } } });
    for (const t of TASKS) {
      await demo.wego_tasks.create({
        data: {
          title: `${SEED_MARKER} ${t.title}`,
          priority: t.priority,
          status: "OPEN",
          assignedToId: adminUser.id,
          createdById: adminUser.id,
        },
      });
    }

    await demo.wego_reports.deleteMany({ where: { title: { contains: SEED_MARKER } } });
    await demo.wego_reports.createMany({
      data: [
        {
          reportKey: "weeklySummary",
          title: `${SEED_MARKER} Weekly Summary`,
          parameters: { weekCode: "AH-119" },
          generatedAt: new Date(),
          generatedById: adminUser.id,
        },
        {
          reportKey: "customerBalance",
          title: `${SEED_MARKER} Customer Balances`,
          parameters: { threshold: 5000 },
          generatedAt: new Date(),
          generatedById: adminUser.id,
        },
      ],
    });

    return { suppliers: SUPPLIERS.length, expenses: EXPENSES.length, tasks: TASKS.length, reports: 2 };
  } finally {
    await demo.$disconnect();
  }
}

export async function runDemoSeed(prisma: PrismaClient, options: RunOptions = {}): Promise<string[]> {
  if (!options.skipWipe) await wipeDemoSeed(prisma);

  await seedPermissions(prisma);
  await seedFinancial(prisma);
  const { admin } = await seedUsers(prisma);
  const biz = await seedBusinessData(prisma, admin.id);
  const extended = await seedWegoExtendedModules();

  return [
    `Users: ${DEMO_ADMIN_EMAIL} / ${DEMO_PASSWORD}`,
    `Employee: ${DEMO_EMPLOYEE_EMAIL} / ${DEMO_EMPLOYEE_PASSWORD}`,
    `Customers: ${biz.customers}`,
    `Orders: ${biz.orders}`,
    `Payments: ${biz.payments}`,
    `WEGO modules — suppliers: ${extended.suppliers}, expenses: ${extended.expenses}, tasks: ${extended.tasks}, reports: ${extended.reports}`,
  ];
}

async function main() {
  if (!isDemoMode()) {
    console.warn("DEMO_MODE is not true — continuing with demo seed anyway (demowegoapp workflow).");
  }
  assertDemoDatabaseSafe();

  const prisma = new PrismaClient();
  try {
    const summary = await runDemoSeed(prisma);
    console.log("WEGO demo seed complete.\n" + summary.join("\n"));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
