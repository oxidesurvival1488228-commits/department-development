"use client";

import { useEffect, useState } from "react";

type Overview = {
  generatedAt?: string;
  metrics?: Record<string, number>;
  featureFlags?: {key:string;enabled:boolean}[];
  error?: string;
};

const labels: Record<string,string> = {
  users:"Активные пользователи",
  publishedProducts:"Опубликованные товары",
  pendingProducts:"На модерации",
  orders:"Заказы",
  openTickets:"Открытые обращения",
  topics:"Темы сообщества",
  roles:"Роли",
  permissions:"Разрешения",
  auditEvents:"События аудита",
};

export function OverviewPanel({ endpoint, title }: { endpoint: string; title: string }) {
  const [data,setData]=useState<Overview|null>(null);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    let active=true;
    fetch(endpoint,{cache:"no-store",credentials:"same-origin"})
      .then(async r=>{const value=await r.json();if(!r.ok)throw new Error(value.error||"Доступ запрещён.");return value;})
      .then(value=>{if(active)setData(value);})
      .catch(error=>{if(active)setData({error:error instanceof Error?error.message:"Не удалось загрузить данные."});})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[endpoint]);
  return <section className="overview-panel">
    <div className="eyebrow">{title}</div>
    {loading?<div className="notice">Загрузка данных…</div>:data?.error?<div className="notice warning">{data.error}</div>:<>
      <div className="overview-grid">{Object.entries(data?.metrics||{}).map(([key,value])=><article className="overview-metric" key={key}><span>{labels[key]||key}</span><strong>{value.toLocaleString("ru-RU")}</strong></article>)}</div>
      {data?.featureFlags && <div className="feature-card"><h2>Функциональные флаги</h2>{data.featureFlags.length?data.featureFlags.map(flag=><p key={flag.key}>{flag.key}: <strong>{flag.enabled?"Включён":"Выключен"}</strong></p>):<p className="muted">Флаги ещё не созданы.</p>}</div>}
      <p className="small muted">Обновлено: {data?.generatedAt?new Date(data.generatedAt).toLocaleString("ru-RU"):"—"}</p>
    </>}
  </section>;
}
