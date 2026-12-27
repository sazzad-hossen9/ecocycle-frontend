import Link from "next/link";
import { Navbar } from "@/components/site/navbar";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Navbar />
      <main className="mx-auto flex max-w-4xl flex-col justify-center gap-6 px-6 py-24">
        <p className="text-sm font-medium text-[var(--primary)]">
          Phase 1: Authentication, JWT &amp; RBAC
        </p>
        <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          EcoCycle Smart Waste Collection &amp; Recycling
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-[var(--muted-foreground)]">
          Authentication, Better Auth MongoDB sessions, RS256 JWT verification,
          and role-based access control are wired up. Public website sections
          and business dashboards will be implemented in later phases.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/register">
            <Button size="lg">Create account</Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="lg">
              Sign in
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
