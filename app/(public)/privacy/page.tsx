export const metadata = {
  title: "Privacy Policy — EcoCycle",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-8 px-5 py-16 sm:px-6 lg:py-20">
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">
          Privacy Policy
        </h1>
        <p className="rounded-xl border border-[var(--border)] bg-[var(--muted)]/60 px-4 py-3 text-sm text-[var(--muted-foreground)]">
          Template draft — replace with official EcoCycle legal text, operator
          entity details, and privacy contact information before public launch.
        </p>
      </header>

      <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          Information processed by the platform
        </h2>
        <p>
          EcoCycle stores account details (name, email address, phone number,
          role, and optional profile image), pickup requests, recorded actual
          weights, recycling summaries, and server-verified payment metadata
          necessary to operate waste collection services.
        </p>
      </section>

      <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          Authentication and payments
        </h2>
        <p>
          Passwords are handled by Better Auth with secure hashing, protected
          API access uses short-lived RS256 JWTs, and online payments are
          processed through SSLCommerz. EcoCycle does not store raw card
          numbers.
        </p>
      </section>

      <section className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          AI Assistant privacy boundary
        </h2>
        <p>
          The public EcoCycle Assistant receives only the messages you enter and
          active public waste category and service area information. It does not
          access user accounts, pickup requests, or payment records.
        </p>
      </section>
    </main>
  );
}
