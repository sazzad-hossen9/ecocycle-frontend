export const metadata = {
  title: "Privacy Policy — EcoCycle",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-10 px-5 py-20 sm:px-6 lg:py-24">
      <header className="space-y-3 border-b border-[var(--border)] pb-8">
        <h1 className="text-4xl font-extrabold tracking-tight text-[var(--foreground)] sm:text-5xl">
          Privacy Policy
        </h1>
        <p className="text-base text-[var(--muted-foreground)]">
          Effective December 2026 &mdash; How EcoCycle collects, protects, and
          uses account, pickup, and payment data.
        </p>
      </header>

      <section className="space-y-3 text-base leading-relaxed text-[var(--muted-foreground)]">
        <h2 className="text-2xl font-bold text-[var(--foreground)]">
          Information processed by the platform
        </h2>
        <p>
          EcoCycle stores account details (name, email address, phone number,
          role, and optional profile image), pickup requests, pickup addresses,
          recorded actual weights, recycling sorting logs, and server-verified
          payment metadata needed to coordinate doorstep waste collection.
        </p>
      </section>

      <section className="space-y-3 text-base leading-relaxed text-[var(--muted-foreground)]">
        <h2 className="text-2xl font-bold text-[var(--foreground)]">
          Authentication and payment security
        </h2>
        <p>
          Account credentials are managed through Better Auth with secure
          password hashing. Protected API requests use short-lived RS256 JSON
          Web Tokens, and online payments are processed via SSLCommerz. EcoCycle
          never stores raw credit card numbers, mobile banking PINs, or gateway
          passwords.
        </p>
      </section>

      <section className="space-y-3 text-base leading-relaxed text-[var(--muted-foreground)]">
        <h2 className="text-2xl font-bold text-[var(--foreground)]">
          Uploaded images and media
        </h2>
        <p>
          Waste category photos, optional waste item photos, profile avatars,
          and Operator collection proof images are stored securely in Cloudinary
          with server-side file type, size, and role-based folder checks.
        </p>
      </section>

      <section className="space-y-3 text-base leading-relaxed text-[var(--muted-foreground)]">
        <h2 className="text-2xl font-bold text-[var(--foreground)]">
          AI Assistant data boundary
        </h2>
        <p>
          The EcoCycle Assistant only receives your chat messages together with
          active public waste category and service area listings. It cannot read
          customer accounts, pickup histories, personal phone numbers, or
          payment records.
        </p>
      </section>

      <section className="space-y-3 text-base leading-relaxed text-[var(--muted-foreground)]">
        <h2 className="text-2xl font-bold text-[var(--foreground)]">
          Contact regarding your data
        </h2>
        <p>
          You can update your profile information from your dashboard at any
          time. For account or privacy inquiries, reach out to our team at{" "}
          <a
            href="mailto:support@ecocycle.com.bd"
            className="font-semibold text-[var(--primary)] underline underline-offset-4"
          >
            support@ecocycle.com.bd
          </a>
          .
        </p>
      </section>
    </main>
  );
}
