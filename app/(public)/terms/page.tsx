export const metadata = {
  title: "Terms and Conditions — EcoCycle",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-8 px-5 py-16 sm:px-6 lg:py-20">
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">
          Terms and Conditions
        </h1>
        <p className="rounded-xl border border-[var(--border)] bg-[var(--muted)]/60 px-4 py-3 text-sm text-[var(--muted-foreground)]">
          Template draft — finalize with official EcoCycle operator terms,
          cancellation rules, and jurisdiction details before public launch.
        </p>
      </header>

      <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          Collection requests and pricing
        </h2>
        <p>
          Estimated waste weights entered during request submission are used for
          initial planning only. Final collection fees are calculated on the
          backend from actual collected weight recorded by the assigned Operator
          and the unit price per kilogram saved when the request was created.
        </p>
      </section>

      <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          Cancellations and payments
        </h2>
        <p>
          Customers may cancel requests while their status is REQUESTED,
          APPROVED, or SCHEDULED. Payments are marked PAID only after
          server-side verification with SSLCommerz.
        </p>
      </section>

      <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          AI Assistant guidance
        </h2>
        <p>
          The EcoCycle Assistant offers general waste sorting and recycling
          guidance only and does not replace official operational notices,
          pickup schedules, or payment receipts shown inside your dashboard.
        </p>
      </section>
    </main>
  );
}
