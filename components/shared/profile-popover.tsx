"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  UserCircle2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/badge";
import {
  ROLE_DASHBOARD_PATH,
  ROLE_LABEL,
  type Role,
} from "@/lib/roles";
import { cn } from "@/lib/utils";

export interface PopoverUser {
  id?: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
}

export function getProfilePath(role: Role): string {
  if (role === "ADMIN") return "/admin/profile";
  if (role === "OPERATOR") return "/operator/profile";
  return "/dashboard/profile";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  const last = parts[parts.length - 1];
  if (!first) return "EC";
  if (parts.length === 1 || !last) return first.slice(0, 2).toUpperCase();
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

export function UserAvatar({
  name,
  image,
  size = "sm",
  className,
}: {
  name: string;
  image?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const dims =
    size === "lg"
      ? "h-24 w-24 text-2xl"
      : size === "md"
        ? "h-11 w-11 text-sm"
        : "h-8 w-8 text-xs";

  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt={name}
        referrerPolicy="no-referrer"
        className={cn(
          "shrink-0 rounded-full border border-[var(--border)] bg-[var(--muted)] object-cover",
          dims,
          className
        )}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] font-bold text-white",
        dims,
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}

export function ProfilePopover({
  user,
  onSignOut,
  signingOut = false,
  compact = false,
}: {
  user: PopoverUser;
  onSignOut: () => void;
  signingOut?: boolean;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onMouseDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [open]);

  const dashboardHref = ROLE_DASHBOARD_PATH[user.role];
  const profileHref = getProfilePath(user.role);
  const roleBadgeVariant =
    user.role === "ADMIN"
      ? "amber"
      : user.role === "OPERATOR"
        ? "teal"
        : "active";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open profile menu"
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] transition-colors hover:border-[var(--primary)] hover:bg-[var(--muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
          compact ? "p-0.5 pr-1.5" : "h-10 pl-1 pr-3"
        )}
      >
        <UserAvatar name={user.name} image={user.image} size="sm" />
        {!compact && (
          <span className="hidden max-w-[120px] truncate text-sm font-semibold text-[var(--foreground)] sm:inline">
            {user.name}
          </span>
        )}
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-[var(--muted-foreground)] transition-transform duration-150",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={
              prefersReduced ? false : { opacity: 0, y: 8, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }
            }
            transition={{ duration: prefersReduced ? 0 : 0.16, ease: "easeOut" }}
            className="absolute right-0 z-50 mt-2.5 w-72 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[0_18px_48px_-14px_rgba(8,13,11,0.32)]"
          >
            <div className="flex items-center gap-3 rounded-xl bg-[var(--background)] p-3">
              <UserAvatar name={user.name} image={user.image} size="md" />
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="truncate text-sm font-bold text-[var(--foreground)]">
                  {user.name}
                </p>
                <p className="truncate text-xs text-[var(--muted-foreground)]">
                  {user.email}
                </p>
                <Badge variant={roleBadgeVariant} className="mt-1">
                  {ROLE_LABEL[user.role]}
                </Badge>
              </div>
            </div>

            <div className="mt-2.5 space-y-0.5">
              <Link
                href={dashboardHref}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]"
              >
                <LayoutDashboard
                  className="h-4 w-4 text-[var(--primary)]"
                  aria-hidden="true"
                />
                Dashboard
              </Link>
              <Link
                href={profileHref}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]"
              >
                <UserCircle2
                  className="h-4 w-4 text-[var(--accent)]"
                  aria-hidden="true"
                />
                Profile &amp; photo
              </Link>
              <Link
                href={dashboardHref}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]"
              >
                <Bell
                  className="h-4 w-4 text-[var(--secondary)]"
                  aria-hidden="true"
                />
                Notifications
              </Link>
            </div>

            <div className="my-2.5 border-t border-[var(--border)] pt-2.5">
              <ThemeToggle variant="row" />
            </div>

            <button
              type="button"
              role="menuitem"
              disabled={signingOut}
              onClick={() => {
                setOpen(false);
                onSignOut();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-[var(--danger)] transition-colors hover:bg-[var(--danger-surface)] disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
