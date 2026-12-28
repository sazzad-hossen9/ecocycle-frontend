"use client";

import { ChevronDown, LogOut, Menu, Recycle, User, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { clearCachedAccessToken } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { isRole, ROLE_DASHBOARD_PATH, ROLE_LABEL } from "@/lib/roles";
import { cn } from "@/lib/utils";

const PUBLIC_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = session?.user as
    | { name?: string; email?: string; image?: string | null; role?: unknown }
    | undefined;
  const role = isRole(user?.role) ? user.role : null;
  const dashboardHref = role ? ROLE_DASHBOARD_PATH[role] : "/dashboard";

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    try {
      await authClient.signOut();
    } finally {
      clearCachedAccessToken();
      router.replace("/");
      router.refresh();
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-white/92 backdrop-blur-md">
      <nav
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-6"
        aria-label="Primary navigation"
      >
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2 text-base font-semibold tracking-tight text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-white">
            <Recycle className="h-4 w-4" aria-hidden="true" />
          </span>
          EcoCycle
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {PUBLIC_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
                  active
                    ? "bg-[var(--muted)] text-[var(--primary)]"
                    : "text-[var(--muted-foreground)] hover:bg-[var(--muted)]/70 hover:text-[var(--foreground)]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-2 md:flex">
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
                    <Link
                      href={
                        role === "CUSTOMER"
                          ? "/dashboard/profile"
                          : role === "OPERATOR"
                            ? "/operator/profile"
                            : dashboardHref
                      }
                      onClick={() => setMenuOpen(false)}
                      className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--foreground)] hover:bg-[var(--muted)]"
                    >
                      <User className="h-4 w-4" aria-hidden="true" />
                      {role === "CUSTOMER" || role === "OPERATOR"
                        ? "Profile"
                        : "Profile & Dashboard"}
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--danger)] hover:bg-[var(--danger-surface)]"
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

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          className="rounded-lg p-2 text-[var(--foreground)] hover:bg-[var(--muted)] md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t border-[var(--border)] bg-white px-5 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {PUBLIC_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-medium",
                    active
                      ? "bg-[var(--muted)] text-[var(--primary)]"
                      : "text-[var(--foreground)] hover:bg-[var(--muted)]/60"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-4 flex flex-col gap-2 border-t border-[var(--border)] pt-4">
            {user ? (
              <>
                <div className="px-3 pb-1">
                  <p className="truncate text-sm font-medium text-[var(--foreground)]">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-[var(--muted-foreground)]">
                    {user.email}
                  </p>
                </div>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                >
                  <Button variant="outline" className="w-full justify-start">
                    Dashboard
                  </Button>
                </Link>
                {(role === "CUSTOMER" || role === "OPERATOR") && (
                  <Link
                    href={
                      role === "CUSTOMER"
                        ? "/dashboard/profile"
                        : "/operator/profile"
                    }
                    onClick={() => setMobileOpen(false)}
                  >
                    <Button variant="ghost" className="w-full justify-start">
                      <User className="h-4 w-4" aria-hidden="true" />
                      Profile
                    </Button>
                  </Link>
                )}
                <Button
                  variant="ghost"
                  className="w-full justify-start text-[var(--danger)] hover:bg-[var(--danger-surface)]"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </Button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Login
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full">Register</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
