"use client";

import {useEffect,useState} from "react";
type Ticket={id:string;subject:string;status:string;userName:string;createdAt:string;messages:{id:string;body:string;authorId:string;createdAt:string}[]};
const statuses:Record<string,string>={OPEN:"Открыто",IN_PROGRESS:"В работе",WAITING_FOR_USER:"Ожидает ответа",RESOLVED:"Решено",CLOSED:"Закрыто"};
export function SupportInbox(){
 const [tickets,setTickets]=useState<Ticket[]>([]);
 const [drafts,setDrafts]=useState<Record<string,string>>({});
 const [error,setError]=useState("");
 const [busy,setBusy]=useState("");
 async function refresh(){
  try{const r=await fetch("/api/admin/support/tickets",{cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Нет доступа.");setTickets(d.tickets);setError("");}
  catch(e){setError(e instanceof Error?e.message:"Ошибка загрузки.");}
 }
 useEffect(()=>{void refresh();},[]);
 async function send(id:string,status?:string){
  const message=drafts[id]?.trim();if(!message)return;setBusy(id);setError("");
  try{const r=await fetch(`/api/admin/support/tickets/${id}/messages`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message,status}),credentials:"same-origin"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Не удалось отправить ответ.");setDrafts(v=>({...v,[id]:""}));await refresh();}
  catch(e){setError(e instanceof Error?e.message:"Ошибка отправки.");}
  finally{setBusy("");}
 }
 return <section className="moderation-queue"><div className="eyebrow">SUPPORT OPERATIONS</div><h2>Входящие обращения</h2>
  {error&&<div className="notice warning">{error}</div>}
  {tickets.length?tickets.map(t=><article className="support-ticket" key={t.id}>
   <div className="order-card-head"><strong>{t.subject}</strong><span>{statuses[t.status]||t.status}</span></div>
   <p className="small muted">От: {t.userName} · {new Date(t.createdAt).toLocaleString("ru-RU")}</p>
   {t.messages.map(m=><div className="support-message" key={m.id}><p>{m.body}</p><span>{new Date(m.createdAt).toLocaleString("ru-RU")}</span></div>)}
   <div className="identity-form"><label>Ответ команды<textarea rows={3} maxLength={5000} value={drafts[t.id]||""} onChange={e=>setDrafts(v=>({...v,[t.id]:e.target.value}))}/></label>
    <div className="filter-row"><button className="button" disabled={busy===t.id||!(drafts[t.id]||"").trim()} onClick={()=>send(t.id,"WAITING_FOR_USER")}>Ответить</button><button className="button button-ghost" disabled={busy===t.id||!(drafts[t.id]||"").trim()} onClick={()=>send(t.id,"RESOLVED")}>Ответить и решить</button></div>
   </div>
  </article>):!error&&<div className="notice">Открытых обращений нет.</div>}
 </section>;
}
