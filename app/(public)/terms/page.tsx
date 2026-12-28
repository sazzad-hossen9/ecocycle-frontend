export const metadata = {
  title: "Terms and Conditions — EcoCycle",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-10 px-5 py-20 sm:px-6 lg:py-24">
      <header className="space-y-3 border-b border-[var(--border)] pb-8">
        <h1 className="text-4xl font-extrabold tracking-tight text-[var(--foreground)] sm:text-5xl">
          Terms and Conditions
        </h1>
        <p className="text-base text-[var(--muted-foreground)]">
          Effective December 2026 &mdash; Rules governing collection requests,
          weighing, online payments, and platform accounts.
        </p>
      </header>

      <section className="space-y-3 text-base leading-relaxed text-[var(--muted-foreground)]">
        <h2 className="text-2xl font-bold text-[var(--foreground)]">
          Accounts and role permissions
        </h2>
        <p>
          Public registration creates Customer accounts only. Operator accounts
          are provisioned exclusively by Administrators. Account holders may not
          impersonate another user, access unauthorized dashboards, or attempt
          to alter role assignments or pricing snapshots.
        </p>
      </section>

      <section className="space-y-3 text-base leading-relaxed text-[var(--muted-foreground)]">
        <h2 className="text-2xl font-bold text-[var(--foreground)]">
          Collection requests and actual-weight pricing
        </h2>
        <p>
          Estimated weights entered during booking are for van planning and
          preview estimates only. Final collection fees are calculated
          automatically on the backend using the actual collected weight logged
          by your assigned Operator and the unit price saved when your request
          was submitted.
        </p>
      </section>

      <section className="space-y-3 text-base leading-relaxed text-[var(--muted-foreground)]">
        <h2 className="text-2xl font-bold text-[var(--foreground)]">
          Cancellations and payment verification
        </h2>
        <p>
          Customers may cancel pickup requests while their status is REQUESTED,
          APPROVED, or SCHEDULED. Once waste collection begins, cancellations
          require Admin review. Online transactions run through SSLCommerz and
          are recorded as PAID only after idempotent server-side gateway
          verification.
        </p>
      </section>

      <section className="space-y-3 text-base leading-relaxed text-[var(--muted-foreground)]">
        <h2 className="text-2xl font-bold text-[var(--foreground)]">
          Sorting records and AI guidance
        </h2>
        <p>
          Recycling records reconcile recyclable and non-recyclable quantities
          to match the exact collected weight per category. Guidance provided by
          the EcoCycle Assistant is general educational advice and does not
          override operational pickup schedules or verified payment receipts.
        </p>
      </section>
    </main>
  );
}
