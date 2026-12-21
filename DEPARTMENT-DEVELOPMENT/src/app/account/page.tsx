import Link from "next/link";
import Image from "next/image";
import { IdentityPanel } from "@/components/identity-panel";
import { getCurrentUser } from "@/lib/auth";
import { OrderHistory } from "@/components/order-history";
import { ProfileEditor } from "@/components/profile-editor";
import { ArrowUpRight, BriefcaseBusiness, LifeBuoy, MessageSquare, Package, ShoppingBag, Wallet } from "lucide-react";

export const dynamic = "force-dynamic";
const roleNames: Record<string, string> = { THE_CREATOR: "Создатель", OWNER: "Владелец", DEPARTMENT_ADMIN: "Администратор", MODERATOR: "Модератор", DEVELOPER: "Разработчик", CREATOR: "Автор", PARTNER: "Партнёр", MEMBER: "Участник" };
const shortcuts = [
  {title:"Маркетплейс",description:"Покупки и цифровые продукты",href:"/marketplace",icon:ShoppingBag},
  {title:"Мои заказы",description:"История покупок и лицензии",href:"/account#orders",icon:Package},
  {title:"Кошелёк",description:"Баланс и журнал операций",href:"/wallet",icon:Wallet},
  {title:"Форум",description:"Ваши обсуждения и ответы",href:"/community",icon:MessageSquare},
  {title:"Работа",description:"Вакансии и отклики",href:"/jobs",icon:BriefcaseBusiness},
  {title:"Поддержка",description:"Обращения и помощь",href:"/support",icon:LifeBuoy},
];

export default async function AccountPage() {
  const user = await getCurrentUser();
  const canAccessAdmin = Boolean(user?.roles.some(role => ["THE_CREATOR", "OWNER", "DEPARTMENT_ADMIN", "MODERATOR"].includes(role)));
  return <div className="container narrow-page account-hub">
    <div className="eyebrow">DEPARTMENT IDENTITY / PERSONAL SPACE</div>
    <h1>{user ? "Добро пожаловать в аккаунт." : "Ваше пространство."}</h1>
    <p className="muted">Единая точка доступа к продуктам, сообществу и инструментам DEPARTMENT DEVELOPMENT.</p>
    <IdentityPanel initialUser={user ? { username: user.username, displayName: user.displayName } : null} />
    {user && <>
      <ProfileEditor initialProfile={{ username: user.username, displayName: user.displayName || "", avatarUrl: user.avatarUrl || "", bannerUrl: user.bannerUrl || "", bio: user.bio || "" }} />
      <section className="account-profile-strip">
        <div className="account-profile-mark">{user.avatarUrl ? <Image unoptimized src={user.avatarUrl} alt="" width={54} height={54} /> : (user.displayName || user.username).slice(0,1).toUpperCase()}</div>
        <div className="account-profile-data"><span className="eyebrow">SIGNED IN / ACTIVE IDENTITY</span><h2>{user.displayName || user.username}</h2><p>@{user.username} · {user.email || "Email не указан"}</p><div className="account-role-list"><span className="account-role-label">ВАША РОЛЬ</span>{(user.roles.length ? user.roles : ["MEMBER"]).map(role => <span className={"account-role-badge role-" + role.toLowerCase().replace(/_/g, "-")} key={role}>{roleNames[role] || role.replace(/_/g, " ")}</span>)}</div></div>
        <span className="account-status"><i/> АКТИВЕН</span>
      </section>
      <section className="account-shortcuts"><div className="account-section-head"><div><div className="eyebrow">YOUR WORKSPACE</div><h2>Быстрый доступ</h2></div><Link href="/modules" className="text-link">Все модули <ArrowUpRight size={15}/></Link></div>
        <div className="account-shortcut-grid">{shortcuts.map(item=>{const Icon=item.icon;return <Link href={item.href} key={item.href} className="account-shortcut"><span><Icon size={18}/></span><div><b>{item.title}</b><small>{item.description}</small></div><ArrowUpRight size={14}/></Link>})}</div>
      </section>
      {canAccessAdmin && <Link href="/admin" className="button owner-account-link">Открыть панель управления <ArrowUpRight size={16}/></Link>}
      <div id="orders"><OrderHistory /></div>
    </>}
  </div>;
}
