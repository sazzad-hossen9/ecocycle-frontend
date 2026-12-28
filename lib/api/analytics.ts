"use client";

import { apiFetch } from "@/lib/api-client";
import type { RequestStatus } from "@/lib/api/customer";

export interface AdminAnalyticsOverview {
  months: number;
  kpis: {
    totalCustomers: number;
    totalOperators: number;
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedRequests: number;
    totalWasteCollectedGrams: number;
    totalWasteCollectedKg: string;
    totalRecycledWasteGrams: number;
    totalRecycledWasteKg: string;
    totalNonRecycledWasteGrams: number;
    totalNonRecycledWasteKg: string;
    actualRevenueMinor: number;
    actualRevenueBdt: string;
    actualPaidCount: number;
    sandboxPaidMinor: number;
    sandboxPaidBdt: string;
    sandboxPaidCount: number;
    zeroFeeWaivedRequestCount: number;
  };
  monthlyCollections: {
    month: string;
    label: string;
    requestCount: number;
    collectedWeightGrams: number;
    collectedWeightKg: string;
  }[];
  monthlyRevenue: {
    month: string;
    label: string;
    revenueMinor: number;
    revenueBdt: string;
    paidCount: number;
  }[];
  wasteByCategory: {
    categoryId: string;
    categoryName: string;
    collectedWeightGrams: number;
    collectedWeightKg: string;
    itemCount: number;
  }[];
  recyclingSplit: {
    recyclableWeightGrams: number;
    recyclableWeightKg: string;
    nonRecyclableWeightGrams: number;
    nonRecyclableWeightKg: string;
    recyclingRatePercent: number;
  };
  statusDistribution: {
    status: RequestStatus;
    count: number;
  }[];
  areaStats: {
    areaId: string;
    areaName: string;
    areaCity: string;
    requestCount: number;
    collectedWeightGrams: number;
    collectedWeightKg: string;
  }[];
  centerPerformance: {
    recyclingCenterId: string;
    recyclingCenterName: string;
    processedRecords: number;
    actualWeightGrams: number;
    actualWeightKg: string;
    recyclableWeightGrams: number;
    recyclableWeightKg: string;
    nonRecyclableWeightGrams: number;
    nonRecyclableWeightKg: string;
    recyclingRatePercent: number;
  }[];
}

export const adminAnalyticsApi = {
  getOverview: (months: 6 | 12 = 6) =>
    apiFetch<{ overview: AdminAnalyticsOverview }>(
      `/api/v1/admin/analytics/overview?months=${months}`
    ),
};
