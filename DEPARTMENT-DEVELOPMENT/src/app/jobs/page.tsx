import { JobsBoard } from "@/components/jobs-board";

export const dynamic = "force-dynamic";
export const metadata = { title: "Работа и вакансии DEPARTMENT" };

export default function JobsPage() {
  return <div className="container page-shell">
    <div className="page-intro">
      <div className="eyebrow">DEPARTMENT CAREERS</div>
      <h1>Находим своих.<br/><em>Создаём вместе.</em></h1>
      <p>Вакансии, проектная работа и возможности внутри экосистемы.</p>
    </div>
    <JobsBoard />
  </div>;
}
