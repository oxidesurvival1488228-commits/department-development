import type { Metadata } from "next";
import { MarketplaceBrowser } from "@/components/marketplace-browser";
export const metadata:Metadata={title:"Маркетплейс цифровых продуктов"};
export default function MarketplacePage(){return <div className="page-shell container"><div className="page-intro"><div className="eyebrow">DEPARTMENT / MARKETPLACE</div><h1>Цифровые продукты.<br/><em>Новые возможности.</em></h1><p>Исследуйте решения от независимых авторов и разработчиков. Используйте направления и поиск, чтобы найти нужное.</p></div><MarketplaceBrowser/></div>}
