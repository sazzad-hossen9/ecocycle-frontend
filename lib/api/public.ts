import { apiFetch } from "@/lib/api-client";

export interface PublicCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  acceptedExamples: string[];
  imageUrl: string;
  pricePerKgMinor: number;
  pricePerKgBdt: string;
}

export interface PublicArea {
  id: string;
  name: string;
  city: string;
  description: string;
}

export interface PublicRecyclingCenter {
  id: string;
  name: string;
  city: string;
  address: string;
  acceptedCategoryIds: string[];
}

export interface ChatMessage {
  role: "user" | "model";
  content: string;
}

export const publicCatalogApi = {
  getCategories: () =>
    apiFetch<{ data: PublicCategory[] }>("/api/v1/categories/public", {
      skipAuth: true,
    }),
  getAreas: () =>
    apiFetch<{ data: PublicArea[] }>("/api/v1/areas/public", {
      skipAuth: true,
    }),
  getRecyclingCenters: () =>
    apiFetch<{ data: PublicRecyclingCenter[] }>(
      "/api/v1/recycling-centers/public",
      {
        skipAuth: true,
      }
    ),
  getAiStatus: () =>
    apiFetch<{ configured: boolean }>("/api/v1/ai/status", {
      skipAuth: true,
    }),
  sendChat: async (messages: ChatMessage[]) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30_000);
    try {
      return await apiFetch<{ message: string }>("/api/v1/ai/chat", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ messages }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutId);
    }
  },
};
