"use client";

import {FormEvent,useCallback,useEffect,useState} from "react";
type Prefix={code:string;label:string;group:string;required:boolean};
type Product={id:string;title:string;slug:string;status:string;description:string;priceKopecks:string;createdAt:string;prefixes:{code:string;label:string;primary:boolean}[];versions:number;orderItems:number};
const statusLabels:Record<string,string>={DRAFT:"Черновик",PENDING_REVIEW:"На модерации",PUBLISHED:"Опубликован",REJECTED:"Отклонён",ARCHIVED:"Архив"};
function toKopecks(value:string){
 const normalized=value.trim().replace(",",".");
 if(!/^\d{1,10}(?:\.\d{1,2})?$/.test(normalized))return null;
 const [whole,fraction=""]=normalized.split(".");
 return (BigInt(whole)*100n+BigInt(fraction.padEnd(2,"0"))).toString();
}
export function CreatorStudio(){
 const [prefixes,setPrefixes]=useState<Prefix[]>([]);
 const [products,setProducts]=useState<Product[]>([]);
 const [title,setTitle]=useState("");
 const [slug,setSlug]=useState("");
 const [description,setDescription]=useState("");
 const [price,setPrice]=useState("");
 const [primary,setPrimary]=useState("");
 const [additional,setAdditional]=useState<string[]>([]);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const refresh=useCallback(async ()=>{
  const [p,items]=await Promise.all([fetch("/api/marketplace/prefixes",{cache:"no-store"}),fetch("/api/creator/products",{cache:"no-store",credentials:"same-origin"})]);
  const pd=await p.json();const id=await items.json();
  if(!p.ok||!items.ok)throw new Error(id.error||pd.error||"Не удалось загрузить студию.");
  setPrefixes(pd.prefixes);setProducts(id.products);
  if(!primary&&pd.prefixes[0])setPrimary(pd.prefixes[0].code);
 },[primary]);
 useEffect(()=>{void refresh().catch(e=>setMessage(e instanceof Error?e.message:"Ошибка загрузки."));},[refresh]);
 function updateTitle(value:string){setTitle(value);if(!slug)setSlug(value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""));}
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const priceKopecks=toKopecks(price);
  if(!priceKopecks||BigInt(priceKopecks)<=0n){setMessage("Укажите корректную цену в рублях.");return;}
  setBusy(true);setMessage("");
  try{
   const response=await fetch("/api/marketplace/products",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({title,slug,description,priceKopecks,primaryPrefixCode:primary,additionalPrefixCodes:additional})});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"Не удалось отправить товар.");
   setTitle("");setSlug("");setDescription("");setPrice("");setAdditional([]);setMessage("Товар отправлен на модерацию.");await refresh();
  }catch(e){setMessage(e instanceof Error?e.message:"Ошибка публикации.");}
  finally{setBusy(false);}
 }
 return <div className="creator-studio">
  <section className="feature-card"><div className="eyebrow">NEW PRODUCT</div><h2>Новая публикация</h2>
   <form className="identity-form" onSubmit={submit}>
    <label>Название<input value={title} onChange={e=>updateTitle(e.target.value)} minLength={3} maxLength={100} required/></label>
    <label>Адрес товара (slug)<input value={slug} onChange={e=>setSlug(e.target.value)} pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={90} required/></label>
    <label>Описание<textarea value={description} onChange={e=>setDescription(e.target.value)} minLength={20} maxLength={10000} rows={5} required/></label>
    <label>Цена, ₽<input inputMode="decimal" value={price} onChange={e=>setPrice(e.target.value)} placeholder="1490.00" required/></label>
    <label>Основное направление<select value={primary} onChange={e=>setPrimary(e.target.value)} required>{prefixes.map(p=><option key={p.code} value={p.code}>{p.group} · {p.label}</option>)}</select></label>
    <div className="prefix-pick"><span className="small muted">Дополнительные префиксы</span>{prefixes.filter(p=>p.code!==primary).map(p=><label className="prefix-option" key={p.code}><input type="checkbox" checked={additional.includes(p.code)} onChange={e=>setAdditional(old=>e.target.checked?[...old,p.code]:old.filter(x=>x!==p.code))}/>{p.label}</label>)}</div>
    <button className="button" disabled={busy||!prefixes.length}>{busy?"Отправляем…":"Отправить на модерацию"}</button>
   </form>
   {message&&<p className="small muted" role="status">{message}</p>}
   <p className="small muted">Публикация появится в каталоге только после проверки. Загрузка файлов и автоматическая выдача лицензий подключаются отдельным этапом.</p>
  </section>
  <section className="creator-products"><div className="eyebrow">YOUR PRODUCTS</div><h2>Мои публикации</h2>
   {products.length?products.map(p=><article className="creator-product" key={p.id}><div className="order-card-head"><strong>{p.title}</strong><span>{statusLabels[p.status]||p.status}</span></div><p className="small muted">{p.slug} · {p.prefixes.map(x=>x.label).join(", ")}</p><div className="order-card-total"><span>{p.versions} версий · {p.orderItems} позиций в заказах</span><strong>{new Intl.NumberFormat("ru-RU",{style:"currency",currency:"RUB"}).format(Number(BigInt(p.priceKopecks))/100)}</strong></div></article>):<div className="notice">Вы ещё не публиковали товары.</div>}
  </section>
 </div>;
}
