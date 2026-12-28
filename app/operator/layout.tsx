import type { ReactNode } from "react";
import { OperatorShell } from "@/components/dashboard/operator-shell";

export const metadata = {
  title: "Operator Dashboard — EcoCycle",
};

export default function OperatorLayout({ children }: { children: ReactNode }) {
  return <OperatorShell>{children}</OperatorShell>;
}
