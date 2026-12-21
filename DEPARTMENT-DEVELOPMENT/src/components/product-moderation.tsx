"use client";

import { useEffect,useState } from "react";
type Product={id:string;title:string;slug:string;description:string;priceKopecks:string;createdAt:string;seller:string};
export function ProductModeration(){
 const [items,setItems]=useState<Product[]>([]);
 const [error,setError]=useState("");
 const [busy,setBusy]=useState("");
 async function refresh(){
  try{const r=await fetch("/api/admin/products/pending",{cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Не удалось загрузить очередь.");setItems(d.products);setError("");}
  catch(e){setError(e instanceof Error?e.message:"Ошибка загрузки.");}
 }
 useEffect(()=>{void refresh();},[]);
 async function review(id:string,action:"publish"|"reject"){
  setBusy(id);setError("");
  try{
   const r=await fetch(`/api/admin/products/${id}/review`,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({action})});
   const d=await r.json();if(!r.ok)throw new Error(d.error||"Не удалось обработать товар.");
   setItems(current=>current.filter(item=>item.id!==id));
  }catch(e){setError(e instanceof Error?e.message:"Ошибка обработки.");}
  finally{setBusy("");}
 }
 return <section className="moderation-queue">
  <div className="eyebrow">MARKETPLACE MODERATION</div><h2>Очередь публикаций</h2>
  {error&&<div className="notice warning">{error}</div>}
  {!items.length?<div className="notice">Очередь пуста или нет доступа к модерации.</div>:items.map(item=><article className="moderation-card" key={item.id}>
   <div className="order-card-head"><strong>{item.title}</strong><span>{item.seller}</span></div>
   <p>{item.description}</p>
   <div className="order-card-total"><span>{new Date(item.createdAt).toLocaleString("ru-RU")}</span><strong>{new Intl.NumberFormat("ru-RU",{style:"currency",currency:"RUB"}).format(Number(BigInt(item.priceKopecks))/100)}</strong></div>
   <div className="filter-row"><button className="button" disabled={!!busy} onClick={()=>review(item.id,"publish")}>{busy===item.id?"Обрабатываем…":"Опубликовать"}</button><button className="button button-ghost" disabled={!!busy} onClick={()=>review(item.id,"reject")}>Отклонить</button></div>
  </article>)}
 </section>;
}
