import { Badge } from "@/components/ui/badge";
import type { PaymentStatus, RequestStatus } from "@/lib/api/customer";
import { cn } from "@/lib/utils";

const REQUEST_STATUS_META: Record<
  RequestStatus,
  { label: string; className: string }
> = {
  REQUESTED: {
    label: "Requested",
    className: "bg-[#eaf1fd] text-[#1d4ed8]",
  },
  APPROVED: {
    label: "Approved",
    className: "bg-[#e3f4ec] text-[#0f5c41]",
  },
  SCHEDULED: {
    label: "Scheduled",
    className: "bg-[#e0f2fe] text-[#0369a1]",
  },
  COLLECTED: {
    label: "Collected",
    className: "bg-[#eef2ff] text-[#4338ca]",
  },
  AWAITING_PAYMENT: {
    label: "Awaiting payment",
    className: "bg-[#fef3c7] text-[#92400e]",
  },
  PAID: {
    label: "Paid",
    className: "bg-[#dcfce7] text-[#166534]",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-[#d1fae5] text-[#065f46]",
  },
  REJECTED: {
    label: "Rejected",
    className: "bg-[var(--danger-surface)] text-[var(--danger)]",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-[#f1f4f2] text-[#4b5d53]",
  },
};

const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  UNPAID: {
    label: "Unpaid",
    className: "bg-[#f1f4f2] text-[#4b5d53]",
  },
  PENDING: {
    label: "Pending",
    className: "bg-[#fef3c7] text-[#92400e]",
  },
  PAID: {
    label: "Paid",
    className: "bg-[#dcfce7] text-[#166534]",
  },
  FAILED: {
    label: "Failed",
    className: "bg-[var(--danger-surface)] text-[var(--danger)]",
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
          ? "bg-[#dcfce7] text-[#166534]"
          : "bg-[#fef3c7] text-[#92400e]",
        className
      )}
    >
      {mode === "LIVE" ? "Live" : "Sandbox"}
    </Badge>
  );
}
