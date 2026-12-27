import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ForbiddenPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-6 py-16">
      <Card className="w-full max-w-md space-y-4 p-8">
        <p className="text-sm font-medium text-[var(--danger)]">403</p>
        <h1 className="text-2xl font-semibold tracking-tight">Access denied</h1>
        <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
          Your account role does not have permission to view this page. Return
          home or sign in with an authorized account.
        </p>
        <div className="flex gap-3 pt-2">
          <Link href="/">
            <Button>Back to home</Button>
          </Link>
          <Link href="/login">
            <Button variant="outline">Sign in</Button>
          </Link>
        </div>
      </Card>
    </main>
  );
}
