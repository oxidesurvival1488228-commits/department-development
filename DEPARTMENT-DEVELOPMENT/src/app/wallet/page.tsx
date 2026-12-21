import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { signedAmount } from "@/lib/ledger-math";

export const dynamic="force-dynamic";
function rubles(kopecks:bigint){return new Intl.NumberFormat("ru-RU",{style:"currency",currency:"RUB"}).format(Number(kopecks)/100);}
export default async function WalletPage(){
 const user=await getCurrentUser();
 if(!user)return <div className="container narrow-page"><div className="eyebrow">DEPARTMENT WALLET</div><h1>Ваш баланс.</h1><p className="muted">Войдите, чтобы увидеть финансовую историю.</p><Link className="button" href="/account">Войти</Link></div>;
 const entries=await prisma.ledgerEntry.findMany({where:{accountId:user.id},orderBy:{createdAt:"desc"},take:100});
 const balances={RUB:0n,DC:0n};
 for(const entry of entries)balances[entry.currency]+=signedAmount(entry);
 return <div className="container narrow-page"><div className="eyebrow">DEPARTMENT WALLET / FINANCIAL CENTER</div><h1>Ваш баланс.</h1><p className="muted">Баланс рассчитывается по неизменяемому журналу операций, а не хранится отдельным редактируемым числом.</p>
  <div className="wallet-balance-grid"><article className="overview-metric"><span>RUB</span><strong>{rubles(balances.RUB)}</strong><small>Российский рубль</small></article><article className="overview-metric"><span>D-C</span><strong>{balances.DC.toString()}</strong><small>Внутренние единицы платформы</small></article></div>
  <div className="notice">Пополнение, вывод и переводы пока отключены. Средства не принимаются и не списываются.</div>
  <section className="order-history"><div className="eyebrow">IMMUTABLE LEDGER</div><h2>История операций</h2>
   {entries.length?entries.map(e=><article className="ledger-row" key={e.id}><div><strong>{e.reference}</strong><p className="small muted">{new Date(e.createdAt).toLocaleString("ru-RU")}</p></div><strong className={e.direction==="CREDIT"?"ledger-credit":"ledger-debit"}>{e.direction==="CREDIT"?"+":"−"}{e.currency==="RUB"?rubles(e.amountMinor):e.amountMinor.toString()+" D-C"}</strong></article>):<div className="notice">Операций пока нет.</div>}
  </section>
 </div>;
}
