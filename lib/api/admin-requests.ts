"use client";

import { apiFetch } from "@/lib/api-client";
import type {
  PaymentStatus,
  RequestDetail,
  RequestStatus,
  RequestSummary,
} from "@/lib/api/customer";
import type { PaginatedResponse } from "@/lib/api/master-data";

export interface AdminRequestSummary extends RequestSummary {
  customerName: string;
  customerEmail: string;
  operatorId: string | null;
  operatorName: string | null;
}

export interface AdminOperatorSnippet {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  image: string | null;
  isActive: boolean;
}

export interface AdminRequestDetail extends Omit<RequestDetail, "operator"> {
  operator: AdminOperatorSnippet | null;
  canAdminApprove: boolean;
  canAdminReject: boolean;
  canAdminReassign: boolean;
  canAdminCancel: boolean;
}

function buildQuery(params: Record<string, string | number | undefined>) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") qs.set(k, String(v));
  }
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const adminRequestsApi = {
  list: (params: {
    page?: number;
    pageSize?: number;
    search?: string;
    requestStatus?: RequestStatus | "";
    paymentStatus?: PaymentStatus | "";
    sortBy?: "createdAt" | "preferredPickupDate";
    sortOrder?: "asc" | "desc";
  }) =>
    apiFetch<PaginatedResponse<AdminRequestSummary>>(
      `/api/v1/admin/requests${buildQuery(params)}`
    ),
  getById: (id: string) =>
    apiFetch<{ request: AdminRequestDetail }>(`/api/v1/admin/requests/${id}`),
  approve: (id: string, body: { operatorId: string; note?: string | null }) =>
    apiFetch<{ request: AdminRequestDetail }>(
      `/api/v1/admin/requests/${id}/approve`,
      {
        method: "PATCH",
        body: JSON.stringify(body),
      }
    ),
  reject: (id: string, body: { reason: string }) =>
    apiFetch<{ request: AdminRequestDetail }>(
      `/api/v1/admin/requests/${id}/reject`,
      {
        method: "PATCH",
        body: JSON.stringify(body),
      }
    ),
  reassign: (id: string, body: { operatorId: string; reason?: string | null }) =>
    apiFetch<{ request: AdminRequestDetail }>(
      `/api/v1/admin/requests/${id}/reassign`,
      {
        method: "PATCH",
        body: JSON.stringify(body),
      }
    ),
  cancel: (id: string, body: { reason?: string | null }) =>
    apiFetch<{ request: AdminRequestDetail }>(
      `/api/v1/admin/requests/${id}/cancel`,
      {
        method: "PATCH",
        body: JSON.stringify(body),
      }
    ),
  resolveZeroFee: (
    id: string,
    body: {
      decision: "WAIVED_FOR_RECYCLING" | "CANCEL_ZERO_FEE";
      reason: string;
    }
  ) =>
    apiFetch<{ request: AdminRequestDetail }>(
      `/api/v1/admin/requests/${id}/zero-fee-resolution`,
      {
        method: "PATCH",
        body: JSON.stringify(body),
      }
    ),
};
