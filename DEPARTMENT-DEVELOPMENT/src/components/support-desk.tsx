"use client";

import { FormEvent,useEffect,useState } from "react";
type Message={id:string;authorId:string;body:string;createdAt:string};
type Ticket={id:string;subject:string;status:string;createdAt:string;messages:Message[]};
const statuses:Record<string,string>={OPEN:"Открыто",IN_PROGRESS:"В работе",WAITING_FOR_USER:"Ожидает ответа",RESOLVED:"Решено",CLOSED:"Закрыто"};
export function SupportDesk(){
 const [tickets,setTickets]=useState<Ticket[]>([]);
 const [subject,setSubject]=useState("");
 const [message,setMessage]=useState("");
 const [reply,setReply]=useState<Record<string,string>>({});
 const [notice,setNotice]=useState("");
 const [busy,setBusy]=useState(false);
 async function refresh(){
  try{const r=await fetch("/api/support/tickets",{cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Не удалось загрузить обращения.");setTickets(d.tickets);}
  catch(e){setNotice(e instanceof Error?e.message:"Ошибка загрузки.");}
 }
 useEffect(()=>{void refresh();},[]);
 async function create(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setNotice("");
  try{const r=await fetch("/api/support/tickets",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({subject,message}),credentials:"same-origin"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Не удалось создать обращение.");setSubject("");setMessage("");setNotice("Обращение создано.");await refresh();}
  catch(e){setNotice(e instanceof Error?e.message:"Ошибка отправки.");}
  finally{setBusy(false);}
 }
 async function sendReply(id:string){
  const text=reply[id]?.trim();if(!text)return;setBusy(true);setNotice("");
  try{const r=await fetch(`/api/support/tickets/${id}/messages`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:text}),credentials:"same-origin"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Не удалось отправить сообщение.");setReply(v=>({...v,[id]:""}));await refresh();}
  catch(e){setNotice(e instanceof Error?e.message:"Ошибка отправки.");}
  finally{setBusy(false);}
 }
 return <div className="support-desk">
  <section className="feature-card"><h2>Новое обращение</h2><form className="identity-form" onSubmit={create}>
   <label>Тема<input value={subject} onChange={e=>setSubject(e.target.value)} minLength={5} maxLength={120} required/></label>
   <label>Опишите вопрос<textarea value={message} onChange={e=>setMessage(e.target.value)} minLength={10} maxLength={5000} rows={5} required/></label>
   <button className="button" disabled={busy}>{busy?"Отправляем…":"Отправить обращение"}</button>
  </form></section>
  {notice&&<div className="notice" role="status">{notice}</div>}
  <section className="support-ticket-list"><div className="eyebrow">YOUR REQUESTS</div><h2>История обращений</h2>
   {tickets.length?tickets.map(ticket=><article className="support-ticket" key={ticket.id}>
    <div className="order-card-head"><strong>{ticket.subject}</strong><span>{statuses[ticket.status]||ticket.status}</span></div>
    {ticket.messages.map(m=><div className="support-message" key={m.id}><p>{m.body}</p><span>{new Date(m.createdAt).toLocaleString("ru-RU")}</span></div>)}
    {ticket.status!=="CLOSED"&&ticket.status!=="RESOLVED"&&<div className="identity-form"><label>Ваш ответ<textarea rows={2} value={reply[ticket.id]||""} onChange={e=>setReply(v=>({...v,[ticket.id]:e.target.value}))} maxLength={5000}/></label><button className="button button-ghost" disabled={busy||!(reply[ticket.id]||"").trim()} onClick={()=>sendReply(ticket.id)}>Ответить</button></div>}
   </article>):<div className="notice">Обращений пока нет.</div>}
  </section>
 </div>;
}
