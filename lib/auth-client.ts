"use client";

import { adminClient, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { ac, roles } from "@/lib/permissions";

const authBaseUrl =
  process.env.NEXT_PUBLIC_AUTH_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:5000";

export const authClient = createAuthClient({
  baseURL: authBaseUrl,
  basePath: "/api/auth",
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    adminClient({
      ac,
      roles,
    }),
    jwtClient(),
  ],
});
