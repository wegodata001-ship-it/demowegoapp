import type { PrismaClient } from "@prisma/client";

export const CLEAR_DEMO_DATA_CONFIRMATION = "DELETE DEMO DATA";

export type ClearDemoDataCounts = {
  payments: number;
  orderItems: number;
  orders: number;
  customers: number;
  products: number;
  inventory: number;
  tasks: number;
  expenses: number;
  income: number;
  suppliers: number;
};

export type ClearDemoDataPlan = {
  counts: ClearDemoDataCounts;
  preserved: string[];
  resetNotes: string[];
};

export type ClearDemoDataResult = {
  deletedAt: string;
  deleted: ClearDemoDataCounts;
  remaining: ClearDemoDataCounts;
};

export function normalizeClearDemoConfirmation(input: string): string {
  return input.trim().replace(/\s+/g, " ");
}

export function isClearDemoConfirmationValid(input: string): boolean {
  return normalizeClearDemoConfirmation(input) === CLEAR_DEMO_DATA_CONFIRMATION;
}

export function canClearDemoData(user: { role: string; email?: string | null }): boolean {
  return user.role === "ADMIN";
}

async function countAll(prisma: PrismaClient): Promise<ClearDemoDataCounts> {
  const [
    payments,
    orderItems,
    orders,
    customers,
    products,
    inventory,
    tasks,
    expenses,
    income,
    suppliers,
  ] = await Promise.all([
    prisma.payment.count(),
    prisma.orderItem.count(),
    prisma.order.count(),
    prisma.customer.count(),
    prisma.product.count(),
    prisma.inventory.count(),
    prisma.task.count(),
    prisma.expense.count(),
    prisma.income.count(),
    prisma.supplier.count(),
  ]);
  return {
    payments,
    orderItems,
    orders,
    customers,
    products,
    inventory,
    tasks,
    expenses,
    income,
    suppliers,
  };
}

export async function getClearDemoDataPlan(prisma: PrismaClient): Promise<ClearDemoDataPlan> {
  const counts = await countAll(prisma);
  return {
    counts,
    preserved: ["hlwait.users — admin@demo.com, employee@demo.com"],
    resetNotes: ["מוחק נתוני עסק ב-hlwait בלבד"],
  };
}

export async function clearDemoData(prisma: PrismaClient): Promise<ClearDemoDataResult> {
  const deleted = await countAll(prisma);
  await prisma.$transaction([
    prisma.payment.deleteMany(),
    prisma.orderItem.deleteMany(),
    prisma.order.deleteMany(),
    prisma.inventory.deleteMany(),
    prisma.task.deleteMany(),
    prisma.expense.deleteMany(),
    prisma.income.deleteMany(),
    prisma.product.deleteMany(),
    prisma.customer.deleteMany(),
    prisma.supplier.deleteMany(),
  ]);
  const remaining = await countAll(prisma);
  return { deletedAt: new Date().toISOString(), deleted, remaining };
}
