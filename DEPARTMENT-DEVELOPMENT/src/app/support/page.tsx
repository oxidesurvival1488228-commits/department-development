import { LifeBuoy } from "lucide-react";
import { SupportDesk } from "@/components/support-desk";
import { getCurrentUser } from "@/lib/auth";

export const dynamic="force-dynamic";
export default async function SupportPage(){
 const user=await getCurrentUser();
 return <div className="container narrow-page"><div className="eyebrow">DEPARTMENT SUPPORT CENTER</div><h1>Чем помочь?</h1><p className="muted">Приватные обращения, статусы и история общения с командой.</p>
 {user?<SupportDesk/>:<div className="notice"><LifeBuoy size={18}/> Для создания обращения войдите в аккаунт.</div>}
 </div>;
}
