import Link from "next/link";
export function SiteFooter(){return <footer className="footer"><div className="container footer-inner">
 <Link href="/" className="brand"><span className="brand-symbol">D</span><span>DEPARTMENT<small>DEVELOPMENT</small></span></Link>
 <div className="footer-links"><Link href="/marketplace">Маркетплейс</Link><Link href="/community">Сообщество</Link><Link href="/partners">Партнёрам</Link><Link href="/support">Поддержка</Link><Link href="/legal">Документы</Link></div>
 <div className="footer-contact"><span>Связь с создателем</span><a href="https://vk.com/leaders" target="_blank" rel="noopener noreferrer">VK · @leaders ↗</a><span>Discord · kirill23092014</span></div>
 <span className="copyright">© 2026 DEPARTMENT DEVELOPMENT</span>
 </div></footer>}
