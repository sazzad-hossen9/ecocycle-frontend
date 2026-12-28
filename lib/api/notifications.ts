"use client";

import { apiFetch } from "@/lib/api-client";
import type { PaginatedResponse } from "@/lib/api/master-data";

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  entityType: "COLLECTION_REQUEST" | "PAYMENT";
  entityId: string | null;
  actionUrl: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationListResponse
  extends PaginatedResponse<AppNotification> {
  unreadCount: number;
}

export const notificationsApi = {
  list: (params: { page?: number; pageSize?: number; isRead?: boolean } = {}) => {
    const qs = new URLSearchParams();
    if (params.page !== undefined) qs.set("page", String(params.page));
    if (params.pageSize !== undefined) qs.set("pageSize", String(params.pageSize));
    if (params.isRead !== undefined) qs.set("isRead", String(params.isRead));
    const str = qs.toString();
    return apiFetch<NotificationListResponse>(
      `/api/v1/notifications${str ? `?${str}` : ""}`
    );
  },
  getUnreadCount: () =>
    apiFetch<{ unreadCount: number }>("/api/v1/notifications/unread-count"),
  markRead: (id: string) =>
    apiFetch<{ notification: AppNotification; unreadCount: number }>(
      `/api/v1/notifications/${id}/read`,
      { method: "PATCH" }
    ),
  markAllRead: () =>
    apiFetch<{ updatedCount: number; unreadCount: number }>(
      "/api/v1/notifications/read-all",
      { method: "PATCH" }
    ),
};
