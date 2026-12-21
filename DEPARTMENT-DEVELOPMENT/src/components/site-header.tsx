'use client';
import Link from "next/link";
import { useState } from "react";
import { Menu, X, ShoppingBag } from "lucide-react";
import { ThemeSwitcher } from "@/components/theme-switcher";

const links = [
  ["Маркетплейс", "/marketplace"],
  ["Форум", "/community"],
  ["Партнёрам", "/partners"],
  ["Работа", "/jobs"],
  ["Авторам", "/creator"],
  ["Экосистема", "/modules"],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="container nav-wrap">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-symbol">D</span>
          <span>DEPARTMENT<small>DEVELOPMENT</small></span>
        </Link>
        <nav aria-label="Основная навигация" className={open ? "nav-links open" : "nav-links"}>
          {links.map(([label, href]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>
          ))}
        </nav>
        <div className="nav-actions">
          <ThemeSwitcher />
          <Link href="/account" className="nav-login">Аккаунт</Link>
          <Link href="/marketplace" className="button button-sm"><ShoppingBag size={15}/> Каталог</Link>
        </div>
        <button className="mobile-menu" aria-label={open ? "Закрыть меню" : "Открыть меню"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X/> : <Menu/>}
        </button>
      </div>
    </header>
  );
}
