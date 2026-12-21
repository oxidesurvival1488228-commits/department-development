"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function PurchaseButton({ productId, referralCode }: { productId: string; referralCode?: string }) {
  const router = useRouter();
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function createOrder(){
    setBusy(true);setMessage("");
    try{
      const response=await fetch("/api/marketplace/orders",{
        method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",
        body:JSON.stringify({items:[{productId,quantity:1}]})
      });
      const data=await response.json();
      if(!response.ok){setMessage(data.error||"Не удалось создать заказ.");return;}
      setMessage(`Заказ ${data.order.orderNumber} создан. ${data.payment.message}`);
      router.refresh();
    }catch{setMessage("Сервис временно недоступен.");}
    finally{setBusy(false);}
  }
  return <div className="purchase-action">
    <button className="button" onClick={createOrder} disabled={busy}>{busy?"Создаём заказ…":"Оформить заказ"}</button>
    {message&&<p className="small muted" role="status">{message}</p>}
  </div>;
}
