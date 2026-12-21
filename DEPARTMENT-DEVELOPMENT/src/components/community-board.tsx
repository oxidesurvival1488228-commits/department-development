"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Category = { id: string; name: string; slug: string };
type Topic = {
  id: string; title: string; body: string; pinned: boolean; createdAt: string;
  replies: number; category: { name: string }; author: { username: string; displayName?: string | null };
};

export function CommunityBoard() {
  const [categories,setCategories] = useState<Category[]>([]);
  const [topics,setTopics] = useState<Topic[]>([]);
  const [title,setTitle] = useState("");
  const [body,setBody] = useState("");
  const [categoryId,setCategoryId] = useState("");
  const [query,setQuery] = useState("");
  const [filterCategory,setFilterCategory] = useState("ALL");
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/community/topics",{cache:"no-store"});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Форум недоступен.");
      setCategories(data.categories);
      setTopics(data.topics);
      if (!categoryId && data.categories[0]) setCategoryId(data.categories[0].id);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Форум недоступен.");
    }
  }, [categoryId]);
  useEffect(()=>{ void refresh(); },[refresh]);

  const visibleTopics = topics.filter(topic => {
    const normalizedQuery = query.trim().toLocaleLowerCase("ru");
    const searchable = `${topic.title} ${topic.body} ${topic.author.displayName || topic.author.username}`.toLocaleLowerCase("ru");
    return (!normalizedQuery || searchable.includes(normalizedQuery)) &&
      (filterCategory === "ALL" || topic.category.name === filterCategory);
  });

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const response=await fetch("/api/community/topics",{
        method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",
        body:JSON.stringify({title,body,categoryId})
      });
      const data=await response.json();
      if(!response.ok){setMessage(data.error||"Не удалось создать тему.");return;}
      setTitle("");setBody("");setMessage("Тема отправлена.");await refresh();
    } catch { setMessage("Сервис временно недоступен."); }
    finally { setBusy(false); }
  }

  return <div className="community-board">
    <section className="feature-card">
      <h2>Создать обсуждение</h2>
      <form className="identity-form" onSubmit={submit}>
        <label>Категория<select value={categoryId} onChange={e=>setCategoryId(e.target.value)} required>
          {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
        </select></label>
        <label>Заголовок<input value={title} onChange={e=>setTitle(e.target.value)} minLength={5} maxLength={120} required /></label>
        <label>Сообщение<textarea value={body} onChange={e=>setBody(e.target.value)} minLength={10} maxLength={10000} rows={5} required /></label>
        <button className="button" disabled={busy||!categoryId}>{busy?"Публикуем…":"Опубликовать тему"}</button>
      </form>
      {message && <p className="muted" role="status">{message}</p>}
      <p className="small muted">Для публикации необходим вход в аккаунт.</p>
    </section>
    <div className="community-topics">
      <div className="community-topic-tools">
        <div><div className="eyebrow">LATEST DISCUSSIONS</div><h2>Обсуждения сообщества</h2></div>
        <div className="community-filters">
          <input aria-label="Поиск по темам" placeholder="Найти обсуждение…" value={query} onChange={e=>setQuery(e.target.value)} />
          <select aria-label="Фильтр по категории" value={filterCategory} onChange={e=>setFilterCategory(e.target.value)}>
            <option value="ALL">Все категории</option>
            {categories.map(category=><option key={category.id} value={category.name}>{category.name}</option>)}
          </select>
        </div>
      </div>
      {visibleTopics.length ? visibleTopics.map(topic=><article className="topic-card" key={topic.id}>
        <div className="topic-card-meta"><span>{topic.category.name}</span><span>{new Date(topic.createdAt).toLocaleDateString("ru-RU")}</span></div>
        <h3><Link href={`/community/${topic.id}`}>{topic.pinned?"Закреплено · ":""}{topic.title}</Link></h3>
        <p>{topic.body}</p>
        <div className="topic-card-meta"><span>{topic.author.displayName||topic.author.username}</span><span>{topic.replies} ответов</span></div>
      </article>) : <div className="notice">{topics.length ? "По вашему запросу ничего не найдено. Измените поисковую фразу или категорию." : "Пока нет обсуждений. Можно создать первую тему."}</div>}
    </div>
  </div>;
}
