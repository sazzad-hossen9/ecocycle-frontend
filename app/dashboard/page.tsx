import { RoleGuardPlaceholder } from "@/components/auth/role-guard";

export const metadata = {
  title: "Customer Dashboard — EcoCycle",
};

export default function CustomerDashboardPlaceholderPage() {
  return (
    <RoleGuardPlaceholder
      allowedRoles={["CUSTOMER"]}
      title="Customer authentication verified"
      subtitle="You are signed in and authorized for the Customer route. Collection requests, payments, and dashboard analytics will be added in later phases."
    />
  );
}
