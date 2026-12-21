import { NextRequest,NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/rate-limit";

export const runtime="nodejs";
export const dynamic="force-dynamic";

export async function POST(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 const user=await getCurrentUser();
 if(!user)return NextResponse.json({error:"Требуется вход в аккаунт."},{status:401});
 const {id}=await params;
 if(!await enforceRateLimit([`support:reply:${user.id}`],20,60)){
  return NextResponse.json({error:"Слишком много сообщений. Попробуйте позже."},{status:429});
 }
 let body:unknown;
 try{body=await request.json();}catch{return NextResponse.json({error:"Некорректный запрос."},{status:400});}
 const message=typeof (body as {message?:unknown})?.message==="string"?(body as {message:string}).message.trim():"";
 if(message.length<2||message.length>5000)return NextResponse.json({error:"Сообщение должно содержать от 2 до 5000 символов."},{status:400});
 const result=await prisma.$transaction(async tx=>{
  const ticket=await tx.supportTicket.findFirst({where:{id,userId:user.id}});
  if(!ticket)return {kind:"missing" as const};
  if(ticket.status==="CLOSED"||ticket.status==="RESOLVED")return {kind:"closed" as const};
  const created=await tx.supportMessage.create({data:{ticketId:id,authorId:user.id,body:message,private:false}});
  await tx.supportTicket.update({where:{id},data:{status:"OPEN"}});
  await tx.auditLog.create({data:{actorId:user.id,action:"support.ticket.replied",targetType:"SupportTicket",targetId:id,metadata:{messageId:created.id}}});
  return {kind:"created" as const,message:created};
 });
 if(result.kind==="missing")return NextResponse.json({error:"Обращение не найдено."},{status:404});
 if(result.kind==="closed")return NextResponse.json({error:"Обращение закрыто. Создайте новое."},{status:409});
 return NextResponse.json({message:result.message},{status:201});
}
