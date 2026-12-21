import { NextRequest,NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAnyRole } from "@/lib/authorization";

export const runtime="nodejs";
export const dynamic="force-dynamic";

export async function POST(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 const access=await requireAnyRole(["THE_CREATOR","OWNER","DEPARTMENT_ADMIN","MODERATOR"]);
 if(!access.user)return NextResponse.json({error:access.response?.error},{status:access.response?.status??403});
 const {id}=await params;
 let body:unknown;
 try{body=await request.json();}catch{return NextResponse.json({error:"Некорректный запрос."},{status:400});}
 if(!body||typeof body!=="object"||Array.isArray(body))return NextResponse.json({error:"Некорректный запрос."},{status:400});
 const action=(body as {action?:unknown}).action;
 if(action!=="publish"&&action!=="reject")return NextResponse.json({error:"Неизвестное действие."},{status:400});
 const result=await prisma.$transaction(async tx=>{
  const product=await tx.product.findUnique({where:{id},select:{id:true,status:true}});
  if(!product)return {kind:"missing" as const};
  if(product.status!=="PENDING_REVIEW")return {kind:"conflict" as const};
  const updated=await tx.product.update({
   where:{id},
   data:{status:action==="publish"?"PUBLISHED":"REJECTED"},
   select:{id:true,title:true,status:true},
  });
  await tx.auditLog.create({
   data:{actorId:access.user!.id,action:action==="publish"?"marketplace.product.published":"marketplace.product.rejected",targetType:"Product",targetId:id,metadata:{previousStatus:product.status,newStatus:updated.status}},
  });
  return {kind:"updated" as const,product:updated};
 });
 if(result.kind==="missing")return NextResponse.json({error:"Товар не найден."},{status:404});
 if(result.kind==="conflict")return NextResponse.json({error:"Товар уже обработан."},{status:409});
 return NextResponse.json({product:result.product});
}
