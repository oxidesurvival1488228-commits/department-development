"use client";

import { useEffect, useState } from "react";

type Order = {
  id:string;orderNumber:string;status:string;totalKopecks:string;createdAt:string;
  items:{title:string;unitPriceKopecks:string;quantity:number}[];
};
const statusLabels:Record<string,string>={PENDING:"Ожидает оплаты",PAID:"Оплачен",PROCESSING:"В обработке",COMPLETED:"Завершён",CANCELLED:"Отменён",REFUNDED:"Возврат"};
function money(kopecks:string){
 return new Intl.NumberFormat("ru-RU",{style:"currency",currency:"RUB",maximumFractionDigits:2}).format(Number(BigInt(kopecks))/100);
}
export function OrderHistory(){
 const [orders,setOrders]=useState<Order[]>([]);
 const [message,setMessage]=useState("Загружаем заказы…");
 useEffect(()=>{
  let active=true;
  fetch("/api/marketplace/orders",{cache:"no-store",credentials:"same-origin"})
   .then(async r=>{const data=await r.json();if(!r.ok)throw new Error(data.error||"Не удалось загрузить заказы.");return data.orders as Order[];})
   .then(data=>{if(active){setOrders(data);setMessage(data.length?"":"У вас пока нет заказов.");}})
   .catch(e=>{if(active)setMessage(e instanceof Error?e.message:"Не удалось загрузить заказы.");});
  return ()=>{active=false;};
 },[]);
 return <section className="order-history">
  <div className="eyebrow">YOUR ORDERS</div><h2>Мои заказы</h2>
  {orders.length?orders.map(order=><article className="order-card" key={order.id}>
   <div className="order-card-head"><strong>{order.orderNumber}</strong><span>{statusLabels[order.status]||order.status}</span></div>
   {order.items.map((item,index)=><div className="order-item" key={index}><span>{item.title} × {item.quantity}</span><span>{money((BigInt(item.unitPriceKopecks)*BigInt(item.quantity)).toString())}</span></div>)}
   <div className="order-card-total"><span>{new Date(order.createdAt).toLocaleDateString("ru-RU")}</span><strong>{money(order.totalKopecks)}</strong></div>
   {order.status==="PENDING"&&<p className="small muted">Заказ создан. Платёжный провайдер ещё не подключён; средства не списаны.</p>}
  </article>):<div className="notice">{message}</div>}
 </section>;
}
