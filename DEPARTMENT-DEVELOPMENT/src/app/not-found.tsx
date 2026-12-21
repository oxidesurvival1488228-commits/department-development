import Link from "next/link";
export default function NotFound(){return <div className="container narrow-page"><div className="eyebrow">404 / NOT FOUND</div><h1>Страница не найдена.</h1><p className="muted">Возможно, адрес изменился или страница ещё не создана.</p><Link className="button" href="/">Вернуться на главную</Link></div>}
