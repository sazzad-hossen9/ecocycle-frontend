"use client";

import { ChevronDown, LogOut, Recycle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { clearCachedAccessToken } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { isRole, ROLE_DASHBOARD_PATH, ROLE_LABEL } from "@/lib/roles";

export function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  const user = session?.user as
    | { name?: string; email?: string; role?: unknown }
    | undefined;
  const role = isRole(user?.role) ? user.role : null;
  const dashboardHref = role ? ROLE_DASHBOARD_PATH[role] : "/dashboard";

  const handleLogout = async () => {
    setMenuOpen(false);
    try {
      await authClient.signOut();
    } finally {
      clearCachedAccessToken();
      router.replace("/");
      router.refresh();
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-white/90 backdrop-blur">
      <nav
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-6"
        aria-label="Primary navigation"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-base font-semibold tracking-tight text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-white">
            <Recycle className="h-4 w-4" aria-hidden="true" />
          </span>
          EcoCycle
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {isPending ? (
            <div className="h-9 w-28 animate-pulse rounded-lg bg-[var(--muted)]" />
          ) : user ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              >
                Dashboard
              </Link>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border)] bg-white px-3 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                >
                  <span className="max-w-[120px] truncate">
                    {user.name ?? "Account"}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[var(--border)] bg-white p-2 shadow-lg">
                    <div className="border-b border-[var(--border)] px-3 py-2">
                      <p className="truncate text-sm font-medium text-[var(--foreground)]">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-[var(--muted-foreground)]">
                        {user.email}
                      </p>
                      {role && (
                        <p className="mt-1 text-xs font-medium text-[var(--primary)]">
                          {ROLE_LABEL[role]}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--danger)] hover:bg-[var(--danger-surface)]"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Register</Button>
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
