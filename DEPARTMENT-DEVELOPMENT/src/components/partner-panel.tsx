"use client";

import {useEffect,useState} from "react";
type Profile={referralCode:string;tier:string;createdAt?:string};
export function PartnerPanel(){
 const [profile,setProfile]=useState<Profile|null>(null);
 const [events,setEvents]=useState<Record<string,number>>({});
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 async function refresh(){
  try{const r=await fetch("/api/partners/me",{cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Не удалось загрузить профиль.");setProfile(d.profile);setEvents(d.events||{});}
  catch(e){setMessage(e instanceof Error?e.message:"Ошибка загрузки.");}
 }
 useEffect(()=>{void refresh();},[]);
 async function join(){
  setBusy(true);setMessage("");
  try{const r=await fetch("/api/partners/me",{method:"POST",credentials:"same-origin"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Не удалось создать профиль.");setProfile(d.profile);setMessage("Партнёрский профиль создан.");}
  catch(e){setMessage(e instanceof Error?e.message:"Ошибка создания.");}
  finally{setBusy(false);}
 }
 async function copy(){
  if(!profile)return;
  const url=`${window.location.origin}/marketplace?ref=${profile.referralCode}`;
  try{await navigator.clipboard.writeText(url);setMessage("Реферальная ссылка скопирована.");}
  catch{setMessage(url);}
 }
 return <section className="feature-card partner-panel">
  <div className="eyebrow">PARTNER DASHBOARD</div><h2>Ваш партнёрский профиль</h2>
  {profile?<><div className="partner-code"><span>Ваш код</span><strong>{profile.referralCode}</strong></div><div className="overview-grid"><article className="overview-metric"><span>Созданные заказы по ссылке</span><strong>{events.ORDER_CREATED||0}</strong></article><article className="overview-metric"><span>Уровень</span><strong>{profile.tier}</strong></article></div><button className="button" onClick={copy}>Скопировать ссылку</button><p className="small muted">Сейчас фиксируется атрибуция заказов. Вознаграждения начисляются только после внедрения подтверждённой оплаты и антифрода.</p></>:<><p className="muted">Создайте профиль и получите уникальный реферальный код.</p><button className="button" onClick={join} disabled={busy}>{busy?"Создаём…":"Стать партнёром"}</button></>}
  {message&&<p className="small muted" role="status">{message}</p>}
 </section>;
}
