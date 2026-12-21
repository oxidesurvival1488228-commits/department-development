import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { signedAmount } from "@/lib/ledger";

export const runtime="nodejs";
export const dynamic="force-dynamic";

export async function GET(){
 const user=await getCurrentUser();
 if(!user)return NextResponse.json({error:"Требуется вход в аккаунт."},{status:401});
 const [entries,groups]=await Promise.all([
  prisma.ledgerEntry.findMany({where:{accountId:user.id},orderBy:{createdAt:"desc"},take:100}),
  prisma.ledgerEntry.groupBy({by:["currency","direction"],where:{accountId:user.id},_sum:{amountMinor:true}}),
 ]);
 const balances={RUB:0n,DC:0n};
 for(const group of groups)balances[group.currency]+=group.direction==="CREDIT"?(group._sum.amountMinor??0n):-(group._sum.amountMinor??0n);
 return NextResponse.json({
  balances:{RUBKopecks:balances.RUB.toString(),DC:balances.DC.toString()},
  entries:entries.map(e=>({id:e.id,currency:e.currency,amountMinor:e.amountMinor.toString(),direction:e.direction,reference:e.reference,createdAt:e.createdAt})),
  capabilities:{topUp:false,withdraw:false,transfer:false},
 },{headers:{"Cache-Control":"no-store"}});
}
