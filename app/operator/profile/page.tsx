"use client";

import { ProfileEditor } from "@/components/shared/profile-editor";

export default function OperatorProfilePage() {
  return (
    <ProfileEditor
      title="Operator Profile"
      description="Manage your display name, phone number, and profile photo."
      roleFallback="OPERATOR"
    />
  );
}
