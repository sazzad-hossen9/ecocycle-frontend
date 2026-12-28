"use client";

import { apiFetch } from "@/lib/api-client";
import type { PaginatedResponse } from "@/lib/api/master-data";

export const GATEWAY_MODES = ["SANDBOX", "LIVE"] as const;
export type GatewayMode = (typeof GATEWAY_MODES)[number];

export const PAYMENT_DOC_STATUSES = ["PENDING", "PAID", "FAILED"] as const;
export type PaymentDocStatus = (typeof PAYMENT_DOC_STATUSES)[number];

export type PaymentGatewayOutcome =
  | "SUCCEEDED"
  | "FAILED"
  | "CANCELLED"
  | "EXPIRED"
  | "SUPERSEDED";

export interface PaymentEvent {
  type: string;
  note: string | null;
  at: string;
}

export interface CustomerPayment {
  id: string;
  requestId: string;
  requestNumber: string;
  tranId: string;
  gateway: "SSLCOMMERZ";
  gatewayMode: GatewayMode;
  amountMinor: number;
  amountBdt: string;
  currency: "BDT";
  paymentStatus: PaymentDocStatus;
  gatewayOutcome: PaymentGatewayOutcome | null;
  gatewayPageUrl: string | null;
  paymentMethod: string | null;
  cardBrand: string | null;
  bankTranId: string | null;
  failureReason: string | null;
  expiresAt: string;
  paidAt: string | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminPayment extends CustomerPayment {
  customerId: string;
  customerName: string;
  customerEmail: string;
  valId: string | null;
  storeAmountMinor: number | null;
  storeAmountBdt: string | null;
  supersededByTranId: string | null;
  events: PaymentEvent[];
}

export interface AdminRevenueSummary {
  actualRevenueMinor: number;
  actualRevenueBdt: string;
  actualPaidCount: number;
  sandboxPaidMinor: number;
  sandboxPaidBdt: string;
  sandboxPaidCount: number;
  zeroFeeWaivedRequestCount: number;
}

export interface InitiatePaymentResponse {
  payment: CustomerPayment;
  gatewayPageUrl: string | null;
  ambiguous: boolean;
  message: string;
}

export type VerifyOutcomeKind =
  | "PAID"
  | "ALREADY_PAID"
  | "FAILED"
  | "PENDING"
  | "MISMATCH"
  | "DUPLICATE_CONFLICT"
  | "MODE_MISMATCH"
  | "NOT_FOUND"
  | "REQUEST_INELIGIBLE";

export interface VerifyPaymentResponse {
  outcome: VerifyOutcomeKind;
  payment: CustomerPayment;
}

function buildQuery(params: Record<string, string | number | undefined>) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") qs.set(k, String(v));
  }
  const str = qs.toString();
  return str ? `?${str}` : "";
}

/**
 * Validates that a gateway redirect URL is HTTPS, or localhost HTTP strictly
 * when browsing locally during isolated mock-gateway testing.
 */
export function isSafeGatewayRedirectUrl(
  rawUrl: string | null | undefined
): rawUrl is string {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === "https:") return true;
    const isLocalApp =
      typeof window !== "undefined" &&
      (window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1");
    return (
      isLocalApp &&
      parsed.protocol === "http:" &&
      (parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost")
    );
  } catch {
    return false;
  }
}

export const paymentsApi = {
  initiate: (requestId: string) =>
    apiFetch<InitiatePaymentResponse>("/api/v1/payments/initiate", {
      method: "POST",
      body: JSON.stringify({ requestId }),
    }),
  verifyMine: (tranId: string) =>
    apiFetch<VerifyPaymentResponse>(
      `/api/v1/payments/${encodeURIComponent(tranId)}/verify`,
      { method: "POST" }
    ),
  listMyPayments: (params: {
    page?: number;
    pageSize?: number;
    search?: string;
    paymentStatus?: PaymentDocStatus | "";
    gatewayMode?: GatewayMode | "";
    sortOrder?: "asc" | "desc";
  }) =>
    apiFetch<PaginatedResponse<CustomerPayment>>(
      `/api/v1/payments/my${buildQuery(params)}`
    ),
  getMyPayment: (id: string) =>
    apiFetch<{ payment: CustomerPayment }>(`/api/v1/payments/my/${id}`),
  listAdminPayments: (params: {
    page?: number;
    pageSize?: number;
    search?: string;
    paymentStatus?: PaymentDocStatus | "";
    gatewayMode?: GatewayMode | "";
    sortBy?: "createdAt" | "amountMinor";
    sortOrder?: "asc" | "desc";
  }) =>
    apiFetch<PaginatedResponse<AdminPayment>>(
      `/api/v1/admin/payments${buildQuery(params)}`
    ),
  getAdminPayment: (id: string) =>
    apiFetch<{ payment: AdminPayment }>(`/api/v1/admin/payments/${id}`),
  getRevenueSummary: () =>
    apiFetch<{ summary: AdminRevenueSummary }>(
      "/api/v1/admin/payments/revenue-summary"
    ),
};
