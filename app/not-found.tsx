import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-6 py-16">
      <Card className="w-full max-w-md space-y-4 p-8">
        <p className="text-sm font-medium text-[var(--primary)]">404</p>
        <h1 className="text-2xl font-semibold tracking-tight">
          Page not found
        </h1>
        <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
          This URL does not exist or has moved. Return to the EcoCycle home
          page.
        </p>
        <Link href="/" className="inline-block pt-2">
          <Button>Back to home</Button>
        </Link>
      </Card>
    </main>
  );
}
