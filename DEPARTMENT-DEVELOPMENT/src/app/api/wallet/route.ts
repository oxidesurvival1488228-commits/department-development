import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { signedAmount } from "@/lib/ledger";

export const runtime="nodejs";
export const dynamic="force-dynamic";

export async function GET(){
 const user=await getCurrentUser();
 if(!user)return NextResponse.json({error:"Требуется вход в аккаунт."},{status:401});
 const entries=await prisma.ledgerEntry.findMany({where:{accountId:user.id},orderBy:{createdAt:"desc"},take:100});
 const balances={RUB:0n,DC:0n};
 for(const entry of entries)balances[entry.currency]+=signedAmount(entry);
 return NextResponse.json({
  balances:{RUBKopecks:balances.RUB.toString(),DC:balances.DC.toString()},
  entries:entries.map(e=>({id:e.id,currency:e.currency,amountMinor:e.amountMinor.toString(),direction:e.direction,reference:e.reference,createdAt:e.createdAt})),
  capabilities:{topUp:false,withdraw:false,transfer:false},
 },{headers:{"Cache-Control":"no-store"}});
}
