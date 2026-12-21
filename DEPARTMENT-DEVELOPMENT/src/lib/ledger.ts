import "server-only";
import { prisma } from "@/lib/prisma";
import type { LedgerCurrency,LedgerDirection } from "@prisma/client";
import { signedAmount } from "@/lib/ledger-math";
export { signedAmount } from "@/lib/ledger-math";

export type LedgerEntry={id:string;accountId:string;currency:LedgerCurrency;amountMinor:bigint;direction:LedgerDirection;reference:string;idempotencyKey:string;createdAt:Date};
export function signedAmount(e:Pick<LedgerEntry,"amountMinor"|"direction">){
 if(e.amountMinor<=0n)throw new Error("Ledger amount must be positive.");
 return e.direction==="CREDIT"?e.amountMinor:-e.amountMinor;
}

/** Append-only posting. Unique idempotencyKey prevents duplicate financial effects. */
export async function postLedgerEntry(input:{
 accountId:string;currency:LedgerCurrency;amountMinor:bigint;
 direction:LedgerDirection;reference:string;idempotencyKey:string;
}){
 if(input.amountMinor<=0n||!input.accountId||!input.reference||!input.idempotencyKey)throw new Error("Invalid ledger entry.");
 return prisma.ledgerEntry.create({data:input});
}
