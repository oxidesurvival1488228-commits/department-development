import { redirect } from "next/navigation";
import { OverviewPanel } from "@/components/overview-panel";
import { OwnerUserManager } from "@/components/owner-user-manager";
import { OwnerWalletControl } from "@/components/owner-wallet-control";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Owner Control Center" };

export default async function OwnerPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/account?next=%2Fowner");
  if (!user.roles.includes("THE_CREATOR")) redirect("/");
  return <div className="container narrow-page">
    <div className="eyebrow">THE CREATOR / OWNER CONTROL CENTER</div>
    <h1>Контроль экосистемы.</h1>
    <p className="muted">Защищённая сводка владельца. Доступ разрешён только роли THE_CREATOR.</p>
    <OverviewPanel endpoint="/api/owner/overview" title="OWNER / SYSTEM STATUS" />
    <OwnerWalletControl />
    <OwnerUserManager />
  </div>;
}
