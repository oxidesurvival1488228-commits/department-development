import { CommunityBoard } from "@/components/community-board";

export const dynamic = "force-dynamic";
export const metadata = { title: "Сообщество DEPARTMENT" };

export default function CommunityPage() {
  return <div className="container page-shell">
    <div className="page-intro">
      <div className="eyebrow">DEPARTMENT COMMUNITY</div>
      <h1>Сообщество,<br/><em>которое создаёт.</em></h1>
      <p>Обсуждения, знания, поддержка и обмен опытом в одном пространстве.</p>
    </div>
    <CommunityBoard />
  </div>;
}
