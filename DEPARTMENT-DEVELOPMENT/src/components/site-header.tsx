'use client';
import Link from "next/link";
import { useState } from "react";
import { Menu, X, ShoppingBag, ChevronDown } from "lucide-react";
const links=[["Маркетплейс","/marketplace"],["Сообщество","/community"],["Авторам","/creator"],["Партнёрам","/partners"],["Кошелёк","/wallet"]];
export function SiteHeader(){
 const [open,setOpen]=useState(false);
 return <header className="site-header"><div className="container nav-wrap">
  <Link href="/" className="brand"><span className="brand-symbol">D</span><span>DEPARTMENT<small>DEVELOPMENT</small></span></Link>
  <nav className={open?"nav-links open":"nav-links"}>{links.map(([label,href])=><Link key={href} href={href} onClick={()=>setOpen(false)}>{label}</Link>)}</nav>
  <div className="nav-actions"><Link href="/account" className="nav-login">Войти</Link><Link href="/marketplace" className="button button-sm"><ShoppingBag size={15}/> Каталог</Link></div>
  <button className="mobile-menu" aria-label="Открыть меню" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
 </div></header>
}
