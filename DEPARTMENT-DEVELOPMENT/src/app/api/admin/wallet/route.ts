import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { requireOwner } from "@/lib/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const access = await requireOwner();
  if (!access.user) return NextResponse.json({ error: access.response?.error }, { status: access.response?.status ?? 403 });
  const [users, entries, grouped] = await Promise.all([
    prisma.user.findMany({ where: { status: "ACTIVE" }, select: { id: true, username: true, displayName: true, email: true }, orderBy: { createdAt: "desc" }, take: 200 }),
    prisma.ledgerEntry.findMany({ where: { currency: "DC" }, orderBy: { createdAt: "desc" }, take: 100 }),
  ]);
  const totals = new Map<string, bigint>();
  let issued = 0n;
  for (const entry of entries) {
    const signed = entry.direction === "CREDIT" ? entry.amountMinor : -entry.amountMinor;
    totals.set(entry.accountId, (totals.get(entry.accountId) ?? 0n) + signed);
  }
  // Platform issued balance is computed from the complete ledger, not the recent activity window.
  const allCredits = await prisma.ledgerEntry.aggregate({ where: { currency: "DC", direction: "CREDIT" }, _sum: { amountMinor: true } });
  const allDebits = await prisma.ledgerEntry.aggregate({ where: { currency: "DC", direction: "DEBIT" }, _sum: { amountMinor: true } });
  issued = (allCredits._sum.amountMinor ?? 0n) - (allDebits._sum.amountMinor ?? 0n);
  return NextResponse.json({
    users: users.map((u) => ({ ...u, balance: (totals.get(u.id) ?? 0n).toString() })),
    recent: entries.map((e) => ({ id: e.id, accountId: e.accountId, amount: e.amountMinor.toString(), direction: e.direction, reference: e.reference, createdAt: e.createdAt.toISOString() })),
    platformNet: issued.toString(),
  }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const access = await requireOwner();
  if (!access.user) return NextResponse.json({ error: access.response?.error }, { status: access.response?.status ?? 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 }); }
  const data = body as Record<string, unknown>;
  const identifier = typeof data.identifier === "string" ? data.identifier.trim() : "";
  const direction = data.direction === "DEBIT" ? "DEBIT" : data.direction === "CREDIT" ? "CREDIT" : null;
  const amountRaw = typeof data.amount === "string" ? data.amount.trim() : String(data.amount ?? "");
  const reason = typeof data.reason === "string" ? data.reason.trim().slice(0, 180) : "";
  if (!identifier || identifier.length > 254 || !direction || !/^[1-9][0-9]{0,11}$/.test(amountRaw) || !reason) {
    return NextResponse.json({ error: "Укажите пользователя, целое количество D-C и причину операции." }, { status: 400 });
  }
  const amount = BigInt(amountRaw);
  try {
    const result = await prisma.$transaction(async (tx) => {
      const target = await tx.user.findFirst({
        where: { status: "ACTIVE", OR: [{ email: identifier.toLowerCase() }, { username: identifier }] },
        select: { id: true, username: true, email: true },
      });
      if (!target) throw new Error("USER_NOT_FOUND");
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${target.id}))`;
      const current = await tx.ledgerEntry.findMany({ where: { accountId: target.id, currency: "DC" }, select: { amountMinor: true, direction: true } });
      const balance = current.reduce((sum, e) => sum + (e.direction === "CREDIT" ? e.amountMinor : -e.amountMinor), 0n);
      if (direction === "DEBIT" && balance < amount) throw new Error("INSUFFICIENT_BALANCE");
      const entry = await tx.ledgerEntry.create({ data: {
        accountId: target.id, currency: "DC", amountMinor: amount, direction,
        reference: "OWNER_ADJUSTMENT: " + reason,
        idempotencyKey: "owner-adjustment:" + randomUUID(),
      }});
      await tx.auditLog.create({ data: {
        actorId: access.user!.id, action: direction === "CREDIT" ? "wallet.dc.credit" : "wallet.dc.debit",
        targetType: "User", targetId: target.id,
        metadata: { amount: amount.toString(), currency: "DC", reason, ledgerEntryId: entry.id },
      }});
      return { username: target.username, balance: (balance + (direction === "CREDIT" ? amount : -amount)).toString() };
    }, { isolationLevel: "Serializable" });
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "USER_NOT_FOUND") return NextResponse.json({ error: "Пользователь не найден." }, { status: 404 });
    if (message === "INSUFFICIENT_BALANCE") return NextResponse.json({ error: "Недостаточно D-C для списания." }, { status: 409 });
    return NextResponse.json({ error: "Не удалось провести операцию. Обновите страницу и попробуйте снова." }, { status: 500 });
  }
}
