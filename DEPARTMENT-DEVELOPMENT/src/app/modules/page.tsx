import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
const groups=[
 {title:"Платформа и экономика",items:[
  ["Marketplace","/marketplace","Каталог цифровых продуктов и авторов.","LIVE"],
  ["Community","/community","Обсуждения, темы и ответы участников.","LIVE"],
  ["Identity","/account","Профиль, вход и управление аккаунтом.","LIVE"],
  ["Partners","/partners","Реферальный профиль и партнёрская аналитика.","LIVE"],
  ["Exchange","/exchange","Правила внутренней экономики D-C.","INFO"],
  ["Wallet","/wallet","Баланс и история операций.","LIVE"],
  ["Creator Studio","/creator","Публикация и управление продуктами.","LIVE"],
  ["Custom Development","/custom-development","Запрос индивидуальной разработки.","OPEN"],
 ]},
 {title:"Инструменты и развитие",items:[
  ["Academy","/academy","Обучающие направления и материалы.","OPEN"],
  ["Labs","/labs","Эксперименты и предложения новых функций.","OPEN"],
  ["Free Zone","/free-zone","Свободные ресурсы и материалы сообщества.","OPEN"],
  ["Jobs","/jobs","Вакансии, публикации и отклики.","LIVE"],
  ["Events","/events","События, встречи и предложения активностей.","OPEN"],
  ["Showcase","/showcase","Витрина проектов участников.","OPEN"],
  ["News","/news","Официальные обновления и релизы.","OPEN"],
  ["Gallery","/gallery","Визуальные работы и подборки.","OPEN"],
  ["Bug Bounty","/bug-bounty","Ответственное сообщение об уязвимостях.","OPEN"],
  ["API","/api","Запрос доступа к интеграциям.","REQUEST"],
  ["Request Center","/support","Обращения и предложения команде.","LIVE"],
 ]},
 {title:"Управление и безопасность",items:[
  ["Admin Panel","/admin","Модерация и операционные показатели.","ROLE"],
  ["Owner Control Center","/owner","Контроль экосистемы для создателя.","OWNER"],
  ["Security","/support","Сообщить о проблеме безопасности.","OPEN"],
  ["Prefix Manager","/admin","Управление системными префиксами.","ROLE"],
  ["Role & Permission Studio","/admin","Роли и права доступа.","ROLE"],
  ["Commission Control","/partners","Партнёрская программа и условия.","ROLE"],
  ["Financial Center","/wallet","Внутренний финансовый журнал и D-C.","LIVE"],
  ["Promotion Center","/promotion","Планирование продвижения и кампаний.","OPEN"],
  ["Auto Promotion","/promotion","Инструменты продвижения и аналитики.","OPEN"],
 ]},
];
const labels:Record<string,string>={LIVE:"Рабочий раздел",OPEN:"Приём предложений",INFO:"Правила и информация",REQUEST:"Доступ по запросу",ROLE:"Требуются права",OWNER:"Только создатель"};
export default function ModulesPage(){return <div className="container page-shell"><div className="page-intro"><div className="eyebrow">THE DEPARTMENT ECOSYSTEM / DIRECTORY</div><h1>Одна экосистема.<br/><em>Каждое направление на месте.</em></h1><p>Единая карта DEPARTMENT DEVELOPMENT. Откройте нужный модуль, посмотрите его назначение и доступные действия.</p></div>{groups.map(group=><section className="module-list-section" key={group.title}><div className="section-heading"><div><div className="eyebrow">ECOSYSTEM DIRECTORY</div><h2>{group.title}</h2></div><span className="small muted">{group.items.length} модулей</span></div><div className="module-directory">{group.items.map(([name,href,desc,status],i)=><Link className="module-directory-card" href={href} key={name}><div className="module-directory-top"><span>{String(i+1).padStart(2,"0")}</span><span className="module-status">{labels[status]}</span></div><h3>{name}</h3><p>{desc}</p><span className="module-directory-open">Открыть раздел <ArrowUpRight size={15}/></span></Link>)}</div></section>)}<div className="notice">Разделы с отметками «Требуются права» и «Только создатель» защищены серверной проверкой доступа. Если вам нужен новый инструмент, отправьте запрос через <Link href="/support">центр поддержки</Link>.</div></div>}
