import { NextRequest,NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOwner } from "@/lib/authorization";
import type { RoleCode } from "@/lib/rbac";

export const runtime="nodejs";
export const dynamic="force-dynamic";

const allowedRoles:RoleCode[]=["OWNER","DEPARTMENT_ADMIN","LEAD_DEVELOPER","SENIOR_DEVELOPER","DEVELOPER","JUNIOR_DEVELOPER","DESIGNER","MODERATOR","SUPPORT","QA_TESTER","PARTNER","MEMBER"];

export async function GET(){
 const access=await requireOwner();
 if(!access.user)return NextResponse.json({error:access.response?.error},{status:access.response?.status??403});
 const users=await prisma.user.findMany({
  orderBy:{createdAt:"desc"},take:250,
  select:{id:true,username:true,displayName:true,email:true,status:true,createdAt:true,roles:{include:{role:{select:{code:true,name:true}}}}},
 });
 return NextResponse.json({users:users.map(u=>({...u,roles:u.roles.map(x=>x.role)})),assignableRoles:allowedRoles},{headers:{"Cache-Control":"no-store"}});
}

export async function POST(request:NextRequest){
 const access=await requireOwner();
 if(!access.user)return NextResponse.json({error:access.response?.error},{status:access.response?.status??403});
 let body:unknown;
 try{body=await request.json();}catch{return NextResponse.json({error:"Некорректный запрос."},{status:400});}
 const data=body as Record<string,unknown>;
 const userId=typeof data.userId==="string"?data.userId:"";
 const roleCode=typeof data.roleCode==="string"?data.roleCode:"";
 const action=data.action;
 if(!userId||!allowedRoles.includes(roleCode as RoleCode)||(action!=="assign"&&action!=="revoke")){
  return NextResponse.json({error:"Проверьте пользователя, роль и действие."},{status:400});
 }
 const target=await prisma.user.findUnique({where:{id:userId},select:{id:true}});
 if(!target)return NextResponse.json({error:"Пользователь не найден."},{status:404});
 const role=await prisma.role.findUnique({where:{code:roleCode}});
 if(!role&&action==="revoke")return NextResponse.json({error:"Роль не назначена."},{status:404});
 const result=await prisma.$transaction(async tx=>{
  let assignment;
  if(action==="assign"){
   const ensured=role??await tx.role.create({data:{code:roleCode,name:roleCode.replaceAll("_"," "),system:true}});
   assignment=await tx.userRole.upsert({
    where:{userId_roleId:{userId,roleId:ensured.id}},
    update:{},create:{userId,roleId:ensured.id},
   });
  }else{
   if(!role)return null;
   if(roleCode==="THE_CREATOR")throw new Error("THE_CREATOR role is immutable.");
   await tx.userRole.deleteMany({where:{userId,roleId:role.id}});
  }
  await tx.auditLog.create({data:{
   actorId:access.user!.id,
   action:`owner.user_role.${action}`,
   targetType:"User",
   targetId:userId,
   metadata:{roleCode},
  }});
  return assignment??null;
 });
 return NextResponse.json({ok:true,userId,roleCode,action});
}
