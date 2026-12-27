import { RoleGuardPlaceholder } from "@/components/auth/role-guard";

export const metadata = {
  title: "Operator Dashboard — EcoCycle",
};

export default function OperatorDashboardPlaceholderPage() {
  return (
    <RoleGuardPlaceholder
      allowedRoles={["OPERATOR"]}
      title="Operator authentication verified"
      subtitle="You are signed in and authorized for the Operator route. Assigned pickups, weight recording, and recycling tools will be added in later phases."
    />
  );
}
