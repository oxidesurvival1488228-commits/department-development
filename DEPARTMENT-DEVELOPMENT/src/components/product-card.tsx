import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import type { Product } from "@/lib/catalog";
export function ProductCard({product,referralCode}:{product:Product;referralCode?:string}){
 const detailHref=`/marketplace/${product.slug}${referralCode?`?ref=${encodeURIComponent(referralCode)}`:""}`;
 return <article className="product-card">
  <Link href={detailHref} className={`product-art art-${product.art}`} aria-label={`Открыть ${product.title}`}><span className="art-mark">{product.artMark}</span><span className="art-type">{product.category}</span></Link>
  <div className="product-meta"><span>{product.primaryPrefix}</span><span>{product.rating>0?<><Star size={12}/>{product.rating.toFixed(1)}</>:"НОВЫЙ ТОВАР"}</span></div>
  <h3><Link href={`/marketplace/${product.slug}`}>{product.title}</Link></h3>
  <p>{product.shortDescription}</p>
  <div className="product-bottom"><strong>{product.priceLabel}</strong><Link href={`/marketplace/${product.slug}`} aria-label="Подробнее"><ArrowUpRight size={18}/></Link></div>
 </article>
}
