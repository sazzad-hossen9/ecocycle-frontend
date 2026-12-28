import { ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { ChatPanel } from "@/components/chat/chat-panel";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata = {
  title: "AI Recycling Assistant — EcoCycle",
};

export default function CustomerAiAssistantPage() {
  return (
    <div className="min-w-0 space-y-6">
      <header className="space-y-1">
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
          <Sparkles className="h-6 w-6 text-[var(--primary)]" aria-hidden="true" />
          AI Recycling Assistant
        </h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          Ask about accepted waste categories, sorting tips, recycling
          processes, and how EcoCycle pickups work.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ChatPanel className="h-[68vh] min-h-[480px] max-h-[760px] shadow-sm" />
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <Card className="space-y-3 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
              <ShieldCheck
                className="h-4 w-4 text-[var(--primary)]"
                aria-hidden="true"
              />
              Privacy boundary
            </div>
            <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
              This assistant only reads EcoCycle&apos;s public active waste
              categories and service areas via{" "}
              <code className="rounded bg-[var(--muted)] px-1 py-0.5 text-[11px]">
                /api/v1/ai/chat
              </code>
              . It cannot view your account, collection requests, payments, or
              any private records.
            </p>
          </Card>

          <Card className="space-y-3 p-5">
            <h2 className="text-sm font-semibold text-[var(--foreground)]">
              Need account-specific details?
            </h2>
            <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
              Check live pickup statuses, recycling records, and verified
              SSLCommerz receipts directly in your dashboard pages.
            </p>
            <div className="flex flex-col gap-2">
              <Link href="/dashboard/request-pickup">
                <Button className="w-full" size="sm">
                  Request Waste Pickup
                </Button>
              </Link>
              <Link href="/dashboard/requests">
                <Button variant="outline" className="w-full" size="sm">
                  View My Requests
                </Button>
              </Link>
              <Link href="/dashboard/payments">
                <Button variant="outline" className="w-full" size="sm">
                  Payment History
                </Button>
              </Link>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
