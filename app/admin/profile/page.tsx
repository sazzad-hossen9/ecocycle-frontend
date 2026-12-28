"use client";

import { ProfileEditor } from "@/components/shared/profile-editor";

export default function AdminProfilePage() {
  return (
    <ProfileEditor
      title="Admin Profile"
      description="Manage your administrator display name, contact phone, and profile photo."
      roleFallback="ADMIN"
    />
  );
}
