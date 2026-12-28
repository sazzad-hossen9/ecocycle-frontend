import { Badge } from "@/components/ui/badge";
import type { PaymentStatus, RequestStatus } from "@/lib/api/customer";
import { cn } from "@/lib/utils";

/**
 * 3-color brand status hierarchy (Emerald, Warm Amber, Fresh Teal + Neutrals)
 * calibrated for strong legibility in both Light Mode and Dark Mode.
 */
const REQUEST_STATUS_META: Record<
  RequestStatus,
  { label: string; className: string }
> = {
  REQUESTED: {
    label: "Requested",
    className:
      "border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)]",
  },
  APPROVED: {
    label: "Approved",
    className: "bg-[var(--accent-soft)] text-[var(--accent-ink)]",
  },
  SCHEDULED: {
    label: "Scheduled",
    className:
      "border border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent-ink)]",
  },
  COLLECTED: {
    label: "Collected",
    className: "bg-[var(--muted)] text-[var(--primary)]",
  },
  AWAITING_PAYMENT: {
    label: "Awaiting payment",
    className: "bg-[var(--secondary-soft)] text-[var(--secondary-ink)]",
  },
  PAID: {
    label: "Paid",
    className:
      "border border-[var(--primary)]/35 bg-[var(--success-surface)] text-[var(--success)]",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-[var(--primary)] text-[var(--primary-foreground)]",
  },
  REJECTED: {
    label: "Rejected",
    className:
      "border border-[var(--danger)]/25 bg-[var(--danger-surface)] text-[var(--danger)]",
  },
  CANCELLED: {
    label: "Cancelled",
    className:
      "border border-[var(--border)] bg-[var(--muted)] text-[var(--muted-foreground)]",
  },
};

const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  UNPAID: {
    label: "Unpaid",
    className:
      "border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--muted-foreground)]",
  },
  PENDING: {
    label: "Pending",
    className: "bg-[var(--secondary-soft)] text-[var(--secondary-ink)]",
  },
  PAID: {
    label: "Paid",
    className: "bg-[var(--primary)] text-[var(--primary-foreground)]",
  },
  FAILED: {
    label: "Failed",
    className:
      "border border-[var(--danger)]/25 bg-[var(--danger-surface)] text-[var(--danger)]",
  },
};

export function RequestStatusBadge({
  status,
  className,
}: {
  status: RequestStatus;
  className?: string;
}) {
  const meta = REQUEST_STATUS_META[status];
  return (
    <Badge className={cn("whitespace-nowrap", meta.className, className)}>
      {meta.label}
    </Badge>
  );
}

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) {
  const meta = PAYMENT_STATUS_META[status];
  return (
    <Badge className={cn("whitespace-nowrap", meta.className, className)}>
      {meta.label}
    </Badge>
  );
}

export function getRequestStatusLabel(status: RequestStatus): string {
  return REQUEST_STATUS_META[status].label;
}

export function GatewayModeBadge({
  mode,
  className,
}: {
  mode: "SANDBOX" | "LIVE";
  className?: string;
}) {
  return (
    <Badge
      className={cn(
        "whitespace-nowrap",
        mode === "LIVE"
          ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
          : "bg-[var(--secondary-soft)] text-[var(--secondary-ink)]",
        className
      )}
    >
      {mode === "LIVE" ? "Live" : "Sandbox"}
    </Badge>
  );
}
