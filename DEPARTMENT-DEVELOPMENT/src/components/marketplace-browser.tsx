'use client';
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { products, prefixGroups } from "@/lib/catalog";
export function MarketplaceBrowser(){
 const [query,setQuery]=useState(""); const [prefix,setPrefix]=useState("Все направления"); const [sort,setSort]=useState("popular");
 const filtered=useMemo(()=>products.filter(p=>(prefix==="Все направления"||p.group===prefix)&&`${p.title} ${p.shortDescription} ${p.primaryPrefix}`.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>sort==="price-low"?a.price-b.price:sort==="price-high"?b.price-a.price:b.rating-a.rating),[query,prefix,sort]);
 return <section>
  <div className="market-tools"><label className="search-box"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Поиск цифровых продуктов..."/>{query&&<button onClick={()=>setQuery("")} aria-label="Очистить"><X size={16}/></button>}</label>
  <label className="sort-box"><SlidersHorizontal size={16}/><select value={sort} onChange={e=>setSort(e.target.value)}><option value="popular">Сначала популярные</option><option value="price-low">Сначала дешевле</option><option value="price-high">Сначала дороже</option></select></label></div>
  <div className="filter-row">{["Все направления",...prefixGroups].map(g=><button key={g} className={prefix===g?"filter-chip active":"filter-chip"} onClick={()=>setPrefix(g)}>{g}</button>)}</div>
  <div className="results-line"><span>Найдено: {filtered.length}</span><span>Демонстрационный каталог</span></div>
  {filtered.length?<div className="product-grid">{filtered.map(p=><ProductCard key={p.id} product={p}/>)}</div>:<div className="empty-state"><h3>Ничего не найдено</h3><p>Измените запрос или выберите другое направление.</p><button className="button button-ghost" onClick={()=>{setQuery("");setPrefix("Все направления")}}>Сбросить фильтры</button></div>}
 </section>
}
