import { RoleGuardPlaceholder } from "@/components/auth/role-guard";

export const metadata = {
  title: "Admin Dashboard — EcoCycle",
};

export default function AdminDashboardPlaceholderPage() {
  return (
    <RoleGuardPlaceholder
      allowedRoles={["ADMIN"]}
      title="Admin authentication verified"
      subtitle="You are signed in and authorized for the Admin route. Category, Operator, area, request, and analytics management will be added in later phases."
    />
  );
}
