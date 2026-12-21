"use client";

import { useEffect, useState } from "react";

type Job = { id: string; title: string; description: string; employmentType: string; location: string | null; remote: boolean; createdAt: string; author: { username: string; displayName: string | null }; _count: { applications: number } };

export function JobModeration() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState("");
  async function refresh() {
    try {
      const response = await fetch("/api/admin/jobs", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Нет доступа к очереди вакансий.");
      setJobs(data.jobs);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Ошибка загрузки."); }
  }
  useEffect(() => { void refresh(); }, []);
  async function decide(id: string, status: "PUBLISHED" | "REJECTED") {
    setBusy(id); setMessage("");
    try {
      const response = await fetch("/api/admin/jobs", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ id, status }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Не удалось сохранить решение.");
      setJobs((current) => current.filter((job) => job.id !== id));
      setMessage(status === "PUBLISHED" ? "Вакансия опубликована." : "Вакансия отклонена.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Ошибка модерации."); }
    finally { setBusy(""); }
  }
  return <section className="feature-card job-moderation">
    <div className="eyebrow">JOBS / MODERATION QUEUE</div><h2>Модерация вакансий</h2>
    {jobs.length ? jobs.map((job) => <article className="topic-card" key={job.id}>
      <div className="topic-card-meta"><span>{job.author.displayName || job.author.username}</span><span>{new Date(job.createdAt).toLocaleDateString("ru-RU")}</span></div>
      <h3>{job.title}</h3><p>{job.description}</p>
      <p className="small muted">{job.employmentType} · {job.remote ? "Удалённо" : job.location || "На месте"} · Откликов: {job._count.applications}</p>
      <div className="job-actions"><button className="button" disabled={!!busy} onClick={() => void decide(job.id, "PUBLISHED")}>{busy === job.id ? "Сохраняем…" : "Опубликовать"}</button><button className="button button-secondary" disabled={!!busy} onClick={() => void decide(job.id, "REJECTED")}>Отклонить</button></div>
    </article>) : <p className="muted">Очередь пуста или у текущего аккаунта нет прав модератора.</p>}
    {message && <p className="small muted" role="status">{message}</p>}
  </section>;
}
