import { OverviewPanel } from "@/components/overview-panel";
import { ProductModeration } from "@/components/product-moderation";
import { SupportInbox } from "@/components/support-inbox";
import { JobModeration } from "@/components/job-moderation";

export const dynamic = "force-dynamic";
export const metadata = { title: "Панель управления DEPARTMENT" };

export default function AdminPage() {
  return <div className="container narrow-page">
    <div className="eyebrow">DEPARTMENT ADMIN PANEL</div>
    <h1>Панель управления</h1>
    <p className="muted">Операционные показатели платформы. Данные доступны только авторизованным администраторам.</p>
    <OverviewPanel endpoint="/api/admin/overview" title="ADMIN / LIVE METRICS" />
    <ProductModeration />
    <JobModeration />
    <SupportInbox />
  </div>;
}
