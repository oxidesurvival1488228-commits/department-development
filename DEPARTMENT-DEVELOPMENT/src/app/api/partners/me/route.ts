import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/rate-limit";

export const runtime="nodejs";
export const dynamic="force-dynamic";

export async function GET(){
 const user=await getCurrentUser();
 if(!user)return NextResponse.json({error:"Требуется вход в аккаунт."},{status:401});
 const profile=await prisma.partnerProfile.findUnique({where:{userId:user.id}});
 if(!profile)return NextResponse.json({profile:null});
 const events=await prisma.referralEvent.groupBy({by:["eventType"],where:{partnerId:profile.id},_count:{_all:true}});
 return NextResponse.json({profile:{referralCode:profile.referralCode,tier:profile.tier,createdAt:profile.createdAt},events:Object.fromEntries(events.map(e=>[e.eventType,e._count._all]))},{headers:{"Cache-Control":"no-store"}});
}

export async function POST(){
 const user=await getCurrentUser();
 if(!user)return NextResponse.json({error:"Для участия войдите в аккаунт."},{status:401});
 if(!await enforceRateLimit([`partner:join:${user.id}`],3,60))return NextResponse.json({error:"Слишком много запросов."},{status:429});
 const existing=await prisma.partnerProfile.findUnique({where:{userId:user.id}});
 if(existing)return NextResponse.json({profile:{referralCode:existing.referralCode,tier:existing.tier}});
 const role=await prisma.role.upsert({where:{code:"PARTNER"},update:{},create:{code:"PARTNER",name:"Партнёр",system:true}});
 for(let attempt=0;attempt<4;attempt++){
  const referralCode=`DD${randomBytes(5).toString("hex").toUpperCase()}`;
  try{
   const profile=await prisma.$transaction(async tx=>{
    const created=await tx.partnerProfile.create({data:{userId:user.id,referralCode}});
    await tx.userRole.upsert({where:{userId_roleId:{userId:user.id,roleId:role.id}},update:{},create:{userId:user.id,roleId:role.id}});
    await tx.auditLog.create({data:{actorId:user.id,action:"partner.profile.created",targetType:"PartnerProfile",targetId:created.id,metadata:{referralCode}}});
    return created;
   });
   return NextResponse.json({profile:{referralCode:profile.referralCode,tier:profile.tier}},{status:201});
  }catch(error){
   if(attempt===3)throw error;
  }
 }
 return NextResponse.json({error:"Не удалось создать профиль партнёра."},{status:500});
}
