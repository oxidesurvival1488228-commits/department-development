"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

type WalletData = {
  users: { id: string; username: string; displayName: string | null; email: string | null; balance: string }[];
  recent: { id: string; accountId: string; amount: string; direction: "CREDIT" | "DEBIT"; reference: string; createdAt: string }[];
  platformNet: string;
};

export function OwnerWalletControl() {
  const [data, setData] = useState<WalletData | null>(null);
  const [identifier, setIdentifier] = useState("");
  const [amount, setAmount] = useState("");
  const [direction, setDirection] = useState<"CREDIT" | "DEBIT">("CREDIT");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [requestKey, setRequestKey] = useState("");

  const load = useCallback(async () => {
    const response = await fetch("/api/admin/wallet", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Не удалось загрузить кошелёк.");
    setData(result);
  }, []);

  useEffect(() => { load().catch((error) => setMessage(error.message)); }, [load]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    const key = requestKey || crypto.randomUUID();
    setRequestKey(key);
    try {
      const response = await fetch("/api/admin/wallet", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, amount, direction, reason, idempotencyKey: key }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Операция не выполнена.");
      setMessage("Готово: @" + result.username + " — баланс " + result.balance + " D-C.");
      setAmount(""); setReason(""); setRequestKey("");
      try { await load(); } catch { setMessage("Операция проведена. Не удалось обновить список — обновите страницу."); }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Ошибка операции.");
    } finally { setBusy(false); }
  }

  return <section className="feature-card owner-wallet-control">
    <div className="eyebrow">OWNER CONTROL / D-C LEDGER</div>
    <h2>Управление балансами</h2>
    <p className="muted">Чистая сумма D-C в журнале платформы: <strong>{data?.platformNet ?? "—"} D-C</strong>. Все изменения фиксируются в аудите.</p>
    <form className="identity-form" onSubmit={submit}>
      <label>Пользователь (email или логин)<input value={identifier} onChange={(e) => setIdentifier(e.target.value)} required placeholder="username или user@email.com" /></label>
      <div className="filter-row">
        <button type="button" className={direction === "CREDIT" ? "filter-chip active" : "filter-chip"} onClick={() => setDirection("CREDIT")}>Начислить</button>
        <button type="button" className={direction === "DEBIT" ? "filter-chip active" : "filter-chip"} onClick={() => setDirection("DEBIT")}>Списать</button>
      </div>
      <label>Количество D-C<input type="number" min="1" step="1" value={amount} onChange={(e) => setAmount(e.target.value)} required /></label>
      <label>Причина операции<input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={180} required placeholder="Награда, компенсация, корректировка…" /></label>
      <button className="button" type="submit" disabled={busy}>{busy ? "Проводим операцию…" : direction === "CREDIT" ? "Начислить D-C" : "Списать D-C"}</button>
    </form>
    {message && <p role="status" className="muted">{message}</p>}
    <div className="order-history"><h3>Баланс пользователей</h3>
      {data?.users.map((user) => <article className="ledger-row" key={user.id}><div><strong>{user.displayName || user.username}</strong><p className="small muted">@{user.username} · {user.email || "без email"}</p></div><strong>{user.balance} D-C</strong></article>)}
    </div>
    <div className="order-history"><h3>Последние операции</h3>
      {data?.recent.map((entry) => <article className="ledger-row" key={entry.id}><div><strong>{entry.reference}</strong><p className="small muted">{new Date(entry.createdAt).toLocaleString("ru-RU")}</p></div><strong className={entry.direction === "CREDIT" ? "ledger-credit" : "ledger-debit"}>{entry.direction === "CREDIT" ? "+" : "−"}{entry.amount} D-C</strong></article>)}
    </div>
  </section>;
}
