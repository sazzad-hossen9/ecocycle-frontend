"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import {
  GatewayModeBadge,
  PaymentStatusBadge,
} from "@/components/shared/status-badges";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api-client";
import {
  isSafeGatewayRedirectUrl,
  paymentsApi,
  type CustomerPayment,
  type VerifyOutcomeKind,
} from "@/lib/api/payments";

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Dhaka",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const tranId = (searchParams.get("tranId") ?? "").trim();

  const [payment, setPayment] = useState<CustomerPayment | null>(null);
  const [outcome, setOutcome] = useState<VerifyOutcomeKind | null>(null);
  const [loading, setLoading] = useState(() => tranId.length > 0);
  const [verifying, setVerifying] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const runServerVerify = useCallback(async (targetTranId: string) => {
    setError(null);
    setNotice(null);
    setVerifying(true);
    try {
      // NEVER trust URL params for status — always verify server-side with JWT + SSLCommerz.
      const res = await paymentsApi.verifyMine(targetTranId);
      setPayment(res.payment);
      setOutcome(res.outcome);
    } catch (err: unknown) {
      if (err instanceof ApiError && err.code === "GATEWAY_MODE_MISMATCH") {
        setError(err.message);
        const listRes = await paymentsApi
          .listMyPayments({ search: targetTranId, page: 1, pageSize: 5 })
          .catch(() => null);
        const exact = listRes?.data.find((row) => row.tranId === targetTranId);
        if (exact) setPayment(exact);
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Could not verify this payment right now."
        );
      }
    } finally {
      setLoading(false);
      setVerifying(false);
    }
  }, []);

  useEffect(() => {
    if (!tranId) return;
    let active = true;
    paymentsApi
      .verifyMine(tranId)
      .then((res) => {
        if (!active) return;
        setPayment(res.payment);
        setOutcome(res.outcome);
        setError(null);
      })
      .catch(async (err: unknown) => {
        if (!active) return;
        if (err instanceof ApiError && err.code === "GATEWAY_MODE_MISMATCH") {
          setError(err.message);
          const listRes = await paymentsApi
            .listMyPayments({ search: tranId, page: 1, pageSize: 5 })
            .catch(() => null);
          if (!active) return;
          const exact = listRes?.data.find((row) => row.tranId === tranId);
          if (exact) setPayment(exact);
        } else {
          setError(
            err instanceof Error
              ? err.message
              : "Could not verify this payment right now."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tranId]);

  const handleRetryPayment = async () => {
    if (!payment) return;
    setError(null);
    setNotice(null);
    setRetrying(true);
    try {
      const res = await paymentsApi.initiate(payment.requestId);
      if (res.ambiguous || !isSafeGatewayRedirectUrl(res.gatewayPageUrl)) {
        setPayment(res.payment);
        setOutcome("PENDING");
        setNotice(res.message);
        return;
      }
      window.location.assign(res.gatewayPageUrl);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not start a new payment session."
      );
    } finally {
      setRetrying(false);
    }
  };

  if (!tranId) {
    return (
      <Card className="mx-auto max-w-lg space-y-4 p-8 text-center">
        <AlertTriangle
          className="mx-auto h-10 w-10 text-[var(--secondary-ink)]"
          aria-hidden="true"
        />
        <h1 className="text-xl font-semibold text-[var(--foreground)]">
          Missing transaction reference
        </h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          No transaction ID was provided. Open Payment History to review your
          verified SSLCommerz attempts.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/payments">
            <Button>Payment History</Button>
          </Link>
          <Link href="/dashboard/requests">
            <Button variant="outline">My Requests</Button>
          </Link>
        </div>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card className="mx-auto flex max-w-lg flex-col items-center gap-3 p-10 text-center">
        <Loader2
          className="h-7 w-7 animate-spin text-[var(--primary)]"
          aria-hidden="true"
        />
        <h1 className="text-lg font-semibold text-[var(--foreground)]">
          Verifying payment with SSLCommerz...
        </h1>
        <p className="font-mono text-xs text-[var(--muted-foreground)]">
          {tranId}
        </p>
      </Card>
    );
  }

  const isPaid =
    payment?.paymentStatus === "PAID" ||
    outcome === "PAID" ||
    outcome === "ALREADY_PAID";
  const isFailed = payment?.paymentStatus === "FAILED" || outcome === "FAILED";
  const isFlagged = outcome === "MISMATCH" || outcome === "DUPLICATE_CONFLICT";

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <Card className="space-y-5 p-6 sm:p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          {isPaid ? (
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--success-surface)] text-[var(--success)]">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </span>
          ) : isFlagged ? (
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--secondary-soft)] text-[var(--secondary-ink)]">
              <AlertTriangle className="h-7 w-7" aria-hidden="true" />
            </span>
          ) : isFailed ? (
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--danger-surface)] text-[var(--danger)]">
              <XCircle className="h-7 w-7" aria-hidden="true" />
            </span>
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--secondary-soft)] text-[var(--secondary-ink)]">
              <Clock className="h-7 w-7" aria-hidden="true" />
            </span>
          )}

          <div className="space-y-1">
            <h1 className="text-xl font-semibold tracking-tight text-[var(--foreground)] sm:text-2xl">
              {isPaid
                ? "Payment verified"
                : isFlagged
                  ? "Verification requires review"
                  : isFailed
                    ? payment?.gatewayOutcome === "CANCELLED"
                      ? "Payment cancelled"
                      : "Payment not completed"
                    : "Payment pending verification"}
            </h1>
            <p className="text-sm text-[var(--muted-foreground)]">
              {isPaid
                ? "Your payment has been confirmed server-side with SSLCommerz."
                : isFlagged
                  ? "We detected a mismatch or conflict during verification. Your payment has been flagged for manual Admin review."
                  : isFailed
                    ? (payment?.failureReason ??
                      "SSLCommerz reported that this payment attempt did not succeed. You can try again below.")
                    : "We could not confirm a final outcome yet. Do not pay twice — check status again in a moment."}
            </p>
          </div>

          {payment && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <PaymentStatusBadge status={payment.paymentStatus} />
              <GatewayModeBadge mode={payment.gatewayMode} />
            </div>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-surface)] px-4 py-3 text-xs font-medium text-[var(--danger)]"
          >
            {error}
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="rounded-xl border border-[var(--secondary)]/40 bg-[var(--secondary-soft)] px-4 py-3 text-xs font-medium text-[var(--secondary-ink)]"
          >
            {notice}
          </div>
        )}

        {payment && (
          <dl className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--border)] bg-[var(--muted)]/25 p-4 text-xs">
            <div>
              <dt className="text-[var(--muted-foreground)]">Request #</dt>
              <dd className="mt-0.5 font-medium">{payment.requestNumber}</dd>
            </div>
            <div>
              <dt className="text-[var(--muted-foreground)]">Amount</dt>
              <dd className="mt-0.5 font-semibold tabular-nums">
                {payment.currency} {payment.amountBdt}
              </dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="text-[var(--muted-foreground)]">Transaction ID</dt>
              <dd className="mt-0.5 break-all font-mono">{payment.tranId}</dd>
            </div>
            <div>
              <dt className="text-[var(--muted-foreground)]">Method</dt>
              <dd className="mt-0.5 font-medium">
                {payment.paymentMethod ?? "—"}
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
        )}

        <div className="flex flex-wrap justify-center gap-3">
          {!isPaid && !isFailed && (
            <Button
              disabled={verifying}
              onClick={() => void runServerVerify(tranId)}
            >
              {verifying ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              )}
              Check Payment Status
            </Button>
          )}
          {isFailed && payment && payment.gatewayOutcome !== "SUPERSEDED" && (
            <Button disabled={retrying} onClick={() => void handleRetryPayment()}>
              {retrying && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Retry Payment
            </Button>
          )}
          {payment && (
            <Link href={`/dashboard/requests/${payment.requestId}`}>
              <Button variant="outline">View Request</Button>
            </Link>
          )}
          <Link href="/dashboard/payments">
            <Button variant="outline">Payment History</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense
      fallback={
        <Card className="mx-auto flex max-w-lg items-center justify-center gap-3 p-10 text-sm text-[var(--muted-foreground)]">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading verification status...
        </Card>
      }
    >
      <PaymentResultContent />
    </Suspense>
  );
}
