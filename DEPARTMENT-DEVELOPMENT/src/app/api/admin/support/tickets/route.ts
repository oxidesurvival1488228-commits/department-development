import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAnyRole } from "@/lib/authorization";

export const runtime="nodejs";
export const dynamic="force-dynamic";

export async function GET(){
 const access=await requireAnyRole(["THE_CREATOR","OWNER","DEPARTMENT_ADMIN","SUPPORT","MODERATOR"]);
 if(!access.user)return NextResponse.json({error:access.response?.error},{status:access.response?.status??403});
 const tickets=await prisma.supportTicket.findMany({
  where:{status:{in:["OPEN","IN_PROGRESS","WAITING_FOR_USER"]}},
  orderBy:{createdAt:"asc"},
  take:100,
  include:{messages:{orderBy:{createdAt:"asc"},take:100}},
 });
 const userIds=[...new Set(tickets.map(t=>t.userId))];
 const users=await prisma.user.findMany({where:{id:{in:userIds}},select:{id:true,username:true,displayName:true}});
 const names=new Map(users.map(u=>[u.id,u.displayName||u.username]));
 return NextResponse.json({tickets:tickets.map(t=>({...t,userName:names.get(t.userId)||"Участник"}))},{headers:{"Cache-Control":"no-store"}});
}
