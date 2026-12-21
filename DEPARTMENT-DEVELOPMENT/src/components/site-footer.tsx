import Link from "next/link";

const footerGroups = [
  { title: "Платформа", links: [["Маркетплейс", "/marketplace"], ["Сообщество", "/community"], ["Каталог модулей", "/modules"], ["Работа и вакансии", "/jobs"]] },
  { title: "Создавать и расти", links: [["Creator Studio", "/creator"], ["Академия", "/academy"], ["Showcase", "/showcase"], ["Галерея", "/gallery"], ["Партнёрам", "/partners"], ["Продвижение", "/promotion"]] },
  { title: "Инструменты", links: [["Кошелёк", "/wallet"], ["Exchange", "/exchange"], ["API", "/api"], ["Labs", "/labs"], ["Bug Bounty", "/bug-bounty"], ["Поддержка", "/support"]] },
];

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-topline">
          <Link href="/" className="brand" aria-label="DEPARTMENT — главная">
            <span className="brand-symbol">D</span>
            <span>DEPARTMENT<small>DEVELOPMENT</small></span>
          </Link>
          <p>Инфраструктура для тех, кто создаёт цифровое будущее.</p>
        </div>
        <div className="footer-directory">
          {footerGroups.map(group => (
            <nav className="footer-column" aria-label={group.title} key={group.title}>
              <h3>{group.title}</h3>
              {group.links.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}
            </nav>
          ))}
          <div className="footer-column">
            <h3>Аккаунт и связь</h3>
            <Link href="/account">Войти</Link>
            <Link href="/account?mode=register">Создать аккаунт</Link>
            <Link href="/legal">Правила и документы</Link>
            <a href="https://vk.com/leaders" target="_blank" rel="noopener noreferrer">VK · @leaders ↗</a>
            <span>Discord · kirill23092014</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 DEPARTMENT DEVELOPMENT</span>
          <span>Внутренние D-C не являются денежным средством. Платежи и выплаты доступны только при отдельном подключении соответствующей инфраструктуры.</span>
        </div>
      </div>
    </footer>
  );
}
