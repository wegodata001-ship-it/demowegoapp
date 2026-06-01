/** UI-only enums retained for legacy admin screens (not in hlwait Prisma schema). */

export const OrderEditRequestStatus = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
} as const;
export type OrderEditRequestStatus = (typeof OrderEditRequestStatus)[keyof typeof OrderEditRequestStatus];

export const PaymentCheckStatus = {
  PENDING: "PENDING",
  CLEARED: "CLEARED",
  BOUNCED: "BOUNCED",
} as const;
export type PaymentCheckStatus = (typeof PaymentCheckStatus)[keyof typeof PaymentCheckStatus];

export const OrderSourceCountry = {
  IL: "IL",
  PS: "PS",
} as const;
export type OrderSourceCountry = (typeof OrderSourceCountry)[keyof typeof OrderSourceCountry];
