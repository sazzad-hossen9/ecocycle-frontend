"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, CheckCircle2, Loader2, Save, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { UserAvatar } from "@/components/shared/profile-popover";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { customerApi, type UserProfile } from "@/lib/api/customer";
import { uploadImage } from "@/lib/api/master-data";
import { ROLE_LABEL, type Role } from "@/lib/roles";
import {
  customerProfileSchema,
  type CustomerProfileValues,
} from "@/lib/schemas/request";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;

function emitProfileUpdated(user: UserProfile) {
  window.dispatchEvent(
    new CustomEvent("ecocycle:profile-updated", { detail: user })
  );
}

export function ProfileEditor({
  title,
  description,
  roleFallback,
}: {
  title: string;
  description: string;
  roleFallback: Role;
}) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const form = useForm<CustomerProfileValues>({
    resolver: zodResolver(customerProfileSchema),
    defaultValues: { name: "", phone: "" },
  });

  useEffect(() => {
    let active = true;
    customerApi
      .getMyProfile()
      .then((res) => {
        if (!active) return;
        setProfile(res.user);
        setAvatarUrl(res.user.image ?? null);
        form.reset({
          name: res.user.name,
          phone: res.user.phone ?? "",
        });
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Could not load your profile."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [form]);

  const handleAvatarFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setToast(null);

    if (!ALLOWED_TYPES.has(file.type)) {
      setError("Please select a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Profile photo must be 5 MB or smaller (4.5 MB max on Vercel).");
      return;
    }

    setUploading(true);
    try {
      const uploaded = await uploadImage(file, "profiles");
      const saved = await customerApi.updateMyProfile({
        image: uploaded.image.url,
      });
      setProfile(saved.user);
      setAvatarUrl(saved.user.image ?? uploaded.image.url);
      emitProfileUpdated(saved.user);
      setToast("Profile photo updated and saved.");
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not upload profile photo. Please try again."
      );
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleRemoveAvatar = async () => {
    if (!avatarUrl) return;
    setError(null);
    setToast(null);
    setUploading(true);
    try {
      const saved = await customerApi.updateMyProfile({ image: null });
      setProfile(saved.user);
      setAvatarUrl(null);
      emitProfileUpdated(saved.user);
      setToast("Profile photo removed.");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Could not remove profile photo."
      );
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: CustomerProfileValues) => {
    setError(null);
    setToast(null);
    setSaving(true);
    try {
      const res = await customerApi.updateMyProfile({
        name: values.name.trim(),
        phone: values.phone.trim() || null,
        image: avatarUrl ?? null,
      });
      setProfile(res.user);
      setAvatarUrl(res.user.image ?? null);
      form.reset({
        name: res.user.name,
        phone: res.user.phone ?? "",
      });
      emitProfileUpdated(res.user);
      setToast("Profile details saved.");
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-3 text-sm text-[var(--muted-foreground)]">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Loading profile...
      </div>
    );
  }

  const displayRole = profile?.role ?? roleFallback;
  const roleVariant =
    displayRole === "ADMIN"
      ? "amber"
      : displayRole === "OPERATOR"
        ? "teal"
        : "active";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--foreground)]">
          {title}
        </h1>
        <p className="text-base text-[var(--muted-foreground)]">{description}</p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-surface)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
        >
          {error}
        </div>
      )}

      {toast && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[var(--primary)]/30 bg-[var(--success-surface)] px-4 py-3 text-sm font-semibold text-[var(--success)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          {toast}
        </div>
      )}

      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-6 border-b border-[var(--border)] pb-6">
          <div className="relative">
            <UserAvatar
              name={profile?.name ?? "EcoCycle User"}
              image={avatarUrl}
              size="lg"
              className="border-2 border-[var(--primary)]/30"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              aria-label="Upload profile photo"
              className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--surface)] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-md transition-transform hover:scale-105 disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Camera className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => void handleAvatarFile(e.target.files?.[0])}
            />
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="truncate text-lg font-bold text-[var(--foreground)]">
                {profile?.name ?? "—"}
              </p>
              <Badge variant={roleVariant}>{ROLE_LABEL[displayRole]}</Badge>
            </div>
            <p className="truncate text-sm text-[var(--muted-foreground)]">
              {profile?.email ?? "—"} &middot; Email &amp; role are read-only
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {avatarUrl ? "Change Photo" : "Upload Photo"}
              </Button>
              {avatarUrl && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={uploading}
                  onClick={() => void handleRemoveAvatar()}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </Button>
              )}
            </div>
            <p className="text-xs text-[var(--muted-foreground)]">
              JPEG, PNG, or WebP up to 5 MB (4.5 MB max on Vercel). Stored on
              Cloudinary and updated live across your account.
            </p>
          </div>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="profile-name">Full name *</Label>
            <Input
              id="profile-name"
              placeholder="Your full name"
              {...form.register("name")}
            />
            {form.formState.errors.name && (
              <p className="text-xs font-medium text-[var(--danger)]">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-phone">Phone number</Label>
            <Input
              id="profile-phone"
              type="tel"
              placeholder="e.g. 017XXXXXXXX"
              {...form.register("phone")}
            />
            {form.formState.errors.phone && (
              <p className="text-xs font-medium text-[var(--danger)]">
                {form.formState.errors.phone.message}
              </p>
            )}
          </div>

          <div className="flex justify-end border-t border-[var(--border)] pt-5">
            <Button type="submit" disabled={saving || uploading}>
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
