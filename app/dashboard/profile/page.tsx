"use client";

import { ProfileEditor } from "@/components/shared/profile-editor";

export default function CustomerProfilePage() {
  return (
    <ProfileEditor
      title="Customer Profile"
      description="Manage your display name, contact phone, and profile photo."
      roleFallback="CUSTOMER"
    />
  );
}
