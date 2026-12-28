"use client";

import { apiFetch } from "@/lib/api-client";

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export type UploadFolder = "categories" | "profiles" | "waste" | "proofs";

export interface UploadedImage {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
}

export async function uploadImage(
  file: File,
  folder: UploadFolder
): Promise<{ image: UploadedImage }> {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("folder", folder);
  return apiFetch<{ image: UploadedImage }>("/api/v1/uploads/image", {
    method: "POST",
    body: formData,
  });
}

export interface WasteCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  acceptedExamples: string[];
  imageUrl: string;
  imagePublicId: string | null;
  pricePerKgMinor: number;
  pricePerKgBdt: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceArea {
  id: string;
  name: string;
  city: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RecyclingCenter {
  id: string;
  name: string;
  city: string;
  address: string;
  acceptedCategoryIds: string[];
  contactPhone: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OperatorAccount {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  image: string | null;
  role: "OPERATOR";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OperatorAssignedRequestSnippet {
  id: string;
  requestNumber: string;
  customerName: string;
  areaName: string;
  preferredPickupDate: string;
  requestStatus: string;
  paymentStatus: string;
  totalActualWeightKg: string | null;
}

export interface OperatorStats {
  assignedRequests: number;
  completedRequests: number;
  totalCollectedGrams: number;
  totalCollectedKg: string;
  recentAssignedRequests: OperatorAssignedRequestSnippet[];
}

function buildQuery(params: Record<string, string | number | boolean | undefined>) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") qs.set(k, String(v));
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}

export const adminCategoriesApi = {
  list: (params: {
    page?: number;
    pageSize?: number;
    search?: string;
    isActive?: boolean;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
  }) =>
    apiFetch<PaginatedResponse<WasteCategory>>(
      `/api/v1/admin/categories${buildQuery(params)}`
    ),
  create: (body: {
    name: string;
    description: string;
    acceptedExamples: string[];
    imageUrl: string;
    imagePublicId: string | null;
    pricePerKgMinor: number;
    isActive: boolean;
  }) =>
    apiFetch<{ category: WasteCategory }>("/api/v1/admin/categories", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  update: (
    id: string,
    body: Partial<{
      name: string;
      description: string;
      acceptedExamples: string[];
      imageUrl: string;
      imagePublicId: string | null;
      pricePerKgMinor: number;
      isActive: boolean;
    }>
  ) =>
    apiFetch<{ category: WasteCategory }>(`/api/v1/admin/categories/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  remove: (id: string) =>
    apiFetch<{ deleted: boolean }>(`/api/v1/admin/categories/${id}`, {
      method: "DELETE",
    }),
};

export const adminAreasApi = {
  list: (params: {
    page?: number;
    pageSize?: number;
    search?: string;
    isActive?: boolean;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
  }) =>
    apiFetch<PaginatedResponse<ServiceArea>>(
      `/api/v1/admin/areas${buildQuery(params)}`
    ),
  create: (body: {
    name: string;
    city: string;
    description: string;
    isActive: boolean;
  }) =>
    apiFetch<{ area: ServiceArea }>("/api/v1/admin/areas", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  update: (
    id: string,
    body: Partial<{
      name: string;
      city: string;
      description: string;
      isActive: boolean;
    }>
  ) =>
    apiFetch<{ area: ServiceArea }>(`/api/v1/admin/areas/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  remove: (id: string) =>
    apiFetch<{ deleted: boolean }>(`/api/v1/admin/areas/${id}`, {
      method: "DELETE",
    }),
};

export const adminRecyclingCentersApi = {
  list: (params: {
    page?: number;
    pageSize?: number;
    search?: string;
    isActive?: boolean;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
  }) =>
    apiFetch<PaginatedResponse<RecyclingCenter>>(
      `/api/v1/admin/recycling-centers${buildQuery(params)}`
    ),
  create: (body: {
    name: string;
    city: string;
    address: string;
    acceptedCategoryIds: string[];
    contactPhone: string | null;
    isActive: boolean;
  }) =>
    apiFetch<{ center: RecyclingCenter }>("/api/v1/admin/recycling-centers", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  update: (
    id: string,
    body: Partial<{
      name: string;
      city: string;
      address: string;
      acceptedCategoryIds: string[];
      contactPhone: string | null;
      isActive: boolean;
    }>
  ) =>
    apiFetch<{ center: RecyclingCenter }>(
      `/api/v1/admin/recycling-centers/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify(body),
      }
    ),
  remove: (id: string) =>
    apiFetch<{ deleted: boolean }>(`/api/v1/admin/recycling-centers/${id}`, {
      method: "DELETE",
    }),
};

export const adminOperatorsApi = {
  list: (params: {
    page?: number;
    pageSize?: number;
    search?: string;
    isActive?: boolean;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
  }) =>
    apiFetch<PaginatedResponse<OperatorAccount>>(
      `/api/v1/admin/operators${buildQuery(params)}`
    ),
  getDetails: (id: string) =>
    apiFetch<{ operator: OperatorAccount; stats: OperatorStats }>(
      `/api/v1/admin/operators/${id}`
    ),
  create: (body: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) =>
    apiFetch<{ operator: OperatorAccount }>("/api/v1/admin/operators", {
      method: "POST",
      includeCredentials: true, // forwards genuine Better Auth Admin session cookie
      body: JSON.stringify(body),
    }),
  update: (
    id: string,
    body: Partial<{
      name: string;
      phone: string | null;
      isActive: boolean;
    }>
  ) =>
    apiFetch<{ operator: OperatorAccount }>(`/api/v1/admin/operators/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  remove: (id: string) =>
    apiFetch<{ deleted: boolean }>(`/api/v1/admin/operators/${id}`, {
      method: "DELETE",
    }),
};
