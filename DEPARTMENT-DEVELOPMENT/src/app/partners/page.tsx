import { Link2, ChartNoAxesCombined, GraduationCap, ShieldCheck, WalletCards, Users, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { PartnerPanel } from "@/components/partner-panel";
import { getCurrentUser } from "@/lib/auth";
export const dynamic="force-dynamic";
const benefits=[
 [Link2,"Персональная ссылка","Получите реферальный код и делитесь каталогом DEPARTMENT."],
 [ChartNoAxesCombined,"Прозрачная аналитика","Смотрите атрибутированные переходы и созданные заказы."],
 [GraduationCap,"Материалы партнёра","Используйте правила, описание экосистемы и готовые тезисы."],
 [ShieldCheck,"Честная атрибуция","Учитываются события системы; подозрительная активность не должна превращаться в вознаграждение."],
 [WalletCards,"Финансовая прозрачность","Комиссии будут рассчитываться только по подтверждённым продажам после запуска платёжного контура."],
 [Users,"Прямая связь","Можно обсудить формат сотрудничества напрямую с создателем."]
] as const;
export default async function PartnersPage(){
 const user=await getCurrentUser();
 return <div className="container page-shell">
  <div className="page-intro"><div className="eyebrow">DEPARTMENT PARTNER NETWORK / 01</div><h1>Партнёрство,<br/><em>которое растёт.</em></h1><p>Помогайте развивать экосистему, приводите авторов и пользователей, отслеживайте результат в личном кабинете.</p>
   <div className="hero-actions"><a href="#partner-dashboard" className="button">Стать партнёром <ArrowUpRight size={16}/></a><a href="https://vk.com/leaders" target="_blank" rel="noopener noreferrer" className="button button-ghost">Связаться с создателем</a></div>
  </div>
  <div className="feature-grid">{benefits.map(([Icon,title,desc])=><article className="feature-card" key={title}><Icon size={22}/><h3>{title}</h3><p>{desc}</p></article>)}</div>
  <section className="section" style={{paddingBlock:"58px"}}><div className="section-heading"><div><div className="eyebrow">HOW IT WORKS</div><h2>Три шага к сотрудничеству.</h2></div></div><div className="feature-grid">
   <article className="feature-card"><span className="eyebrow">STEP 01</span><h3>Создайте профиль</h3><p>Зарегистрируйтесь и получите уникальный реферальный код.</p></article>
   <article className="feature-card"><span className="eyebrow">STEP 02</span><h3>Расскажите о DEPARTMENT</h3><p>Размещайте ссылку, знакомьте аудиторию с каталогом и возможностями платформы.</p></article>
   <article className="feature-card"><span className="eyebrow">STEP 03</span><h3>Отслеживайте результат</h3><p>Проверяйте события и статистику. Условия комиссий будут опубликованы до запуска выплат.</p></article>
  </div></section>
  <div id="partner-dashboard">{user?<PartnerPanel/>:<section className="feature-card"><div className="eyebrow">PARTNER DASHBOARD</div><h2>Начните с аккаунта DEPARTMENT</h2><p className="muted">После входа вы сможете создать профиль партнёра и получить реферальный код.</p><Link href="/account" className="button">Войти или зарегистрироваться</Link></section>}</div>
  <section className="partner-terms"><div className="eyebrow">PROGRAM RULES</div><h2>Прозрачные условия</h2><ul><li>Запрещены спам, накрутка переходов и саморефералы.</li><li>Регистрация и переходы не являются подтверждённой продажей.</li><li>Размер и порядок комиссий публикуются отдельно до включения начислений.</li><li>До подключения платёжного провайдера реальные денежные выплаты отключены.</li></ul></section>
  <div className="notice">Связь по вопросам партнёрства: <a href="https://vk.com/leaders" target="_blank" rel="noopener noreferrer">VK @leaders</a> · Discord: <strong>kirill23092014</strong>.</div>
 </div>;
}
