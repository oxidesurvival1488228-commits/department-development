import { notFound } from "next/navigation";
import Link from "next/link";
import { findProduct, products } from "@/lib/catalog";
import { ArrowLeft, ShieldCheck } from "lucide-react";
export function generateStaticParams(){return products.map(p=>({slug:p.slug}));}
export default async function ProductPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=findProduct(slug);if(!p)notFound();return <div className="container detail-page"><Link href="/marketplace" className="back-link"><ArrowLeft size={16}/> Назад в каталог</Link><div className="detail-grid"><div className={`detail-art art-${p.art}`}><span>{p.artMark}</span></div><div><div className="eyebrow">{p.primaryPrefix} / {p.category}</div><h1>{p.title}</h1><p className="detail-description">{p.shortDescription}</p><div className="detail-price">{p.priceLabel}</div><div className="notice"><ShieldCheck size={18}/> Покупка и лицензирование будут доступны после подключения аккаунтов и платёжного контура.</div><button className="button" disabled>Покупка пока недоступна</button><p className="muted small">Демонстрационная карточка товара. Это не предложение к оплате.</p></div></div></div>}
