"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch, clearCachedAccessToken } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { isRole, ROLE_DASHBOARD_PATH, type Role } from "@/lib/roles";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { loginSchema, type LoginFormValues } from "@/lib/schemas/auth";

interface AuthMeResponse {
  user: {
    id: string;
    name: string;
    email: string;
    role: Role;
  };
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    clearCachedAccessToken();

    try {
      const result = await authClient.signIn.email({
        email: values.email,
        password: values.password,
      });

      if (result?.error) {
        setServerError(
          result.error.message ??
            "Email or password is incorrect. Check your credentials and try again."
        );
        return;
      }

      const me = await apiFetch<AuthMeResponse>("/api/v1/auth/me");
      const role = me.user?.role;
      const roleHome = isRole(role) ? ROLE_DASHBOARD_PATH[role] : "/dashboard";
      const requested = searchParams.get("redirect");
      const destination =
        requested && requested.startsWith(roleHome)
          ? safeRedirectPath(requested, roleHome)
          : roleHome;

      router.replace(destination);
      router.refresh();
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Sign in failed. Please try again."
      );
    }
  };

  return (
    <div className="space-y-5">
      <GoogleAuthButton label="Sign in with Google" />

      <div className="flex items-center gap-3 text-xs text-[var(--muted-foreground)]">
        <span className="h-px flex-1 bg-[var(--border)]" />
        <span>or use your email</span>
        <span className="h-px flex-1 bg-[var(--border)]" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="login-email">Email address</Label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs font-medium text-[var(--danger)]">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="login-password">Password</Label>
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          {errors.password && (
            <p className="text-xs font-medium text-[var(--danger)]">
              {errors.password.message}
            </p>
          )}
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-[var(--danger)]/25 bg-[var(--danger-surface)] px-3.5 py-2.5 text-sm text-[var(--danger)]"
          >
            {serverError}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>
    </div>
  );
}
