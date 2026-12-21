"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Author = { username: string; displayName?: string | null; avatarUrl?: string | null; roles?: string[] };
type Post = { id: string; body: string; createdAt: string; author: Author };
type Topic = { id: string; title: string; body: string; pinned: boolean; createdAt: string; category: { name: string; slug: string }; author: Author };

export function CommunityTopic({ id }: { id: string }) {
  const [topic, setTopic] = useState<Topic | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [body, setBody] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const response = await fetch(`/api/community/topics/${encodeURIComponent(id)}/posts`, { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Не удалось загрузить обсуждение.");
    setTopic(data.topic);
    setPosts(data.posts);
  }, [id]);

  useEffect(() => { void refresh().catch((error) => setMessage(error instanceof Error ? error.message : "Ошибка загрузки.")); }, [refresh]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/community/topics/${encodeURIComponent(id)}/posts`, {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Не удалось отправить ответ.");
      setBody("");
      setPosts((current) => [...current, data.post]);
      setMessage("Ответ опубликован.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Сервис временно недоступен.");
    } finally { setBusy(false); }
  }

  if (!topic) return <section className="feature-card"><p className="muted">{message || "Загружаем обсуждение…"}</p><Link href="/community">Вернуться в сообщество</Link></section>;

  return <div className="community-topic-detail">
    <Link className="text-link" href="/community">← Все обсуждения</Link>
    <article className="topic-card topic-detail-card">
      <div className="topic-card-meta"><span>{topic.category.name}</span><span>{new Date(topic.createdAt).toLocaleString("ru-RU")}</span></div>
      <h1>{topic.pinned ? "Закреплено · " : ""}{topic.title}</h1>
      <p className="muted">Автор: {topic.author.displayName || topic.author.username} {(topic.author.roles||[]).map(role=><span className={"forum-role forum-role-"+role.toLowerCase().replace(/_/g,"-")} key={role}>{({THE_CREATOR:"Создатель",OWNER:"Владелец",DEPARTMENT_ADMIN:"Администратор",MODERATOR:"Модератор",DEVELOPER:"Разработчик",CREATOR:"Автор",PARTNER:"Партнёр",MEMBER:"Участник"} as Record<string,string>)[role]||role}</span>)}</p>
      <div className="topic-body">{topic.body}</div>
    </article>
    <section className="community-replies">
      <div className="eyebrow">DISCUSSION · {posts.length} ОТВЕТОВ</div>
      {posts.length ? posts.map((post) => <article className="topic-card reply-card" key={post.id}>
        <div className="topic-card-meta"><strong>{post.author.displayName || post.author.username}</strong> {(post.author.roles||[]).map(role=><span className={"forum-role forum-role-"+role.toLowerCase().replace(/_/g,"-")} key={role}>{({THE_CREATOR:"Создатель",OWNER:"Владелец",DEPARTMENT_ADMIN:"Администратор",MODERATOR:"Модератор",DEVELOPER:"Разработчик",CREATOR:"Автор",PARTNER:"Партнёр",MEMBER:"Участник"} as Record<string,string>)[role]||role}</span>)<span>{new Date(post.createdAt).toLocaleString("ru-RU")}</span></div>
        <p>{post.body}</p>
      </article>) : <div className="notice">Пока нет ответов. Начните обсуждение.</div>}
    </section>
    <section className="feature-card">
      <h2>Ваш ответ</h2>
      <form className="identity-form" onSubmit={submit}>
        <label>Сообщение<textarea value={body} onChange={(event) => setBody(event.target.value)} minLength={2} maxLength={5000} rows={4} required placeholder="Поделитесь мнением или задайте вопрос…" /></label>
        <button className="button" disabled={busy || body.trim().length < 2}>{busy ? "Отправляем…" : "Опубликовать ответ"}</button>
      </form>
      {message && <p className="small muted" role="status">{message}</p>}
      <p className="small muted">Для ответа необходимо войти в аккаунт.</p>
    </section>
  </div>;
}
