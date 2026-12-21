import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { PurchaseButton } from "@/components/purchase-button";

export const dynamic = "force-dynamic";

export default async function ProductPage({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{ref?:string}>}) {
  const [{slug},{ref}]=await Promise.all([params,searchParams]);
  const product=await prisma.product.findFirst({
    where:{slug,status:"PUBLISHED"},
    include:{
      seller:{select:{username:true,displayName:true}},
      prefixes:{include:{prefix:true}},
    },
  });
  if(!product) notFound();
  const user=await getCurrentUser();
  const rubles=Number(product.priceKopecks)/100;
  const price=new Intl.NumberFormat("ru-RU",{style:"currency",currency:"RUB",maximumFractionDigits:2}).format(rubles);
  const prefix=product.prefixes.map(item=>item.prefix.label).join(" · ");
  const ownProduct=user?.id===product.sellerId;
  return <div className="container detail-page">
    <Link href="/marketplace" className="back-link"><ArrowLeft size={16}/> Назад в каталог</Link>
    <div className="detail-grid">
      <div className="detail-art art-violet"><span>{product.title.slice(0,1).toUpperCase()}</span></div>
      <div>
        <div className="eyebrow">{prefix||"DEPARTMENT MARKETPLACE"} / DIGITAL PRODUCT</div>
        <h1>{product.title}</h1>
        <p className="detail-description">{product.description}</p>
        <p className="muted small">Автор: {product.seller.displayName||product.seller.username}</p>
        <div className="detail-price">{price}</div>
        <div className="notice"><ShieldCheck size={18}/> Заказ фиксирует цену и товар. Оплата пока не подключена.</div>
        {ownProduct?<div className="notice">Это ваш товар. Заказать собственную публикацию нельзя.</div>:user?<PurchaseButton productId={product.id} referralCode={ref}/>:<Link className="button" href="/account">Войти, чтобы оформить заказ</Link>}
        <p className="muted small">Не производите оплату вне платформы. Заказ не означает списание средств.</p>
      </div>
    </div>
  </div>;
}
