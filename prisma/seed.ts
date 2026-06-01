/**
 * DEMO seed — hlwait schema on Supabase khwwxynldoimdrnecfan only.
 */
import { config as loadEnv } from "dotenv";
import {
  MovementType,
  OrderStatus,
  PaymentMethod,
  PrismaClient,
  TaskStatus,
  UserRole,
} from "@prisma/client";
import bcrypt from "bcryptjs";

loadEnv({ path: ".env.local" });
loadEnv();

const prisma = new PrismaClient();
const DEMO_PASSWORD = "Demo123456";

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@demo.com" },
    create: {
      email: "admin@demo.com",
      passwordHash,
      fullName: "Demo Admin",
      role: UserRole.ADMIN,
      isActive: true,
    },
    update: {
      passwordHash,
      fullName: "Demo Admin",
      role: UserRole.ADMIN,
      isActive: true,
    },
  });

  const employee = await prisma.user.upsert({
    where: { email: "employee@demo.com" },
    create: {
      email: "employee@demo.com",
      passwordHash,
      fullName: "Demo Employee",
      role: UserRole.EMPLOYEE,
      isActive: true,
    },
    update: {
      passwordHash,
      fullName: "Demo Employee",
      role: UserRole.EMPLOYEE,
      isActive: true,
    },
  });

  const customer = await prisma.customer.upsert({
    where: { code: "DEMO-001" },
    create: {
      code: "DEMO-001",
      name: "Demo Customer Ltd",
      email: "customer@demo.com",
      phone: "050-000-0001",
    },
    update: {
      name: "Demo Customer Ltd",
      email: "customer@demo.com",
      phone: "050-000-0001",
    },
  });

  const supplier = await prisma.supplier.upsert({
    where: { code: "SUP-001" },
    create: { code: "SUP-001", name: "Demo Supplier" },
    update: { name: "Demo Supplier" },
  });

  const productA = await prisma.product.upsert({
    where: { sku: "SKU-001" },
    create: {
      sku: "SKU-001",
      name: "Demo Product A",
      unitPrice: 99.9,
      supplierId: supplier.id,
    },
    update: {
      name: "Demo Product A",
      unitPrice: 99.9,
      supplierId: supplier.id,
    },
  });

  const productB = await prisma.product.upsert({
    where: { sku: "SKU-002" },
    create: {
      sku: "SKU-002",
      name: "Demo Product B",
      unitPrice: 49.5,
      supplierId: supplier.id,
    },
    update: {
      name: "Demo Product B",
      unitPrice: 49.5,
      supplierId: supplier.id,
    },
  });

  await prisma.inventory.deleteMany({ where: { productId: { in: [productA.id, productB.id] } } });
  await prisma.inventory.createMany({
    data: [
      { productId: productA.id, quantity: 100, movementType: MovementType.IN, notes: "Opening stock" },
      { productId: productB.id, quantity: 50, movementType: MovementType.IN, notes: "Opening stock" },
    ],
  });

  const order = await prisma.order.upsert({
    where: { orderNumber: "ORD-DEMO-001" },
    create: {
      orderNumber: "ORD-DEMO-001",
      status: OrderStatus.OPEN,
      customerId: customer.id,
      createdById: admin.id,
      totalAmount: 149.4,
      notes: "Demo order",
    },
    update: {
      status: OrderStatus.OPEN,
      customerId: customer.id,
      createdById: admin.id,
      totalAmount: 149.4,
      notes: "Demo order",
    },
  });

  await prisma.orderItem.deleteMany({ where: { orderId: order.id } });
  await prisma.orderItem.createMany({
    data: [
      { orderId: order.id, productId: productA.id, quantity: 1, unitPrice: 99.9 },
      { orderId: order.id, productId: productB.id, quantity: 1, unitPrice: 49.5 },
    ],
  });

  await prisma.payment.upsert({
    where: { paymentNumber: "PAY-DEMO-001" },
    create: {
      paymentNumber: "PAY-DEMO-001",
      amount: 149.4,
      method: PaymentMethod.CASH,
      customerId: customer.id,
      orderId: order.id,
      createdById: admin.id,
      notes: "Demo payment",
    },
    update: {
      amount: 149.4,
      method: PaymentMethod.CASH,
      customerId: customer.id,
      orderId: order.id,
      createdById: admin.id,
      notes: "Demo payment",
    },
  });

  await prisma.task.upsert({
    where: { id: "demo-task-seed-id" },
    create: {
      id: "demo-task-seed-id",
      title: "Follow up demo order",
      status: TaskStatus.OPEN,
      createdById: employee.id,
    },
    update: {
      title: "Follow up demo order",
      status: TaskStatus.OPEN,
      createdById: employee.id,
    },
  });

  await prisma.expense.deleteMany({ where: { description: "Demo office supplies" } });
  await prisma.expense.create({
    data: {
      amount: 250,
      description: "Demo office supplies",
      supplierId: supplier.id,
      createdById: admin.id,
    },
  });

  await prisma.income.deleteMany({ where: { description: "Demo service income" } });
  await prisma.income.create({
    data: {
      amount: 500,
      description: "Demo service income",
      createdById: admin.id,
    },
  });

  console.log(
    [
      "DEMO hlwait seed complete.",
      "Admin: admin@demo.com / Demo123456",
      "Employee: employee@demo.com / Demo123456",
      `Customer: ${customer.code}`,
      `Order: ${order.orderNumber}`,
      "Payment: PAY-DEMO-001",
    ].join("\n"),
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
