"use client";

import { authClient } from "@/lib/auth-client";

const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/+$/, "");

let cachedToken: string | null = null;
let cachedExpiresAtMs = 0;

function decodeJwtExpMs(token: string): number {
  try {
    const parts = token.split(".");
    const payloadPart = parts[1];
    if (!payloadPart) return 0;
    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const json = JSON.parse(atob(padded)) as { exp?: unknown };
    return typeof json.exp === "number" ? json.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

export function clearCachedAccessToken(): void {
  cachedToken = null;
  cachedExpiresAtMs = 0;
}

export async function getAccessToken(
  forceRefresh = false
): Promise<string | null> {
  const bufferMs = 30_000;
  if (
    !forceRefresh &&
    cachedToken &&
    cachedExpiresAtMs > Date.now() + bufferMs
  ) {
    return cachedToken;
  }

  try {
    const result = await authClient.token();
    const token = result?.data?.token;
    if (typeof token !== "string" || token.length === 0) {
      clearCachedAccessToken();
      return null;
    }

    cachedToken = token;
    cachedExpiresAtMs = decodeJwtExpMs(token);
    return token;
  } catch {
    clearCachedAccessToken();
    return null;
  }
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly requestId?: string;

  constructor(
    status: number,
    code: string,
    message: string,
    requestId?: string
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

export interface ApiFetchOptions extends RequestInit {
  /** Set true to call public endpoints without attaching a Bearer token. */
  skipAuth?: boolean;
  /**
   * Set true only when an endpoint also requires the Better Auth session cookie
   * (e.g. Admin Operator provisioning).
   */
  includeCredentials?: boolean;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const {
    skipAuth = false,
    includeCredentials = false,
    headers: initHeaders,
    ...rest
  } = options;

  const url = `${apiBaseUrl}${path.startsWith("/") ? path : `/${path}`}`;

  const doRequest = async (token: string | null) => {
    const headers = new Headers(initHeaders);
    headers.set("Accept", "application/json");
    if (rest.body && !(rest.body instanceof FormData) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    return fetch(url, {
      ...rest,
      headers,
      credentials: includeCredentials ? "include" : "same-origin",
      cache: "no-store",
    });
  };

  let token: string | null = null;
  if (!skipAuth) {
    token = await getAccessToken(false);
    if (!token) {
      throw new ApiError(
        401,
        "UNAUTHENTICATED",
        "Sign in required to access this resource."
      );
    }
  }

  let response = await doRequest(token);

  if (!skipAuth && response.status === 401) {
    const refreshed = await getAccessToken(true);
    if (refreshed && refreshed !== token) {
      response = await doRequest(refreshed);
    }
  }

  const body = (await response.json().catch(() => null)) as
    | { error?: { code?: string; message?: string; requestId?: string } }
    | null;

  if (!response.ok) {
    throw new ApiError(
      response.status,
      body?.error?.code ?? "REQUEST_FAILED",
      body?.error?.message ?? "Request failed. Please try again.",
      body?.error?.requestId
    );
  }

  return body as T;
}
