'use client';
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight, UserRound, ShoppingBag, Search, Bell, LayoutGrid, MessageSquare, BriefcaseBusiness, BookOpen, FlaskConical, CalendarDays, Image as ImageIcon, Newspaper, LifeBuoy, Code2, ShieldCheck, Wallet, Users, Sparkles, ChevronRight } from "lucide-react";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { DepartmentMetalMark } from "@/components/department-metal-mark";

type NavIcon = typeof ShoppingBag;
const groups: { title: string; items: [string, string, NavIcon, string][] }[] = [
 {title:"ПЛАТФОРМА",items:[["Маркетплейс","/marketplace",ShoppingBag,"Продукты, инструменты и решения"],["Форум","/community",MessageSquare,"Обсуждения и база знаний"],["Модули экосистемы","/modules",LayoutGrid,"Все сервисы DEPARTMENT"],["Обмен","/exchange",ArrowUpRight,"Обмен и операции"]] },
 {title:"СОЗДАТЬ И РАЗВИВАТЬ",items:[["Creator Studio","/creator",Sparkles,"Публикации и продукты авторов"],["Работа и вакансии","/jobs",BriefcaseBusiness,"Команды и проекты"],["Академия","/academy",BookOpen,"Обучение и материалы"],["Labs","/labs",FlaskConical,"Эксперименты и инструменты"],["Showcase","/showcase",ImageIcon,"Проекты участников"],["Галерея","/gallery",ImageIcon,"Визуальные работы"]] },
 {title:"СООБЩЕСТВО И СЕРВИСЫ",items:[["Партнёрам","/partners",Users,"Партнёрская программа"],["События","/events",CalendarDays,"Календарь сообщества"],["Новости","/news",Newspaper,"Обновления платформы"],["Поддержка","/support",LifeBuoy,"Центр помощи"],["Bug Bounty","/bug-bounty",ShieldCheck,"Сообщить об уязвимости"],["API","/api",Code2,"Документация разработчика"]] },
 {title:"АККАУНТ",items:[["Личный кабинет","/account",UserRound,"Профиль и настройки"],["Кошелёк","/wallet",Wallet,"Баланс и история операций"],["Продвижение","/promotion",ArrowUpRight,"Инструменты продвижения"],["Правила и документы","/legal",ShieldCheck,"Условия платформы"]] }
];
export function SiteHeader(){
 const [open,setOpen]=useState(false);
 const [account,setAccount]=useState<{username:string;displayName?:string|null;roles?:string[]}|null>(null);
 useEffect(()=>{let active=true;fetch("/api/auth/me",{credentials:"same-origin",cache:"no-store"}).then(r=>r.ok?r.json():null).then(d=>{if(active&&d?.user)setAccount(d.user)}).catch(()=>{});return()=>{active=false}},[]);
 useEffect(()=>{if(!open)return;const old=document.body.style.overflow;document.body.style.overflow="hidden";const key=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false)};window.addEventListener("keydown",key);return()=>{document.body.style.overflow=old;window.removeEventListener("keydown",key)}},[open]);
 return <header className="site-header spatial-header">
  <div className="container nav-wrap">
   <Link href="/" className="brand" onClick={()=>setOpen(false)} aria-label="DEPARTMENT — главная"><DepartmentMetalMark size={38}/><span>DEPARTMENT<small>DEVELOPMENT</small></span></Link>
   <nav className="nav-links" aria-label="Основная навигация"><Link href="/marketplace">Маркетплейс</Link><Link href="/community">Форум</Link><Link href="/jobs">Работа</Link><Link href="/modules">Экосистема</Link></nav>
   <div className="nav-actions"><ThemeSwitcher/><Link href={account?"/account":"/account"} className="nav-login">{account?account.displayName||account.username:"Войти"}</Link><Link href="/account?mode=register" className="button button-sm nav-register">Создать аккаунт <ArrowUpRight size={14}/></Link></div>
   <button className="spatial-menu-trigger" aria-label={open?"Закрыть меню":"Открыть меню"} aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?<X size={21}/>:<Menu size={21}/>}<span>МЕНЮ</span></button>
  </div>
  {open&&<div className="spatial-menu-backdrop" onClick={()=>setOpen(false)}>
   <section className="spatial-mega-menu" role="dialog" aria-modal="true" aria-label="Навигация DEPARTMENT" onClick={e=>e.stopPropagation()}>
    <div className="mega-menu-head"><div><span className="eyebrow">DEPARTMENT / NAVIGATION</span><h2>Пространство<br/><em>возможностей.</em></h2></div><button className="mega-close" onClick={()=>setOpen(false)} aria-label="Закрыть меню"><X/></button></div>
    <div className="mega-menu-grid">{groups.map(group=><div className="mega-menu-group" key={group.title}><div className="mega-group-title">{group.title}</div>{group.items.map(([label,href,Icon,desc])=><Link href={href as string} key={href as string} onClick={()=>setOpen(false)} className="mega-menu-link"><span className="mega-link-icon"><Icon size={17}/></span><span><b>{label as string}</b><small>{desc as string}</small></span><ChevronRight size={15} className="mega-link-arrow"/></Link>)}{group.title==="АККАУНТ"&&account?.roles?.some(role=>["THE_CREATOR","OWNER","DEPARTMENT_ADMIN","MODERATOR"].includes(role))&&<Link href="/admin" onClick={()=>setOpen(false)} className="mega-menu-link admin-menu-link"><span className="mega-link-icon"><ShieldCheck size={17}/></span><span><b>Панель управления</b><small>Администрирование и модерация</small></span><ChevronRight size={15} className="mega-link-arrow"/></Link>}</div>)}</div>
    <div className="mega-menu-foot"><div><span className="mega-live-dot"/> ALL SYSTEMS / ONE IDENTITY</div><div className="mega-menu-actions"><Link href="/account" onClick={()=>setOpen(false)}><UserRound size={16}/> {account?"Мой аккаунт":"Войти"}</Link><Link className="button" href="/account?mode=register" onClick={()=>setOpen(false)}>Регистрация <ArrowUpRight size={15}/></Link></div></div>
   </section>
  </div>}
 </header>
}
