"use client";

import {
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  PlusCircle,
  Recycle,
  Sparkles,
  UserCircle2,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { NotificationBell } from "@/components/dashboard/notification-bell";
import {
  ProfilePopover,
  UserAvatar,
} from "@/components/shared/profile-popover";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ApiError,
  apiFetch,
  clearCachedAccessToken,
} from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import type { Role } from "@/lib/roles";
import { cn } from "@/lib/utils";

interface VerifiedCustomer {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
}

const CUSTOMER_NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  {
    href: "/dashboard/request-pickup",
    label: "Request pickup",
    icon: PlusCircle,
    exact: false,
  },
  {
    href: "/dashboard/requests",
    label: "My requests",
    icon: ClipboardList,
    exact: false,
  },
  {
    href: "/dashboard/payments",
    label: "Payment history",
    icon: CreditCard,
    exact: false,
  },
  {
    href: "/dashboard/ai-assistant",
    label: "AI assistant",
    icon: Sparkles,
    exact: false,
  },
  {
    href: "/dashboard/profile",
    label: "Profile",
    icon: UserCircle2,
    exact: false,
  },
];

export function CustomerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [customer, setCustomer] = useState<VerifiedCustomer | null>(null);
  const [loading, setLoading] = useState(true);
  const [disabledMessage, setDisabledMessage] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<{ user: VerifiedCustomer }>("/api/v1/auth/me")
      .then((res) => {
        if (!active) return;
        if (res.user.role !== "CUSTOMER") {
          router.replace("/forbidden");
          return;
        }
        setCustomer(res.user);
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
        router.replace(
          `/login?redirect=${encodeURIComponent(pathname || "/dashboard")}`
        );
      });

    return () => {
      active = false;
    };
  }, [pathname, router]);

  useEffect(() => {
    const onProfileUpdated = (e: Event) => {
      const detail = (e as CustomEvent<VerifiedCustomer>).detail;
      if (detail && detail.role === "CUSTOMER") {
        setCustomer((prev) => (prev ? { ...prev, ...detail } : detail));
      }
    };
    window.addEventListener("ecocycle:profile-updated", onProfileUpdated);
    return () =>
      window.removeEventListener("ecocycle:profile-updated", onProfileUpdated);
  }, []);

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
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-6">
        <div className="flex items-center gap-3 text-sm text-[var(--muted-foreground)]">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Verifying Customer access...
        </div>
      </div>
    );
  }

  if (disabledMessage) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-6">
        <Card className="w-full max-w-md space-y-4 p-8">
          <h1 className="text-xl font-semibold text-[var(--danger)]">
            Account disabled
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            {disabledMessage}
          </p>
          <Button onClick={handleSignOut} disabled={signingOut}>
            Sign out
          </Button>
        </Card>
      </main>
    );
  }

  if (!customer) return null;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between border-r border-white/10 bg-[var(--sidebar-bg)] px-4 py-6 text-[#e8f2ec]">
      <div className="space-y-8">
        <div className="flex items-center justify-between px-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#22c55e]/20 text-[#4ade80]">
              <Recycle className="h-4 w-4" aria-hidden="true" />
            </span>
            EcoCycle
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1 text-white/80 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="space-y-1" aria-label="Customer navigation">
          {CUSTOMER_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80",
                  active
                    ? "bg-[#22c55e]/20 text-white"
                    : "text-[#c4dbd0] hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-white/15 pt-4">
        <Link
          href="/dashboard/profile"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-white/10"
        >
          <UserAvatar name={customer.name} image={customer.image} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {customer.name}
            </p>
            <p className="truncate text-xs text-[#a8c8b7]">{customer.email}</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#e8f2ec] hover:bg-white/10 disabled:opacity-60"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {signingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--background)] lg:flex">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Customer navigation"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-64">{sidebarContent}</div>
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="rounded-lg p-2 text-[var(--foreground)] hover:bg-[var(--muted)]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <span className="text-sm font-semibold text-[var(--foreground)]">
            EcoCycle Customer
          </span>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <NotificationBell />
          </div>
        </header>

        <header className="sticky top-0 z-20 hidden h-15 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/95 px-8 backdrop-blur lg:flex">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
            Customer Portal
          </span>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <NotificationBell />
            <ProfilePopover
              user={customer}
              onSignOut={() => void handleSignOut()}
              signingOut={signingOut}
            />
          </div>
        </header>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
