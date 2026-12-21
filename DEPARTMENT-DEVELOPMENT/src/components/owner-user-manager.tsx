"use client";

import {useEffect,useState} from "react";
type User={id:string;username:string;displayName:string|null;email:string|null;status:string;roles:{code:string;name:string}[]};
export function OwnerUserManager(){
 const [users,setUsers]=useState<User[]>([]);
 const [roles,setRoles]=useState<string[]>([]);
 const [selected,setSelected]=useState<Record<string,string>>({});
 const [error,setError]=useState("");
 const [busy,setBusy]=useState("");
 async function refresh(){
  const r=await fetch("/api/owner/users",{cache:"no-store",credentials:"same-origin"});const d=await r.json();
  if(!r.ok)throw new Error(d.error||"Нет доступа к управлению пользователями.");
  setUsers(d.users);setRoles(d.assignableRoles);
 }
 useEffect(()=>{void refresh().catch(e=>setError(e instanceof Error?e.message:"Ошибка загрузки."));},[]);
 async function change(userId:string,roleCode:string,action:"assign"|"revoke"){
  setBusy(userId+roleCode);setError("");
  try{
   const r=await fetch("/api/owner/users",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({userId,roleCode,action})});
   const d=await r.json();if(!r.ok)throw new Error(d.error||"Не удалось изменить роль.");
   await refresh();
  }catch(e){setError(e instanceof Error?e.message:"Ошибка изменения роли.");}
  finally{setBusy("");}
 }
 return <section className="owner-user-manager"><div className="eyebrow">OWNER ACCESS CONTROL</div><h2>Пользователи и роли</h2>
  {error&&<div className="notice warning">{error}</div>}
  {users.map(user=><article className="owner-user-card" key={user.id}>
   <div className="order-card-head"><strong>{user.displayName||user.username} · @{user.username}</strong><span>{user.status}</span></div>
   {user.email&&<p className="small muted">{user.email}</p>}
   <div className="role-chip-list">{user.roles.map(role=><span className="role-chip" key={role.code}>{role.code}{role.code!=="THE_CREATOR"&&<button aria-label={`Снять роль ${role.code}`} disabled={!!busy} onClick={()=>change(user.id,role.code,"revoke")}>×</button>}</span>)}</div>
   <div className="role-assign-row"><select value={selected[user.id]||""} onChange={e=>setSelected(v=>({...v,[user.id]:e.target.value}))}><option value="">Назначить роль…</option>{roles.filter(code=>!user.roles.some(r=>r.code===code)).map(code=><option key={code} value={code}>{code}</option>)}</select><button className="button button-ghost" disabled={!selected[user.id]||!!busy} onClick={()=>change(user.id,selected[user.id],"assign")}>Назначить</button></div>
  </article>)}
  {!users.length&&!error&&<div className="notice">Пользователи не найдены.</div>}
  <p className="small muted">Роль THE_CREATOR нельзя назначить или снять из интерфейса. Первичное назначение выполняется защищённой процедурой bootstrap.</p>
 </section>;
}
