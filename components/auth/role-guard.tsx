"use client";

import { Loader2, LogOut } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ApiError,
  apiFetch,
  clearCachedAccessToken,
} from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { ROLE_DASHBOARD_PATH, ROLE_LABEL, type Role } from "@/lib/roles";

export interface VerifiedUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  image: string | null;
  role: Role;
  isActive: boolean;
}

interface RoleGuardProps {
  allowedRoles: Role[];
  title: string;
  subtitle: string;
}

/**
 * Verifies the user against GET /api/v1/auth/me using the RS256 Bearer JWT.
 * Backend Express middleware remains the authoritative security boundary.
 */
export function RoleGuardPlaceholder({
  allowedRoles,
  title,
  subtitle,
}: RoleGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<VerifiedUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [disabledMessage, setDisabledMessage] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;

    apiFetch<{ user: VerifiedUser }>("/api/v1/auth/me")
      .then((res) => {
        if (!active) return;
        const verified = res.user;
        if (!allowedRoles.includes(verified.role)) {
          router.replace("/forbidden");
          return;
        }
        setUser(verified);
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof ApiError && error.code === "ACCOUNT_DISABLED") {
          setDisabledMessage(error.message);
          setLoading(false);
          return;
        }
        clearCachedAccessToken();
        const redirectTarget = encodeURIComponent(pathname || "/");
        router.replace(`/login?redirect=${redirectTarget}`);
      });

    return () => {
      active = false;
    };
  }, [allowedRoles, pathname, router]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await authClient.signOut();
    } finally {
      clearCachedAccessToken();
      router.replace("/login");
      router.refresh();
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-6">
        <div className="flex items-center gap-3 text-sm text-[var(--muted-foreground)]">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Verifying your session...
        </div>
      </main>
    );
  }

  if (disabledMessage) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-6">
        <Card className="w-full max-w-md space-y-4 p-8">
          <h1 className="text-xl font-semibold text-[var(--danger)]">
            Account disabled
          </h1>
          <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
            {disabledMessage}
          </p>
          <Button onClick={handleSignOut} disabled={signingOut}>
            Sign out
          </Button>
        </Card>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <Card className="space-y-6 p-8 sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-[var(--primary)]">
              {ROLE_LABEL[user.role]} area
            </p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {title}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-[var(--muted-foreground)]">
              {subtitle}
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {signingOut ? "Signing out..." : "Sign out"}
          </Button>
        </div>

        <dl className="grid gap-4 rounded-xl bg-[var(--muted)] p-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[var(--muted-foreground)]">Name</dt>
            <dd className="mt-1 font-medium text-[var(--foreground)]">
              {user.name}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--muted-foreground)]">Email</dt>
            <dd className="mt-1 font-medium text-[var(--foreground)]">
              {user.email}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--muted-foreground)]">Verified role</dt>
            <dd className="mt-1 font-medium text-[var(--foreground)]">
              {user.role}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--muted-foreground)]">Home route</dt>
            <dd className="mt-1 font-medium text-[var(--foreground)]">
              {ROLE_DASHBOARD_PATH[user.role]}
            </dd>
          </div>
        </dl>
      </Card>
    </main>
  );
}
