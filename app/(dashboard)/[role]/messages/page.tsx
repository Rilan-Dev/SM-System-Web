import Layout from "@/components/layout/Layout";
import RoleGate from "@/components/RoleGate";
import ComingSoon from "@/components/widgets/comming_soon";

export default function MessagesPage() {
  return (
    <RoleGate>
      <Layout>
        <ComingSoon title="Messages Management" />
      </Layout>
    </RoleGate>
  );
}
