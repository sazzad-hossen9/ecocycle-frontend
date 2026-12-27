"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function GlobalErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-6 py-16">
      <Card className="w-full max-w-md space-y-4 p-8">
        <p className="text-sm font-medium text-[var(--danger)]">500</p>
        <h1 className="text-2xl font-semibold tracking-tight">
          Something went wrong
        </h1>
        <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
          An unexpected error interrupted this page. Try loading it again.
        </p>
        <div className="flex gap-3 pt-2">
          <Button onClick={reset}>Try again</Button>
          <Link href="/">
            <Button variant="outline">Back to home</Button>
          </Link>
        </div>
      </Card>
    </main>
  );
}
