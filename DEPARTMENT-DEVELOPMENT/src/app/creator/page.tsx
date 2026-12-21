import { Code2, FilePlus2, BarChart3 } from "lucide-react";
import { CreatorStudio } from "@/components/creator-studio";
import { getCurrentUser } from "@/lib/auth";

export const dynamic="force-dynamic";
export default async function CreatorPage(){
 const user=await getCurrentUser();
 return <div className="container page-shell"><div className="page-intro"><div className="eyebrow">DEPARTMENT CREATOR STUDIO</div><h1>Создавайте.<br/><em>Публикуйте. Развивайтесь.</em></h1><p>Рабочее пространство независимых авторов и разработчиков.</p></div>
 <div className="feature-grid">{[[FilePlus2,"Публикация продуктов","Карточки, префиксы, цены и модерация."],[Code2,"Версии и обновления","Основа каталога версий и истории релизов."],[BarChart3,"Статистика автора","Публикации и заказы по каждому продукту."]].map(([Icon,title,desc])=><article className="feature-card" key={title as string}><Icon size={22}/><h3>{title as string}</h3><p>{desc as string}</p></article>)}</div>
 {user?<CreatorStudio/>:<div className="notice">Войдите в аккаунт, чтобы управлять публикациями.</div>}
 </div>;
}
