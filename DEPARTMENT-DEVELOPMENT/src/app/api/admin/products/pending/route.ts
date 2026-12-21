import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAnyRole } from "@/lib/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const access=await requireAnyRole(["THE_CREATOR","OWNER","DEPARTMENT_ADMIN","MODERATOR"]);
  if(!access.user)return NextResponse.json({error:access.response?.error},{status:access.response?.status??403});
  const products=await prisma.product.findMany({
    where:{status:"PENDING_REVIEW"},
    orderBy:{createdAt:"asc"},
    take:100,
    include:{seller:{select:{username:true,displayName:true}}},
  });
  return NextResponse.json({products:products.map(p=>({
    id:p.id,title:p.title,slug:p.slug,description:p.description,
    priceKopecks:p.priceKopecks.toString(),createdAt:p.createdAt,
    seller:p.seller.displayName||p.seller.username,
  }))},{headers:{"Cache-Control":"no-store"}});
}
