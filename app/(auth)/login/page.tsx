import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = {
  title: "Sign in — EcoCycle",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Sign in to EcoCycle"
      description="Access your account to manage waste pickups, assignments, or platform operations."
      footer={
        <>
          New to EcoCycle?{" "}
          <Link
            href="/register"
            className="font-medium text-[var(--primary)] underline-offset-4 hover:underline"
          >
            Create a customer account
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-[var(--muted)]" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
