import { OverviewPanel } from "@/components/overview-panel";
import { OwnerUserManager } from "@/components/owner-user-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Owner Control Center" };

export default function OwnerPage() {
  return <div className="container narrow-page">
    <div className="eyebrow">THE CREATOR / OWNER CONTROL CENTER</div>
    <h1>Контроль экосистемы.</h1>
    <p className="muted">Защищённая сводка владельца. Доступ разрешён только роли THE_CREATOR.</p>
    <OverviewPanel endpoint="/api/owner/overview" title="OWNER / SYSTEM STATUS" />
    <OwnerUserManager />
  </div>;
}
