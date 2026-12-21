import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const runtime="nodejs";
export const dynamic="force-dynamic";

export async function GET(){
 const user=await getCurrentUser();
 if(!user)return NextResponse.json({error:"Требуется вход в аккаунт."},{status:401});
 const products=await prisma.product.findMany({
  where:{sellerId:user.id},
  orderBy:{createdAt:"desc"},
  take:100,
  include:{prefixes:{include:{prefix:true}},_count:{select:{versions:true,orderItems:true}}},
 });
 return NextResponse.json({products:products.map(p=>({
  id:p.id,title:p.title,slug:p.slug,status:p.status,description:p.description,
  priceKopecks:p.priceKopecks.toString(),createdAt:p.createdAt,
  prefixes:p.prefixes.map(x=>({code:x.prefix.code,label:x.prefix.label,primary:x.primary})),
  versions:p._count.versions,orderItems:p._count.orderItems,
 }))},{headers:{"Cache-Control":"no-store"}});
}
