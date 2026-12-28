"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ImageUploader } from "@/components/shared/image-uploader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { customerApi, type UserProfile } from "@/lib/api/customer";
import {
  customerProfileSchema,
  type CustomerProfileValues,
} from "@/lib/schemas/request";

export default function OperatorProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [avatar, setAvatar] = useState<{
    url: string;
    publicId: string | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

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
        form.reset({
          name: res.user.name,
          phone: res.user.phone ?? "",
        });
        setAvatar(
          res.user.image ? { url: res.user.image, publicId: null } : null
        );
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

  const onSubmit = async (values: CustomerProfileValues) => {
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      const res = await customerApi.updateMyProfile({
        name: values.name.trim(),
        phone: values.phone.trim() || null,
        image: avatar?.url ?? null,
      });
      setProfile(res.user);
      form.reset({
        name: res.user.name,
        phone: res.user.phone ?? "",
      });
      setSuccess("Your Operator profile has been updated.");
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

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
          Operator Profile
        </h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          Update your display name, contact phone number, and optional profile
          photo. Account email and role are managed securely by Admin.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-surface)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-xl border border-[var(--success)]/30 bg-[var(--success-surface)] px-4 py-3 text-sm font-medium text-[var(--success)]"
        >
          {success}
        </div>
      )}

      <Card className="p-6">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">
                {profile?.email ?? "—"}
              </p>
              <p className="text-xs text-[var(--muted-foreground)]">
                Account email (read-only)
              </p>
            </div>
            <Badge variant="active">{profile?.role ?? "OPERATOR"}</Badge>
          </div>

          <ImageUploader
            folder="profiles"
            label="Profile photo (optional)"
            value={avatar}
            onChange={(img) => {
              setSuccess(null);
              setAvatar(img);
            }}
          />

          <div className="space-y-1.5">
            <Label htmlFor="op-profile-name">Full name *</Label>
            <Input
              id="op-profile-name"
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
            <Label htmlFor="op-profile-phone">Phone number</Label>
            <Input
              id="op-profile-phone"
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

          <div className="flex justify-end border-t border-[var(--border)] pt-4">
            <Button type="submit" disabled={saving}>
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
