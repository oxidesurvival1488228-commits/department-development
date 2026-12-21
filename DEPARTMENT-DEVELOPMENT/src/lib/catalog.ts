export type Product={id:string;slug:string;title:string;shortDescription:string;category:string;group:string;primaryPrefix:string;price:number;priceLabel:string;rating:number;art:string;artMark:string};
export const prefixGroups=["Game Development","Web & Software","Design & Media","3D & Motion"];
export const products:Product[]=[
 {id:"p1",slug:"neon-roleplay-ui",title:"Neon Roleplay UI Kit",shortDescription:"Набор интерфейсов и компонентов для игрового проекта.",category:"UI KIT",group:"Game Development",primaryPrefix:"[SA-MP]",price:1490,priceLabel:"1 490 ₽",rating:4.9,art:"violet",artMark:"N"},
 {id:"p2",slug:"dashboard-starter",title:"Dashboard Starter",shortDescription:"Стартовый административный интерфейс для веб-продукта.",category:"WEB APP",group:"Web & Software",primaryPrefix:"[WEB APP]",price:2490,priceLabel:"2 490 ₽",rating:4.8,art:"blue",artMark:"⌘"},
 {id:"p3",slug:"discord-community-bot",title:"Community Bot",shortDescription:"Инструменты модерации и управления Discord-сообществом.",category:"BOT",group:"Web & Software",primaryPrefix:"[BOT]",price:990,priceLabel:"990 ₽",rating:4.7,art:"green",artMark:"◎"},
 {id:"p4",slug:"3d-profile-pack",title:"3D Profile Pack",shortDescription:"Коллекция 3D-элементов для оформления цифрового профиля.",category:"3D ASSETS",group:"3D & Motion",primaryPrefix:"[3D]",price:1790,priceLabel:"1 790 ₽",rating:5.0,art:"pink",artMark:"◇"},
 {id:"p5",slug:"automation-toolkit",title:"Automation Toolkit",shortDescription:"Набор сценариев автоматизации повторяющихся задач.",category:"AUTOMATION",group:"Web & Software",primaryPrefix:"[AUTOMATION]",price:1290,priceLabel:"1 290 ₽",rating:4.6,art:"orange",artMark:"↗"},
 {id:"p6",slug:"motion-brand-pack",title:"Motion Brand Pack",shortDescription:"Динамические графические элементы для цифрового бренда.",category:"MOTION",group:"Design & Media",primaryPrefix:"[MOTION]",price:2190,priceLabel:"2 190 ₽",rating:4.9,art:"blue",artMark:"✳"}
];
export const findProduct=(slug:string)=>products.find(p=>p.slug===slug);
