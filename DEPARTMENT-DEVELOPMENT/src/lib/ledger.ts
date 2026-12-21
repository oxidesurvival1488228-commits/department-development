export type LedgerEntry={id:string;accountId:string;currency:"RUB"|"DC";amountMinor:bigint;direction:"CREDIT"|"DEBIT";reference:string;idempotencyKey:string;createdAt:Date};
export function signedAmount(e:Pick<LedgerEntry,"amountMinor"|"direction">){if(e.amountMinor<0n)throw new Error("amountMinor must be non-negative");return e.direction==="CREDIT"?e.amountMinor:-e.amountMinor;}
/** Persistence must be append-only and transactional; unique idempotencyKey prevents duplicate posting. */
