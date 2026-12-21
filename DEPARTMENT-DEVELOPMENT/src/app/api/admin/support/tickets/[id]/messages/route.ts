import { NextRequest,NextResponse } from "next/server";
import type { TicketStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAnyRole } from "@/lib/authorization";
import { enforceRateLimit } from "@/lib/rate-limit";

export const runtime="nodejs";
export const dynamic="force-dynamic";

export async function POST(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 const access=await requireAnyRole(["THE_CREATOR","OWNER","DEPARTMENT_ADMIN","SUPPORT","MODERATOR"]);
 if(!access.user)return NextResponse.json({error:access.response?.error},{status:access.response?.status??403});
 if(!await enforceRateLimit([`support:staff:${access.user.id}`],60,60))return NextResponse.json({error:"Слишком много действий."},{status:429});
 const {id}=await params;
 let body:unknown;
 try{body=await request.json();}catch{return NextResponse.json({error:"Некорректный запрос."},{status:400});}
 if(!body||typeof body!=="object"||Array.isArray(body))return NextResponse.json({error:"Некорректный запрос."},{status:400});
 const data=body as Record<string,unknown>;
 const message=typeof data.message==="string"?data.message.trim():"";
 const status=data.status;
 if(message.length<2||message.length>5000)return NextResponse.json({error:"Сообщение должно содержать от 2 до 5000 символов."},{status:400});
 if(status!==undefined&&!["OPEN","IN_PROGRESS","WAITING_FOR_USER","RESOLVED","CLOSED"].includes(String(status)))return NextResponse.json({error:"Некорректный статус."},{status:400});
 const result=await prisma.$transaction(async tx=>{
  const ticket=await tx.supportTicket.findUnique({where:{id}});
  if(!ticket)return null;
  const created=await tx.supportMessage.create({data:{ticketId:id,authorId:access.user!.id,body:message,private:false}});
  const updated=await tx.supportTicket.update({where:{id},data:{status:status?(status as TicketStatus):"WAITING_FOR_USER"}});
  await tx.auditLog.create({data:{actorId:access.user!.id,action:"support.ticket.staff_replied",targetType:"SupportTicket",targetId:id,metadata:{status:updated.status,messageId:created.id}}});
  return {ticket:updated,message:created};
 });
 if(!result)return NextResponse.json({error:"Обращение не найдено."},{status:404});
 return NextResponse.json(result,{status:201});
}
