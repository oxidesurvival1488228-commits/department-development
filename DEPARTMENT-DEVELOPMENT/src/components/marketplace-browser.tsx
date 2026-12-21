'use client';
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/catalog";
import { prefixGroups } from "@/lib/catalog";

type ApiProduct = {id:string;slug:string;title:string;description:string;priceKopecks:string;prefixes:{code:string;label:string;group:string}[]};

export function MarketplaceBrowser(){
 const searchParams=useSearchParams();
 const referralCode=searchParams.get("ref")||undefined;
 const [query,setQuery]=useState("");
 const [prefix,setPrefix]=useState("Все направления");
 const [sort,setSort]=useState("popular");
 const [products,setProducts]=useState<Product[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");

 useEffect(()=>{
  let active=true;
  fetch("/api/marketplace/products",{cache:"no-store"})
   .then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error||"Каталог недоступен.");return data.products as ApiProduct[];})
   .then(items=>{if(!active)return;setProducts(items.map((item,index)=>{
     const group=item.prefixes[0]?.group||"Другие";
     const prefixLabel=item.prefixes[0]?.label||item.prefixes[0]?.code||"DEPARTMENT";
     const rubles=Number(BigInt(item.priceKopecks))/100;
     const art=["violet","blue","green","pink","orange"][index%5];
     return {id:item.id,slug:item.slug,title:item.title,shortDescription:item.description,category:"DIGITAL PRODUCT",group,primaryPrefix:prefixLabel,price:rubles,priceLabel:new Intl.NumberFormat("ru-RU",{style:"currency",currency:"RUB",maximumFractionDigits:2}).format(rubles),rating:0,art,artMark:item.title.slice(0,1).toUpperCase()};
   }));})
   .catch(e=>{if(active)setError(e instanceof Error?e.message:"Каталог недоступен.");})
   .finally(()=>{if(active)setLoading(false);});
  return ()=>{active=false;};
 },[]);

 const availableGroups=useMemo(()=>["Все направления",...new Set(products.map(p=>p.group))],[products]);
 const filtered=useMemo(()=>products.filter(p=>(prefix==="Все направления"||p.group===prefix)&&`${p.title} ${p.shortDescription} ${p.primaryPrefix}`.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>sort==="price-low"?a.price-b.price:sort==="price-high"?b.price-a.price:0),[query,prefix,sort,products]);
 return <section>
  <div className="market-tools"><label className="search-box"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Поиск цифровых продуктов..."/>{query&&<button onClick={()=>setQuery("")} aria-label="Очистить"><X size={16}/></button>}</label>
  <label className="sort-box"><SlidersHorizontal size={16}/><select value={sort} onChange={e=>setSort(e.target.value)}><option value="popular">Сначала новые</option><option value="price-low">Сначала дешевле</option><option value="price-high">Сначала дороже</option></select></label></div>
  <div className="filter-row">{availableGroups.map(g=><button key={g} className={prefix===g?"filter-chip active":"filter-chip"} onClick={()=>setPrefix(g)}>{g}</button>)}</div>
  <div className="results-line"><span>Найдено: {filtered.length}</span><span>Публикации проходят модерацию</span></div>
  {loading?<div className="notice">Загружаем каталог…</div>:error?<div className="notice warning">{error}</div>:filtered.length?<div className="product-grid">{filtered.map(p=><ProductCard key={p.id} product={p} referralCode={referralCode}/>)}</div>:<div className="empty-state"><h3>Пока нет опубликованных товаров</h3><p>Каталог показывает только товары, прошедшие модерацию. Демонстрационные карточки не выдаются за реальные предложения.</p><button className="button button-ghost" onClick={()=>{setQuery("");setPrefix("Все направления")}}>Сбросить фильтры</button></div>}
 </section>
}
