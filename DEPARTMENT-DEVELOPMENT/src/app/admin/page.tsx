import { redirect } from "next/navigation";
import { OverviewPanel } from "@/components/overview-panel";
import { ProductModeration } from "@/components/product-moderation";
import { SupportInbox } from "@/components/support-inbox";
import { JobModeration } from "@/components/job-moderation";
import { OwnerWalletControl } from "@/components/owner-wallet-control";
import { requireAnyRole } from "@/lib/authorization";

export const dynamic = "force-dynamic";
export const metadata = { title: "Панель управления DEPARTMENT" };

export default async function AdminPage() {
  const access = await requireAnyRole(["THE_CREATOR", "OWNER", "DEPARTMENT_ADMIN", "MODERATOR"]);
  if (!access.user) redirect(access.response?.status === 401 ? "/account?next=%2Fadmin" : "/");

  return <div className="container narrow-page">
    <div className="eyebrow">DEPARTMENT ADMIN PANEL</div>
    <h1>Панель управления</h1>
    <p className="muted">Операционные показатели платформы. Данные доступны только сотрудникам с соответствующими ролями.</p>
    <OverviewPanel endpoint="/api/admin/overview" title="ADMIN / LIVE METRICS" />
    {access.user.roles.includes("THE_CREATOR") && <OwnerWalletControl />}
    <ProductModeration />
    <JobModeration />
    <SupportInbox />
  </div>;
}
