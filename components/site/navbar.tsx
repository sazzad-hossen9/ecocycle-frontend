"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { EcoCycleLogo } from "@/components/shared/ecocycle-logo";
import {
  getProfilePath,
  ProfilePopover,
  UserAvatar,
} from "@/components/shared/profile-popover";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { apiFetch, clearCachedAccessToken } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { isRole, ROLE_DASHBOARD_PATH, ROLE_LABEL, type Role } from "@/lib/roles";
import { cn } from "@/lib/utils";

const PUBLIC_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
];

interface LiveProfile {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const { data: session, isPending } = authClient.useSession();
  const [liveUser, setLiveUser] = useState<LiveProfile | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const sessionUser = session?.user as
    | { id?: string; name?: string; email?: string; image?: string | null; role?: unknown }
    | undefined;

  useEffect(() => {
    if (!sessionUser?.id) return;
    let active = true;
    apiFetch<{ user: LiveProfile }>("/api/v1/auth/me")
      .then((res) => {
        if (active && isRole(res.user?.role)) {
          setLiveUser(res.user);
        }
      })
      .catch(() => {
        // Fall back to session cookie user if token exchange is briefly unavailable.
      });
    return () => {
      active = false;
    };
  }, [sessionUser?.id]);

  useEffect(() => {
    const onUpdate = (e: Event) => {
      const detail = (e as CustomEvent<LiveProfile>).detail;
      if (detail && isRole(detail.role)) {
        setLiveUser(detail);
      }
    };
    window.addEventListener("ecocycle:profile-updated", onUpdate);
    return () =>
      window.removeEventListener("ecocycle:profile-updated", onUpdate);
  }, []);

  const scopedLiveUser =
    sessionUser?.id && liveUser?.id === sessionUser.id ? liveUser : null;

  const role: Role | null = scopedLiveUser?.role
    ? scopedLiveUser.role
    : isRole(sessionUser?.role)
      ? sessionUser.role
      : null;

  const user: LiveProfile | null =
    scopedLiveUser ??
    (sessionUser && role
      ? {
          id: sessionUser.id ?? "",
          name: sessionUser.name ?? "Account",
          email: sessionUser.email ?? "",
          image: sessionUser.image ?? null,
          role,
        }
      : null);

  const dashboardHref = user ? ROLE_DASHBOARD_PATH[user.role] : "/dashboard";

  const handleLogout = async () => {
    setSigningOut(true);
    setMobileOpen(false);
    try {
      await authClient.signOut();
    } finally {
      setLiveUser(null);
      clearCachedAccessToken();
      setSigningOut(false);
      router.replace("/");
      router.refresh();
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/92 backdrop-blur-md">
      <nav
        className="mx-auto flex h-17 max-w-6xl items-center justify-between gap-4 px-5 sm:px-6"
        aria-label="Primary navigation"
      >
        <Link
          href="/"
          aria-label="EcoCycle Home"
          className="inline-flex shrink-0 items-center rounded-xl transition-transform duration-150 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
        >
          <EcoCycleLogo size="md" />
        </Link>

        <div className="hidden items-center gap-1 rounded-full border border-[var(--border)]/70 bg-[var(--background)]/75 p-1 lg:flex">
          {PUBLIC_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative whitespace-nowrap rounded-full px-4 py-1.5 text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
                  active
                    ? "text-[var(--primary)]"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{
                      type: "spring",
                      stiffness: prefersReduced ? 999 : 420,
                      damping: 34,
                    }}
                    className="absolute inset-0 rounded-full border border-[var(--border)] bg-[var(--surface)] shadow-xs"
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <ThemeToggle />
          {isPending ? (
            <div className="h-9 w-28 animate-pulse rounded-xl bg-[var(--muted)]" />
          ) : user ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex h-10 items-center whitespace-nowrap rounded-xl px-3.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]"
              >
                Dashboard
              </Link>
              <ProfilePopover
                user={user}
                onSignOut={() => void handleLogout()}
                signingOut={signingOut}
              />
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

        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileOpen}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--foreground)] hover:bg-[var(--muted)]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      <AnimatePresence initial={false}>
      {mobileOpen && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
          transition={{ duration: prefersReduced ? 0 : 0.22, ease: "easeOut" }}
          className="overflow-hidden border-t border-[var(--border)] bg-[var(--surface)] px-5 lg:hidden"
        >
          <div className="py-4">
          <div className="flex flex-col gap-1">
            {PUBLIC_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-3.5 py-2.5 text-[15px] font-semibold",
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

          <div className="mt-4 flex flex-col gap-2.5 border-t border-[var(--border)] pt-4">
            <ThemeToggle variant="row" />
            {user ? (
              <>
                <div className="flex items-center gap-3 rounded-xl bg-[var(--background)] p-3">
                  <UserAvatar name={user.name} image={user.image} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[var(--foreground)]">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-[var(--muted-foreground)]">
                      {user.email} &middot; {ROLE_LABEL[user.role]}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Button variant="outline" size="sm" className="w-full">
                      Dashboard
                    </Button>
                  </Link>
                  <Link
                    href={getProfilePath(user.role)}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Button variant="outline" size="sm" className="w-full">
                      Profile
                    </Button>
                  </Link>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-center text-[var(--danger)] hover:bg-[var(--danger-surface)]"
                  onClick={() => void handleLogout()}
                  disabled={signingOut}
                >
                  {signingOut ? "Signing out..." : "Sign out"}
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
        </motion.div>
      )}
      </AnimatePresence>
    </header>
  );
}
