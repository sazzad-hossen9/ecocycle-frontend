import type { ReactNode } from "react";
import { PublicAssistantWidget } from "@/components/chat/public-assistant-widget";
import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)]">
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
      <PublicAssistantWidget />
    </div>
  );
}
