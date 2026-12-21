export type Prefix={code:string;label:string;group:string;active:boolean;required:boolean};
export const defaultPrefixes:Prefix[]=[
 ["SA-MP","SA-MP","Game Development"],["CR-MP","CR-MP","Game Development"],["MINECRAFT","Minecraft","Game Development"],["FIVEM","FiveM","Game Development"],["ROBLOX","Roblox","Game Development"],["UNITY","Unity","Game Development"],["UNREAL","Unreal Engine","Game Development"],
 ["WEBSITE","Website","Web & Software"],["WEB-APP","Web App","Web & Software"],["BOT","Bot","Web & Software"],["API","API","Web & Software"],["CMS","CMS","Web & Software"],["SOFTWARE","Software","Web & Software"],["SCRIPT","Script","Web & Software"],["AUTOMATION","Automation","Web & Software"],["PLUGIN","Plugin","Web & Software"],
 ["UI-UX","UI/UX","Design & Media"],["3D","3D","3D & Motion"],["GRAPHICS","Graphics","Design & Media"],["VIDEO","Video","Design & Media"],["MOTION","Motion","Design & Media"]
].map(([code,label,group])=>({code,label,group,active:true,required:true}));
export function validateProductPrefixes(primary:string,additional:string[],allowed=defaultPrefixes){const active=new Set(allowed.filter(p=>p.active).map(p=>p.code));return active.has(primary)&&additional.every(x=>active.has(x))&&!additional.includes(primary);}
