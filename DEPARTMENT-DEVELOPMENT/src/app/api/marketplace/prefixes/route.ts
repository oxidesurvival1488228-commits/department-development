import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime="nodejs";
export const dynamic="force-dynamic";

export async function GET(){
 const prefixes=await prisma.prefix.findMany({where:{active:true},orderBy:[{groupName:"asc"},{label:"asc"}]});
 return NextResponse.json({prefixes:prefixes.map(p=>({code:p.code,label:p.label,group:p.groupName,required:p.required}))},{headers:{"Cache-Control":"public, max-age=300"}});
}
