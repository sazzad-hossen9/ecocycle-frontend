"use client";

import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  notificationsApi,
  type AppNotification,
} from "@/lib/api/notifications";
import { cn } from "@/lib/utils";

function formatRelative(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "Asia/Dhaka",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function NotificationBell() {
  const pathname = usePathname();
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshUnread = useCallback(async () => {
    try {
      const res = await notificationsApi.getUnreadCount();
      setUnreadCount(res.unreadCount);
    } catch {
      // Quietly keep previous unread count if background check fails.
    }
  }, []);

  const loadList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await notificationsApi.list({ page: 1, pageSize: 12 });
      setItems(res.data);
      setUnreadCount(res.unreadCount);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Could not load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    notificationsApi
      .getUnreadCount()
      .then((res) => {
        if (active) setUnreadCount(res.unreadCount);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    const onFocus = () => {
      void refreshUnread();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refreshUnread]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onMouseDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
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

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      void loadList();
    }
  };

  const handleItemClick = async (item: AppNotification) => {
    if (!item.isRead) {
      try {
        const res = await notificationsApi.markRead(item.id);
        setItems((prev) =>
          prev.map((row) => (row.id === item.id ? res.notification : row))
        );
        setUnreadCount(res.unreadCount);
      } catch {
        // Navigate safely even if mark-read hits a transient error.
      }
    }
    setOpen(false);
    if (item.actionUrl && item.actionUrl.startsWith("/")) {
      router.push(item.actionUrl);
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0 || markingAll) return;
    setMarkingAll(true);
    try {
      await notificationsApi.markAllRead();
      setItems((prev) =>
        prev.map((row) => ({
          ...row,
          isRead: true,
          readAt: row.readAt ?? new Date().toISOString(),
        }))
      );
      setUnreadCount(0);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not mark notifications as read."
      );
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount} unread)`
            : "Notifications"
        }
        aria-expanded={open}
        aria-haspopup="menu"
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:bg-[var(--muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--secondary)] px-1 text-[10px] font-bold leading-none text-[var(--secondary-foreground)] tabular-nums"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Recent notifications"
          className="fixed right-3 top-16 z-50 w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xl dark:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.75)] lg:absolute lg:right-0 lg:top-11"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">
                Notifications
              </p>
              <p className="text-xs text-[var(--muted-foreground)]">
                {unreadCount} unread
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              disabled={unreadCount === 0 || markingAll}
              onClick={() => void handleMarkAllRead()}
              className="h-8 gap-1 px-2 text-xs"
            >
              {markingAll ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Mark all read
            </Button>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 px-4 py-10 text-xs text-[var(--muted-foreground)]">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Loading notifications...
              </div>
            ) : error ? (
              <div className="space-y-2 px-4 py-8 text-center">
                <p className="text-xs font-medium text-[var(--danger)]">
                  {error}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void loadList()}
                >
                  Retry
                </Button>
              </div>
            ) : items.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-sm font-medium text-[var(--foreground)]">
                  All caught up
                </p>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  Updates for pickups, payments, and recycling will appear here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void handleItemClick(item)}
                      className={cn(
                        "flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-[var(--muted)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--ring)]",
                        !item.isRead && "bg-[var(--muted)]/30"
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                          item.isRead
                            ? "bg-transparent"
                            : "bg-[var(--primary)]"
                        )}
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p
                          className={cn(
                            "text-xs leading-snug text-[var(--foreground)]",
                            !item.isRead ? "font-semibold" : "font-medium"
                          )}
                        >
                          {item.title}
                        </p>
                        <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                          {item.message}
                        </p>
                        <p className="text-[11px] tabular-nums text-[var(--muted-foreground)]">
                          {formatRelative(item.createdAt)}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
