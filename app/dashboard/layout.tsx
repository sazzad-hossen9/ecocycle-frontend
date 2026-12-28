import type { ReactNode } from "react";
import { CustomerShell } from "@/components/dashboard/customer-shell";

export const metadata = {
  title: "Customer Dashboard — EcoCycle",
};

export default function CustomerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <CustomerShell>{children}</CustomerShell>;
}
