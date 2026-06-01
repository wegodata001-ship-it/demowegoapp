"use server";

/**
 * DEMO hlwait — legacy capture UI stubs (build-safe; no legacy ERP tables).
 */
import type { PaymentMethod } from "@/lib/db-enums";
import { DEMO_FEATURE_UNAVAILABLE } from "@/lib/demo-unavailable";

export type CustomerSearchRow = {
  id: string;
  displayName: string;
  customerCode: string | null;
  phone: string | null;
  email: string | null;
  city: string | null;
  balanceUsd: string | null;
};

export type OrderCaptureSavedSummary = { orderId: string; orderNumber: string };
export type PaymentCaptureSavedSummary = { paymentId: string; paymentCode: string };

export type CaptureState = { ok: false; error: string } | { ok: true; summary: OrderCaptureSavedSummary };
export type PaymentCaptureState = { ok: false; error: string } | { ok: true; summary: PaymentCaptureSavedSummary };

export type CaptureOrderFormExtras = Record<string, never>;
export type OrderCapturePaymentLineInput = {
  method: PaymentMethod;
  amount: string;
};

export type OrderPaymentContextPayload = {
  orderId: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  balanceUsd: string;
};

export type CustomerPaymentDetailPayload = {
  customerId: string;
  displayName: string;
  balanceUsd: string;
};

export type PaymentLocationOptionRow = { id: string; name: string; code: string | null; label: string };

export type CustomerLookupByCodePayload = { found: false } | { found: true; row: CustomerSearchRow };

export type CustomerCardOrderRow = {
  id: string;
  orderNumber: string;
  status: string;
  totalUsd: string;
  createdAt: string;
};

export type CustomerCardSnapshot = {
  customerId: string;
  displayName: string;
  customerCode: string | null;
  phone: string | null;
  email: string | null;
  balanceUsd: string;
  orders: CustomerCardOrderRow[];
};

export type OrderWorkPanelPayload = {
  orderId: string;
  orderNumber: string;
  status: string;
  customerName: string;
};

const unavailable = () => ({ ok: false as const, error: DEMO_FEATURE_UNAVAILABLE });

export async function fetchOrderForPaymentContextAction(): Promise<OrderPaymentContextPayload | null> {
  return null;
}

export async function previewPaymentCodeForCaptureAction(): Promise<{ ok: false; error: string }> {
  return unavailable();
}

export async function listPaymentLocationsForPaymentAction(): Promise<PaymentLocationOptionRow[]> {
  return [];
}

export async function createPaymentLocationForPaymentAction(): Promise<{ ok: false; error: string }> {
  return unavailable();
}

export async function getCustomerDetailsForPaymentAction(): Promise<CustomerPaymentDetailPayload | null> {
  return null;
}

export async function capturePaymentAction(): Promise<PaymentCaptureState> {
  return unavailable();
}

export async function searchCustomersForOrderAction(): Promise<CustomerSearchRow[]> {
  return [];
}

export async function resolveCustomerForCaptureAction(): Promise<CustomerSearchRow | null> {
  return null;
}

export async function listCustomersForOrderQuickPickAction(): Promise<CustomerSearchRow[]> {
  return [];
}

export async function lookupCustomerByCodeAction(): Promise<CustomerLookupByCodePayload> {
  return { found: false };
}

export async function createMinimalOrderAction(): Promise<CaptureState> {
  return unavailable();
}

export async function getCustomerCardSnapshotAction(): Promise<CustomerCardSnapshot | null> {
  return null;
}

export async function updateCustomerCardDetailsAction(): Promise<{ ok: false; error: string }> {
  return unavailable();
}

export async function getCustomerLedgerAction(): Promise<{ ok: false; error: string }> {
  return unavailable();
}

export async function previewOrderNumberAction(): Promise<string> {
  return "ORD-DEMO-000";
}

export async function listPaymentPointsForOrderAction(): Promise<{ id: string; label: string }[]> {
  return [];
}

export async function createPaymentPointForOrderAction(): Promise<{ ok: false; error: string }> {
  return unavailable();
}

export async function getCustomerOrderFormExtrasAction(): Promise<CaptureOrderFormExtras> {
  return {};
}

export async function captureOrderAction(): Promise<CaptureState> {
  return unavailable();
}

export async function captureOrderActionForApi(): Promise<CaptureState> {
  return unavailable();
}

export async function getOrderForWorkPanelAction(): Promise<OrderWorkPanelPayload | null> {
  return null;
}

export async function updateOrderListStatusAction(): Promise<{ ok: false; error: string }> {
  return unavailable();
}

export async function updateOrderListPaymentMethodAction(): Promise<{ ok: false; error: string }> {
  return unavailable();
}

export async function updateOrderListPaymentLocationAction(): Promise<{ ok: false; error: string }> {
  return unavailable();
}

export async function updateOrderWorkPanelAction(): Promise<{ ok: false; error: string }> {
  return unavailable();
}

export async function updateOrderWorkPanelActionForApi(): Promise<{ ok: false; error: string }> {
  return unavailable();
}
