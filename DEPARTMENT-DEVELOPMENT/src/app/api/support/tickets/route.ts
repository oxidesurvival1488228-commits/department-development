import { NextRequest,NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { enforceRateLimit,requestIp } from "@/lib/rate-limit";

export const runtime="nodejs";
export const dynamic="force-dynamic";

export async function GET(){
 const user=await getCurrentUser();
 if(!user)return NextResponse.json({error:"Требуется вход в аккаунт."},{status:401});
 const tickets=await prisma.supportTicket.findMany({
  where:{userId:user.id},
  orderBy:{createdAt:"desc"},
  take:50,
  include:{messages:{where:{private:false},orderBy:{createdAt:"asc"},take:100}},
 });
 return NextResponse.json({tickets},{headers:{"Cache-Control":"no-store"}});
}

export async function POST(request:NextRequest){
 const user=await getCurrentUser();
 if(!user)return NextResponse.json({error:"Для обращения войдите в аккаунт."},{status:401});
 if(!await enforceRateLimit([`support:user:${user.id}`,`support:ip:${requestIp(request)}`],5,60)){
  return NextResponse.json({error:"Слишком много обращений. Попробуйте позже."},{status:429});
 }
 let body:unknown;
 try{body=await request.json();}catch{return NextResponse.json({error:"Некорректный запрос."},{status:400});}
 const data=body as Record<string,unknown>;
 const subject=typeof data.subject==="string"?data.subject.trim():"";
 const message=typeof data.message==="string"?data.message.trim():"";
 if(subject.length<5||subject.length>120||message.length<10||message.length>5000){
  return NextResponse.json({error:"Тема: 5–120 символов. Сообщение: 10–5000 символов."},{status:400});
 }
 const ticket=await prisma.$transaction(async tx=>{
  const created=await tx.supportTicket.create({
   data:{userId:user.id,subject,status:"OPEN",messages:{create:{authorId:user.id,body:message,private:false}}},
   include:{messages:true},
  });
  await tx.auditLog.create({data:{actorId:user.id,action:"support.ticket.created",targetType:"SupportTicket",targetId:created.id,metadata:{subject}}});
  return created;
 });
 return NextResponse.json({ticket},{status:201});
}
