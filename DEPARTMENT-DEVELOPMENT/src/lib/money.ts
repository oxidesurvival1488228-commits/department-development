export type RubMoney={currency:"RUB";amountKopecks:bigint};
export function rubFromKopecks(amountKopecks:bigint):RubMoney{if(amountKopecks<0n)throw new Error("Amount cannot be negative");return{currency:"RUB",amountKopecks};}
export function formatRub(m:RubMoney){return `${m.amountKopecks/100n},${(m.amountKopecks%100n).toString().padStart(2,"0")} ₽`;}
