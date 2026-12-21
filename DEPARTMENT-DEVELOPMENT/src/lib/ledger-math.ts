export type LedgerDirectionValue="CREDIT"|"DEBIT";
export function signedAmount(entry:{amountMinor:bigint;direction:LedgerDirectionValue}){
 if(entry.amountMinor<=0n)throw new Error("Ledger amount must be positive.");
 return entry.direction==="CREDIT"?entry.amountMinor:-entry.amountMinor;
}
