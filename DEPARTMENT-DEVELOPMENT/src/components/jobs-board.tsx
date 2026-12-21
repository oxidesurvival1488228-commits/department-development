"use client";

import { useEffect, useState } from "react";

type Job = {
  id: string; title: string; description: string; employmentType: string;
  location: string | null; remote: boolean; createdAt: string;
  author: { username: string; displayName: string | null }; applications: number;
};
const types: Record<string, string> = {
  FULL_TIME: "Полная занятость", PART_TIME: "Частичная занятость",
  CONTRACT: "Контракт", INTERNSHIP: "Стажировка",
};

export function JobsBoard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState({ title: "", description: "", employmentType: "FULL_TIME", location: "", remote: true });
  const [application, setApplication] = useState<{ id: string; title: string } | null>(null);
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/jobs", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Не удалось загрузить вакансии.");
      setJobs(data.jobs);
    } catch (e) { setError(e instanceof Error ? e.message : "Ошибка загрузки."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  async function submitJob(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/jobs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Не удалось отправить вакансию.");
      setNotice(data.message); setFormOpen(false);
      setDraft({ title: "", description: "", employmentType: "FULL_TIME", location: "", remote: true });
    } catch (e) { setError(e instanceof Error ? e.message : "Ошибка отправки."); }
    finally { setBusy(false); }
  }

  async function submitApplication(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!application) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch(`/api/jobs/${application.id}/apply`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Не удалось отправить отклик.");
      setNotice(data.message); setApplication(null); setMessage("");
    } catch (e) { setError(e instanceof Error ? e.message : "Ошибка отправки."); }
    finally { setBusy(false); }
  }

  return <section className="jobs-board">
    <div className="jobs-toolbar">
      <div><div className="eyebrow">ОТКРЫТЫЕ ПОЗИЦИИ</div><p className="muted">Вакансии проходят модерацию перед публикацией.</p></div>
      <button className="button" onClick={() => setFormOpen(!formOpen)}>{formOpen ? "Скрыть форму" : "Разместить вакансию"}</button>
    </div>
    {notice && <div className="notice" role="status">{notice}</div>}
    {error && <div className="notice" role="alert">{error}</div>}
    {formOpen && <form className="jobs-form glass-panel" onSubmit={submitJob}>
      <h2>Новая вакансия</h2>
      <label>Название<input required minLength={5} maxLength={120} value={draft.title} onChange={e => setDraft({...draft,title:e.target.value})}/></label>
      <label>Описание<textarea required minLength={30} maxLength={8000} rows={5} value={draft.description} onChange={e => setDraft({...draft,description:e.target.value})}/></label>
      <div className="jobs-form-grid">
        <label>Тип занятости<select value={draft.employmentType} onChange={e => setDraft({...draft,employmentType:e.target.value})}>{Object.entries(types).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
        <label>Локация<input maxLength={120} value={draft.location} onChange={e => setDraft({...draft,location:e.target.value})} placeholder="Город или часовой пояс"/></label>
      </div>
      <label className="jobs-checkbox"><input type="checkbox" checked={draft.remote} onChange={e => setDraft({...draft,remote:e.target.checked})}/> Возможна удалённая работа</label>
      <button className="button" disabled={busy}>{busy ? "Отправка…" : "Отправить на модерацию"}</button>
    </form>}
    {application && <form className="jobs-form glass-panel" onSubmit={submitApplication}>
      <h2>Отклик: {application.title}</h2>
      <label>Сопроводительное сообщение<textarea required minLength={20} maxLength={3000} rows={5} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Расскажите о релевантном опыте и навыках."/></label>
      <div className="jobs-form-actions"><button className="button" disabled={busy}>{busy ? "Отправка…" : "Отправить отклик"}</button><button type="button" className="button button-ghost" onClick={()=>setApplication(null)}>Отмена</button></div>
    </form>}
    {loading ? <div className="notice">Загружаем вакансии…</div> : jobs.length === 0 ? <div className="empty-state"><h3>Пока нет открытых вакансий</h3><p>Новые позиции появятся после проверки модератором.</p></div> :
      <div className="jobs-list">{jobs.map(job=><article className="job-card glass-panel" key={job.id}>
        <div className="job-card-top"><span className="eyebrow">{types[job.employmentType] || job.employmentType}</span><span className="small muted">{new Date(job.createdAt).toLocaleDateString("ru-RU")}</span></div>
        <h2>{job.title}</h2><p className="job-description">{job.description}</p>
        <div className="job-meta"><span>{job.remote ? "Удалённо" : "Офис"}{job.location ? ` · ${job.location}` : ""}</span><span>Автор: {job.author.displayName || job.author.username}</span><span>{job.applications} откликов</span></div>
        <button className="button button-sm" onClick={()=>{setApplication({id:job.id,title:job.title});setMessage("");}}>Откликнуться</button>
      </article>)}</div>}
  </section>;
}
