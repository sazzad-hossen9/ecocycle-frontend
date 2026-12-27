"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { apiFetch, clearCachedAccessToken } from "@/lib/api-client";
import { isRole, ROLE_DASHBOARD_PATH, type Role } from "@/lib/roles";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    clearCachedAccessToken();

    apiFetch<{ user: { role: Role } }>("/api/v1/auth/me")
      .then((res) => {
        if (!active) return;
        const target = isRole(res.user?.role)
          ? ROLE_DASHBOARD_PATH[res.user.role]
          : "/dashboard";
        router.replace(target);
        router.refresh();
      })
      .catch(() => {
        if (!active) return;
        router.replace("/login");
      });

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-6">
      <div className="flex items-center gap-3 text-sm text-[var(--muted-foreground)]">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Completing sign-in...
      </div>
    </main>
  );
}
