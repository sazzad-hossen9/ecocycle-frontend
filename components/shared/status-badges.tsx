import { Badge } from "@/components/ui/badge";
import type { PaymentStatus, RequestStatus } from "@/lib/api/customer";
import { cn } from "@/lib/utils";

/**
 * Disciplined 3-color status hierarchy (Hero Green, Neutral Surface, Deep Ink).
 * Only destructive failure states use the restrained danger token.
 */
const REQUEST_STATUS_META: Record<
  RequestStatus,
  { label: string; className: string }
> = {
  REQUESTED: {
    label: "Requested",
    className: "border border-[var(--border-strong)] bg-white text-[var(--foreground)]",
  },
  APPROVED: {
    label: "Approved",
    className: "border border-[var(--primary)]/25 bg-[var(--muted)] text-[var(--primary)]",
  },
  SCHEDULED: {
    label: "Scheduled",
    className: "border border-[var(--primary)]/45 bg-white text-[var(--primary)]",
  },
  COLLECTED: {
    label: "Collected",
    className: "bg-[#d6ebe0] text-[#0a4a31]",
  },
  AWAITING_PAYMENT: {
    label: "Awaiting payment",
    className: "bg-[var(--foreground)] text-white",
  },
  PAID: {
    label: "Paid",
    className: "border border-[var(--primary)]/35 bg-[#e1f1e9] text-[#095437]",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-[var(--primary)] text-[var(--primary-foreground)]",
  },
  REJECTED: {
    label: "Rejected",
    className: "border border-[var(--danger)]/25 bg-[var(--danger-surface)] text-[var(--danger)]",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "border border-[var(--border)] bg-[#eef2ef] text-[var(--muted-foreground)]",
  },
};

const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  UNPAID: {
    label: "Unpaid",
    className: "border border-[var(--border-strong)] bg-white text-[var(--muted-foreground)]",
  },
  PENDING: {
    label: "Pending",
    className: "bg-[var(--foreground)] text-white",
  },
  PAID: {
    label: "Paid",
    className: "bg-[var(--primary)] text-[var(--primary-foreground)]",
  },
  FAILED: {
    label: "Failed",
    className: "border border-[var(--danger)]/25 bg-[var(--danger-surface)] text-[var(--danger)]",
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
          : "border border-[var(--border-strong)] bg-[var(--muted)] text-[var(--foreground)]",
        className
      )}
    >
      {mode === "LIVE" ? "Live" : "Sandbox"}
    </Badge>
  );
}
