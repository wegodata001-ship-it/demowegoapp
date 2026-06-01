import { cache } from "react";
import type { AppUser } from "@/lib/admin-auth";
import { isAdminUser } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { formatIlsDisplay } from "@/lib/money-format";

export type DashboardStatsRange = { fromStart: Date; toEnd: Date };

export type DashboardActivityRow = {
  id: string;
  actionType: string;
  createdAt: Date;
  titleHe: string;
  detail: string;
  kind: "order" | "payment" | "customer";
};

export type DashboardStats = {
  ordersInRange: number;
  openOrdersInRange: number;
  paymentsReceivedCount: number;
  pendingPaymentsCount: number;
  registeredUsers: number;
  activeUsers: number;
  daily: {
    paymentsToday: number;
    ordersToday: number;
    totalIls: string;
  };
  alerts: {
    pendingPaymentsOlderThan24h: number;
    unpaidOrders: number;
    highBalanceCustomers: number;
  };
};

const emptyStats = (): DashboardStats => ({
  ordersInRange: 0,
  openOrdersInRange: 0,
  paymentsReceivedCount: 0,
  pendingPaymentsCount: 0,
  registeredUsers: 0,
  activeUsers: 0,
  daily: { paymentsToday: 0, ordersToday: 0, totalIls: formatIlsDisplay(0) },
  alerts: { pendingPaymentsOlderThan24h: 0, unpaidOrders: 0, highBalanceCustomers: 0 },
});

export const getDashboardStatsCore = cache(
  async (_user: AppUser, _range: DashboardStatsRange): Promise<DashboardStats> => {
    if (!isAdminUser(_user)) return emptyStats();
    const [registeredUsers, activeUsers, ordersInRange, openOrdersInRange, paymentsReceivedCount] =
      await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { isActive: true } }),
        prisma.order.count(),
        prisma.order.count({ where: { status: "OPEN" } }),
        prisma.payment.count(),
      ]);
    return {
      ...emptyStats(),
      registeredUsers,
      activeUsers,
      ordersInRange,
      openOrdersInRange,
      paymentsReceivedCount,
      daily: {
        paymentsToday: paymentsReceivedCount,
        ordersToday: ordersInRange,
        totalIls: formatIlsDisplay(0),
      },
    };
  },
);

export async function getDashboardHighBalanceCount(): Promise<number> {
  return 0;
}

export async function getDashboardActivityFeed(): Promise<DashboardActivityRow[]> {
  return [];
}
