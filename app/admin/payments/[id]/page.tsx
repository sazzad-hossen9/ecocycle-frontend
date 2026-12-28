"use client";

import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  GatewayModeBadge,
  PaymentStatusBadge,
} from "@/components/shared/status-badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { paymentsApi, type AdminPayment } from "@/lib/api/payments";

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "medium",
      timeZone: "Asia/Dhaka",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function AdminPaymentDetailPage() {
  const params = useParams<{ id: string }>();
  const paymentId = params?.id ?? "";

  const [payment, setPayment] = useState<AdminPayment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!paymentId) return;
    let active = true;
    paymentsApi
      .getAdminPayment(paymentId)
      .then((res) => {
        if (!active) return;
        setPayment(res.payment);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Could not load payment details."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [paymentId]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-3 text-sm text-[var(--muted-foreground)]">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Loading payment record...
      </div>
    );
  }

  if (error || !payment) {
    return (
      <Card className="mx-auto max-w-lg space-y-4 p-8 text-center">
        <h1 className="text-lg font-semibold text-[var(--foreground)]">
          Payment not found
        </h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          {error ?? "This payment record could not be located."}
        </p>
        <Link href="/admin/payments">
          <Button variant="outline">Back to Payments</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="min-w-0 space-y-6">
      <div className="space-y-2">
        <Link
          href="/admin/payments"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Payments
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="break-all font-mono text-xl font-semibold tracking-tight text-[var(--foreground)] sm:text-2xl">
            {payment.tranId}
          </h1>
          <PaymentStatusBadge status={payment.paymentStatus} />
          <GatewayModeBadge mode={payment.gatewayMode} />
        </div>
      </div>

      {payment.gatewayMode === "SANDBOX" && (
        <Card className="border-[var(--secondary)]/40 bg-[var(--secondary-soft)] p-4 text-sm text-[var(--secondary-ink)]">
          <p className="font-semibold">Sandbox test transaction</p>
          <p className="mt-0.5 text-xs">
            This payment was executed in SANDBOX mode and is excluded from
            actual production revenue aggregation.
          </p>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-4 p-5">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Gateway &amp; amount details
          </h2>
          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <dt className="text-[var(--muted-foreground)]">Amount</dt>
              <dd className="mt-0.5 text-sm font-semibold tabular-nums">
                {payment.currency} {payment.amountBdt}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--muted-foreground)]">Store Amount</dt>
              <dd className="mt-0.5 text-sm font-medium tabular-nums">
                {payment.storeAmountBdt !== null
                  ? `${payment.currency} ${payment.storeAmountBdt}`
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--muted-foreground)]">Gateway</dt>
              <dd className="mt-0.5 font-medium">{payment.gateway}</dd>
            </div>
            <div>
              <dt className="text-[var(--muted-foreground)]">Outcome</dt>
              <dd className="mt-0.5 font-medium">
                {payment.gatewayOutcome ?? "Pending"}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--muted-foreground)]">Payment Method</dt>
              <dd className="mt-0.5 font-medium">
                {payment.paymentMethod ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--muted-foreground)]">Card Brand</dt>
              <dd className="mt-0.5 font-medium">{payment.cardBrand ?? "—"}</dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="text-[var(--muted-foreground)]">Validation ID</dt>
              <dd className="mt-0.5 break-all font-mono">
                {payment.valId ?? "—"}
              </dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="text-[var(--muted-foreground)]">Bank Tran ID</dt>
              <dd className="mt-0.5 break-all font-mono">
                {payment.bankTranId ?? "—"}
              </dd>
            </div>
            {payment.supersededByTranId && (
              <div className="col-span-2">
                <dt className="text-[var(--muted-foreground)]">
                  Superseded By
                </dt>
                <dd className="mt-0.5 break-all font-mono text-[var(--secondary-ink)]">
                  {payment.supersededByTranId}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-[var(--muted-foreground)]">Initiated</dt>
              <dd className="mt-0.5 tabular-nums">
                {formatDateTime(payment.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--muted-foreground)]">Session TTL</dt>
              <dd className="mt-0.5 tabular-nums">
                {formatDateTime(payment.expiresAt)}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--muted-foreground)]">Paid At</dt>
              <dd className="mt-0.5 tabular-nums">
                {formatDateTime(payment.paidAt)}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--muted-foreground)]">Verified At</dt>
              <dd className="mt-0.5 tabular-nums">
                {formatDateTime(payment.verifiedAt)}
              </dd>
            </div>
          </dl>

          {payment.failureReason && (
            <div className="rounded-xl border border-[var(--danger)]/25 bg-[var(--danger-surface)]/70 px-3.5 py-2.5 text-xs text-[var(--danger)]">
              {payment.failureReason}
            </div>
          )}
        </Card>

        <Card className="space-y-4 p-5">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Customer &amp; request
          </h2>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs text-[var(--muted-foreground)]">
                Collection Request
              </dt>
              <dd className="mt-0.5">
                <Link
                  href={`/admin/requests/${payment.requestId}`}
                  className="font-semibold text-[var(--primary)] hover:underline"
                >
                  {payment.requestNumber}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--muted-foreground)]">
                Customer Name
              </dt>
              <dd className="mt-0.5 font-medium text-[var(--foreground)]">
                {payment.customerName}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--muted-foreground)]">
                Customer Email
              </dt>
              <dd className="mt-0.5 break-all text-[var(--muted-foreground)]">
                {payment.customerEmail}
              </dd>
            </div>
          </dl>
        </Card>
      </div>

      {/* Audit Events Timeline */}
      <Card className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Verification event log
          </h2>
          <span className="text-xs text-[var(--muted-foreground)]">
            {payment.events.length} event{payment.events.length === 1 ? "" : "s"}
          </span>
        </div>

        <ul className="space-y-2 text-sm">
          {payment.events.map((ev, idx) => (
            <li
              key={`${ev.type}-${ev.at}-${idx}`}
              className="flex flex-wrap items-start justify-between gap-2 rounded-xl bg-[var(--muted)]/35 px-3.5 py-2.5"
            >
              <div className="min-w-0 space-y-1">
                <Badge variant="neutral" className="font-mono text-[11px]">
                  {ev.type}
                </Badge>
                {ev.note && (
                  <p className="break-words text-xs text-[var(--foreground)]">
                    {ev.note}
                  </p>
                )}
              </div>
              <span className="shrink-0 text-xs tabular-nums text-[var(--muted-foreground)]">
                {formatDateTime(ev.at)}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
