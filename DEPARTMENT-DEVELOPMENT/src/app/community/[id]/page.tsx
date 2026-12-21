import { CommunityTopic } from "@/components/community-topic";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: "Обсуждение · DEPARTMENT COMMUNITY" };
}

export default async function CommunityTopicPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <div className="container page-shell">
    <div className="page-intro"><div className="eyebrow">DEPARTMENT COMMUNITY</div><h1>Обсуждение<br/><em>сообщества.</em></h1></div>
    <CommunityTopic id={id} />
  </div>;
}
