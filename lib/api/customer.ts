"use client";

import { apiFetch } from "@/lib/api-client";
import type { PaginatedResponse } from "@/lib/api/master-data";
import type { Role } from "@/lib/roles";

export const REQUEST_STATUSES = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "UNPAID",
  "PENDING",
  "PAID",
  "FAILED",
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type ProcessingStatus = "PENDING" | "PROCESSED";

export const PICKUP_TIME_SLOTS = [
  "09:00-12:00",
  "12:00-15:00",
  "15:00-18:00",
  "18:00-21:00",
] as const;

export type PickupTimeSlot = (typeof PICKUP_TIME_SLOTS)[number];

export const PICKUP_TIME_SLOT_LABELS: Record<PickupTimeSlot, string> = {
  "09:00-12:00": "09:00–12:00 (Morning)",
  "12:00-15:00": "12:00–15:00 (Midday)",
  "15:00-18:00": "15:00–18:00 (Afternoon)",
  "18:00-21:00": "18:00–21:00 (Evening)",
};

export interface RequestItem {
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  unitPricePerKgMinor: number;
  unitPricePerKgBdt: string;
  estimatedWeightGrams: number;
  estimatedWeightKg: string;
  estimatedLineFeeMinor: number;
  estimatedLineFeeBdt: string;
  actualWeightGrams: number | null;
  actualWeightKg: string | null;
  actualLineFeeMinor: number | null;
  actualLineFeeBdt: string | null;
  description: string | null;
  wasteImageUrl: string | null;
  processingStatus: ProcessingStatus;
}

export interface RequestSummary {
  id: string;
  requestNumber: string;
  areaName: string;
  areaCity: string;
  preferredPickupDate: string;
  preferredTimeSlot: PickupTimeSlot;
  scheduledPickupDate: string | null;
  scheduledTimeSlot: PickupTimeSlot | null;
  itemCount: number;
  categoryNames: string[];
  totalEstimatedWeightGrams: number;
  totalEstimatedWeightKg: string;
  estimatedFeeMinor: number;
  estimatedFeeBdt: string;
  totalActualWeightGrams: number | null;
  totalActualWeightKg: string | null;
  finalFeeMinor: number | null;
  finalFeeBdt: string | null;
  requestStatus: RequestStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface RecyclingRecordSummary {
  categoryId: string;
  actualWeightGrams: number;
  actualWeightKg: string;
  recyclableWeightGrams: number;
  recyclableWeightKg: string;
  nonRecyclableWeightGrams: number;
  nonRecyclableWeightKg: string;
  processingStatus: ProcessingStatus;
  recyclingCenterId: string | null;
  recyclingCenterName: string | null;
  notes: string | null;
  processedAt: string | null;
}

export interface RequestDetail extends RequestSummary {
  pickupAddress: string;
  instructions: string | null;
  customer: {
    name: string;
    email: string;
    phone: string | null;
  };
  operator: {
    name: string;
    phone: string | null;
    image: string | null;
  } | null;
  items: RequestItem[];
  collectedAt: string | null;
  collectionNotes: string | null;
  collectionProofUrl: string | null;
  rejectionReason: string | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  zeroFeeResolution: {
    decision: "WAIVED_FOR_RECYCLING" | "CANCEL_ZERO_FEE";
    reason: string;
    resolvedAt: string;
  } | null;
  statusHistory: {
    status: RequestStatus;
    changedByRole: string;
    note: string | null;
    at: string;
  }[];
  recyclingSummary: RecyclingRecordSummary[];
  activePaymentTranId: string | null;
  canCustomerCancel: boolean;
}

export interface CustomerOverview {
  totalRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedCollections: number;
  totalWasteCollectedGrams: number;
  totalWasteCollectedKg: string;
  totalAmountPaidMinor: number;
  totalAmountPaidBdt: string;
  statusDistribution: Record<RequestStatus, number>;
  recentRequests: RequestSummary[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  image: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRequestPayload {
  items: {
    categoryId: string;
    estimatedWeightKg: string;
    description?: string | null;
    wasteImageUrl?: string | null;
    wasteImagePublicId?: string | null;
  }[];
  areaId: string;
  pickupAddress: string;
  preferredPickupDate: string;
  preferredTimeSlot: PickupTimeSlot;
  instructions?: string | null;
}

function buildQuery(params: Record<string, string | number | undefined>) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") qs.set(k, String(v));
  }
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const customerApi = {
  getOverview: () =>
    apiFetch<{ overview: CustomerOverview }>("/api/v1/customer/overview"),
  listMyRequests: (params: {
    page?: number;
    pageSize?: number;
    search?: string;
    requestStatus?: RequestStatus | "";
    paymentStatus?: PaymentStatus | "";
    sortBy?: "createdAt" | "preferredPickupDate";
    sortOrder?: "asc" | "desc";
  }) =>
    apiFetch<PaginatedResponse<RequestSummary>>(
      `/api/v1/requests/my${buildQuery(params)}`
    ),
  getMyRequest: (id: string) =>
    apiFetch<{ request: RequestDetail }>(`/api/v1/requests/my/${id}`),
  createRequest: (body: CreateRequestPayload) =>
    apiFetch<{ request: RequestDetail }>("/api/v1/requests", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  cancelMyRequest: (id: string, reason?: string | null) =>
    apiFetch<{ request: RequestDetail }>(`/api/v1/requests/my/${id}/cancel`, {
      method: "PATCH",
      body: JSON.stringify({ reason: reason?.trim() || null }),
    }),
  getMyProfile: () => apiFetch<{ user: UserProfile }>("/api/v1/users/me"),
  updateMyProfile: (body: {
    name?: string;
    phone?: string | null;
    image?: string | null;
  }) =>
    apiFetch<{ user: UserProfile }>("/api/v1/users/me", {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
};
