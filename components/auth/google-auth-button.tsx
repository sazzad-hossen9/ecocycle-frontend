"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";

interface ProvidersResponse {
  emailPassword: boolean;
  google: boolean;
}

export function GoogleAuthButton({
  label = "Continue with Google",
}: {
  label?: string;
}) {
  const [googleEnabled, setGoogleEnabled] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<ProvidersResponse>("/api/v1/auth/providers", { skipAuth: true })
      .then((res) => {
        if (active) setGoogleEnabled(Boolean(res.google));
      })
      .catch(() => {
        if (active) setGoogleEnabled(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleGoogleSignIn = async () => {
    setError(null);
    setPending(true);
    try {
      const appUrl =
        process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin;
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${appUrl.replace(/\/+$/, "")}/auth/callback`,
      });
      if (result?.error) {
        setError(
          result.error.message ?? "Google sign-in could not start. Try again."
        );
        setPending(false);
      }
    } catch {
      setError("Google sign-in could not start. Check your connection.");
      setPending(false);
    }
  };

  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        className="w-full"
        disabled={pending || googleEnabled === false || googleEnabled === null}
        onClick={handleGoogleSignIn}
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.4H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.4 7.3 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.2C.4 8.2 0 10.1 0 12s.4 3.8 1.2 5.4l4-3.1Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.7c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.2 2.6 1.2 6.6l4 3.1c1-2.9 3.6-5 6.8-5Z"
            />
          </svg>
        )}
        {label}
      </Button>

      {googleEnabled === false && (
        <p className="text-xs text-[var(--muted-foreground)]">
          Google sign-in is unavailable until Google OAuth credentials are
          configured in the backend.
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs font-medium text-[var(--danger)]">
          {error}
        </p>
      )}
    </div>
  );
}
