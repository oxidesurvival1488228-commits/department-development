'use client';
import Link from "next/link";
import { useState } from "react";
import { Menu, X, ShoppingBag, ChevronDown, UserPlus } from "lucide-react";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { DepartmentMetalMark } from "@/components/department-metal-mark";

const links = [
  ["Маркетплейс", "/marketplace"],
  ["Форум", "/community"],
  ["Партнёрам", "/partners"],
  ["Работа", "/jobs"],
];
const moreLinks = [
  ["Авторам и студиям", "/creator"],
  ["Модули экосистемы", "/modules"],
  ["Обмен", "/exchange"],
  ["Академия", "/academy"],
  ["Мероприятия", "/events"],
  ["Галерея проектов", "/showcase"],
  ["Новости", "/news"],
  ["Поддержка", "/support"],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="container nav-wrap">
        <Link href="/" className="brand" onClick={() => setOpen(false)} aria-label="DEPARTMENT — главная">
          <DepartmentMetalMark size={38} />
          <span>DEPARTMENT<small>DEVELOPMENT</small></span>
        </Link>
        <nav aria-label="Основная навигация" className={open ? "nav-links open" : "nav-links"}>
          {links.map(([label, href]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>
          ))}
          <details className="nav-more">
            <summary>Ещё <ChevronDown size={13}/></summary>
            <div className="nav-more-menu">
              {moreLinks.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}
            </div>
          </details>
        </nav>
        <div className="nav-actions">
          <ThemeSwitcher />
          <Link href="/account" className="nav-login">Войти</Link>
          <Link href="/account?mode=register" className="button button-sm nav-register"><UserPlus size={15}/> Регистрация</Link>
          <Link href="/marketplace" className="button button-sm"><ShoppingBag size={15}/> Каталог</Link>
        </div>
        <button className="mobile-menu" aria-label={open ? "Закрыть меню" : "Открыть меню"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X/> : <Menu/>}
        </button>
      </div>
    </header>
  );
}
