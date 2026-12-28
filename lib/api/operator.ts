"use client";

import { apiFetch } from "@/lib/api-client";
import type {
  PaymentStatus,
  PickupTimeSlot,
  ProcessingStatus,
  RecyclingRecordSummary,
  RequestDetail,
  RequestStatus,
  RequestSummary,
} from "@/lib/api/customer";
import type { PaginatedResponse } from "@/lib/api/master-data";

export interface OperatorRequestSummary extends RequestSummary {
  customerName: string;
  customerPhone: string | null;
  pickupAddress: string;
  processedItemsCount: number;
  isRecyclingEligible: boolean;
}

export interface OperatorRequestDetail extends Omit<RequestDetail, "operator"> {
  canOperatorSchedule: boolean;
  canOperatorCollect: boolean;
  isRecyclingEligible: boolean;
  canOperatorComplete: boolean;
}

export interface OperatorOverview {
  totalAssignedRequests: number;
  newAssignedRequests: number;
  scheduledPickups: number;
  collectedRequests: number;
  completedRequests: number;
  totalWasteCollectedGrams: number;
  totalWasteCollectedKg: string;
  statusDistribution: { status: RequestStatus; count: number }[];
  categoryDistribution: {
    categoryName: string;
    actualWeightGrams: number;
    actualWeightKg: string;
  }[];
  recentRequests: OperatorRequestSummary[];
}

export interface RecyclingQueueItem extends OperatorRequestSummary {
  items: {
    categoryId: string;
    categoryName: string;
    actualWeightGrams: number;
    actualWeightKg: string;
    processingStatus: ProcessingStatus;
  }[];
  recyclingSummary: RecyclingRecordSummary[];
  zeroFeeDecision: "WAIVED_FOR_RECYCLING" | "CANCEL_ZERO_FEE" | null;
  canOperatorComplete: boolean;
}

export interface PublicRecyclingCenter {
  id: string;
  name: string;
  city: string;
  address: string;
  acceptedCategoryIds: string[];
}

function buildQuery(params: Record<string, string | number | undefined>) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") qs.set(k, String(v));
  }
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const operatorApi = {
  getOverview: () =>
    apiFetch<{ overview: OperatorOverview }>("/api/v1/operator/overview"),
  listAssignedRequests: (params: {
    page?: number;
    pageSize?: number;
    search?: string;
    requestStatus?: RequestStatus | "";
    paymentStatus?: PaymentStatus | "";
    sortBy?: "createdAt" | "preferredPickupDate" | "scheduledPickupDate";
    sortOrder?: "asc" | "desc";
  }) =>
    apiFetch<PaginatedResponse<OperatorRequestSummary>>(
      `/api/v1/operator/requests${buildQuery(params)}`
    ),
  getAssignedRequest: (id: string) =>
    apiFetch<{ request: OperatorRequestDetail }>(
      `/api/v1/operator/requests/${id}`
    ),
  scheduleRequest: (
    id: string,
    body: {
      scheduledPickupDate: string;
      scheduledTimeSlot: PickupTimeSlot;
      note?: string | null;
    }
  ) =>
    apiFetch<{ request: OperatorRequestDetail }>(
      `/api/v1/operator/requests/${id}/schedule`,
      {
        method: "PATCH",
        body: JSON.stringify(body),
      }
    ),
  collectRequest: (
    id: string,
    body: {
      items: { categoryId: string; actualWeightKg: string }[];
      collectionProofUrl?: string | null;
      collectionProofPublicId?: string | null;
      collectionNotes?: string | null;
    }
  ) =>
    apiFetch<{ request: OperatorRequestDetail }>(
      `/api/v1/operator/requests/${id}/collect`,
      {
        method: "PATCH",
        body: JSON.stringify(body),
      }
    ),
  listRecyclingQueue: (params: {
    page?: number;
    pageSize?: number;
    search?: string;
    queueFilter?: "ALL" | "PENDING" | "COMPLETED";
  }) =>
    apiFetch<PaginatedResponse<RecyclingQueueItem>>(
      `/api/v1/operator/recycling${buildQuery(params)}`
    ),
  upsertRecyclingItem: (
    requestId: string,
    categoryId: string,
    body: {
      recyclableWeightKg: string;
      nonRecyclableWeightKg: string;
      recyclingCenterId?: string | null;
      notes?: string | null;
    }
  ) =>
    apiFetch<{ request: OperatorRequestDetail }>(
      `/api/v1/operator/recycling/${requestId}/items/${categoryId}`,
      {
        method: "PUT",
        body: JSON.stringify(body),
      }
    ),
  completeRequest: (requestId: string) =>
    apiFetch<{ request: OperatorRequestDetail }>(
      `/api/v1/operator/recycling/${requestId}/complete`,
      { method: "POST" }
    ),
  listPublicRecyclingCenters: () =>
    apiFetch<{ data: PublicRecyclingCenter[] }>(
      "/api/v1/recycling-centers/public",
      { skipAuth: true }
    ),
};
