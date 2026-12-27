import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-6 py-16">
      <Card className="w-full max-w-md space-y-4 p-8">
        <p className="text-sm font-medium text-[var(--primary)]">401</p>
        <h1 className="text-2xl font-semibold tracking-tight">
          Sign in required
        </h1>
        <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
          Your session is missing or has expired. Sign in again to continue.
        </p>
        <div className="flex gap-3 pt-2">
          <Link href="/login">
            <Button>Sign in</Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Back to home</Button>
          </Link>
        </div>
      </Card>
    </main>
  );
}
