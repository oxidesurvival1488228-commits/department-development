import Link from "next/link";
import { ArrowRight, ArrowUpRight, Code2, Layers3, Users, ShieldCheck, Sparkles, Zap, BriefcaseBusiness, BookOpen, FlaskConical, CalendarDays, Image as ImageIcon, Newspaper, LifeBuoy } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { prisma } from "@/lib/prisma";
import { HeroStage } from "@/components/hero-stage";

const primaryModules=[
 {icon:Layers3,name:"Маркетплейс",desc:"Цифровые продукты, инструменты и готовые решения.",href:"/marketplace",number:"01",accent:"cyan"},
 {icon:Users,name:"Сообщество",desc:"Форум, обсуждения, помощь и профессиональные связи.",href:"/community",number:"02",accent:"lime"},
 {icon:Code2,name:"Студия автора",desc:"Публикуйте проекты, развивайте продукты и находите аудиторию.",href:"/creator",number:"03",accent:"orange"},
 {icon:Zap,name:"Партнёрам",desc:"Партнёрская программа, условия и кабинет участника.",href:"/partners",number:"04",accent:"blue"}
];
const secondaryModules=[
 {icon:BriefcaseBusiness,name:"Работа",desc:"Вакансии и проектное сотрудничество.",href:"/jobs"},
 {icon:BookOpen,name:"Академия",desc:"Материалы и обучение.",href:"/academy"},
 {icon:FlaskConical,name:"Лаборатория",desc:"Эксперименты и новые инструменты.",href:"/labs"},
 {icon:CalendarDays,name:"События",desc:"Встречи и активности сообщества.",href:"/events"},
 {icon:ImageIcon,name:"Витрина проектов",desc:"Работы участников.",href:"/showcase"},
 {icon:Newspaper,name:"Новости",desc:"Обновления экосистемы.",href:"/news"},
 {icon:LifeBuoy,name:"Поддержка",desc:"Помощь и обратная связь.",href:"/support"}
];
export const dynamic="force-dynamic";
export default async function Home(){
 const latest=await prisma.product.findMany({where:{status:"PUBLISHED"},orderBy:{createdAt:"desc"},take:3,include:{prefixes:{include:{prefix:true}}}});
 const featured=latest.map((p,i)=>{const rubles=Number(p.priceKopecks)/100;return {id:p.id,slug:p.slug,title:p.title,shortDescription:p.description,category:"DIGITAL PRODUCT",group:p.prefixes[0]?.prefix.groupName||"Другие",primaryPrefix:p.prefixes[0]?.prefix.label||"DEPARTMENT",price:rubles,priceLabel:new Intl.NumberFormat("ru-RU",{style:"currency",currency:"RUB"}).format(rubles),rating:0,art:["blue","blue","green"][i],artMark:p.title.slice(0,1).toUpperCase()};});
 return <>
  <section className="hero hero-v2">
   <div className="hero-grid container">
    <div className="hero-copy">
     <div className="eyebrow"><i/> DIGITAL WORKSPACE <span>01 / 04</span></div>
     <h1>Создавай.<br/><em>Собирай будущее.</em></h1>
     <p>DEPARTMENT — цифровая среда для разработчиков, авторов и команд. Здесь можно находить инструменты, запускать проекты, общаться и расти вместе.</p>
     <div className="hero-actions">
      <Link href="/modules" className="button">Открыть экосистему <ArrowUpRight size={17}/></Link>
      <Link href="/account?mode=register" className="button button-ghost">Создать аккаунт <ArrowRight size={16}/></Link>
     </div>
     <div className="hero-trustline"><span><i/> Единый аккаунт</span><span><i/> Общие правила</span><span><i/> Пространство для проектов</span></div>
    </div>
    <div className="hero-art hero-art-v2">
     <HeroStage/>
     <div className="hero-art-label label-top"><span>LIVE SYSTEM</span><b>CORE / 001</b></div>
     <div className="hero-art-label label-bottom"><span>BUILD · CONNECT · SHIP</span><b>ONLINE <i/></b></div>
     <div className="hero-coordinate">35° 13' 08" N<br/>DIGITAL / NODE</div>
    </div>
   </div>
   <div className="hero-index"><span>SCROLL TO EXPLORE</span><div/></div>
  </section>
  <section className="ticker ticker-v2"><div>IDEAS INTO SYSTEMS <b>✳</b> PEOPLE INTO COMMUNITY <b>✳</b> PROJECTS INTO PRODUCTS <b>✳</b> IDEAS INTO SYSTEMS <b>✳</b> PEOPLE INTO COMMUNITY <b>✳</b></div></section>
  <section className="section container home-modules">
   <div className="section-heading"><div><div className="eyebrow">THE PLATFORM / 01</div><h2>Всё важное —<br/>в одном пространстве.</h2></div><p>Не набор разрозненных сайтов. Одна экосистема с понятными разделами и единым аккаунтом.</p></div>
   <div className="module-grid-v2">{primaryModules.map((m)=><Link href={m.href} className={`module-tile module-${m.accent}`} key={m.number}><div className="module-tile-head"><span>{m.number} / MODULE</span><m.icon size={22}/></div><div><h3>{m.name}</h3><p>{m.desc}</p></div><span className="module-open">Перейти <ArrowUpRight size={16}/></span></Link>)}</div>
  </section>
  <section className="section home-explore"><div className="container"><div className="section-heading"><div><div className="eyebrow">EXPLORE / 02</div><h2>И другие инструменты.</h2></div><Link href="/modules" className="text-link">Все разделы <ArrowUpRight size={16}/></Link></div><div className="explore-grid">{secondaryModules.map((m,i)=><Link href={m.href} key={m.href} className="explore-item"><span className="explore-number">0{i+1}</span><m.icon size={19}/><span><b>{m.name}</b><small>{m.desc}</small></span><ArrowUpRight className="explore-arrow" size={16}/></Link>)}</div></div></section>
  <section className="section container featured-section featured-v2"><div className="section-heading"><div><div className="eyebrow">CURATED / 03</div><h2>Находки сообщества.</h2></div><Link href="/marketplace" className="text-link">Весь каталог <ArrowUpRight size={16}/></Link></div>{featured.length?<div className="product-grid">{featured.map(p=><ProductCard key={p.id} product={p}/>)}</div>:<div className="empty-state empty-v2"><div className="empty-orbit">D</div><div><h3>Каталог наполняется</h3><p>Новые продукты авторов появятся здесь после проверки модерацией.</p><Link href="/marketplace" className="text-link">Перейти в маркетплейс <ArrowUpRight size={16}/></Link></div></div>}</section>
  <section className="manifesto manifesto-v2 container"><div className="manifesto-symbol"><Sparkles size={25}/></div><div><div className="eyebrow">BUILT TO CREATE / 04</div><h2>Твоя идея —<br/><em>следующий запуск.</em></h2><p>Создай аккаунт, найди единомышленников и начни развивать свой проект внутри DEPARTMENT.</p><Link href="/account?mode=register" className="button">Присоединиться <ArrowUpRight size={16}/></Link></div><div className="manifesto-seal"><ShieldCheck size={25}/><span>ONE ACCOUNT<br/>ONE ECOSYSTEM</span></div></section>
 </>;
}
