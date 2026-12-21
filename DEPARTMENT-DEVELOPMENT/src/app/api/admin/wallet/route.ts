import { NextRequest, NextResponse } from "next/server";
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
    prisma.ledgerEntry.groupBy({ by: ["accountId", "direction"], where: { currency: "DC" }, _sum: { amountMinor: true } }),
  ]);
  const totals = new Map<string, bigint>();
  for (const group of grouped) {
    const amount = group._sum.amountMinor ?? 0n;
    totals.set(group.accountId, (totals.get(group.accountId) ?? 0n) + (group.direction === "CREDIT" ? amount : -amount));
  }
  const platformNet = grouped.reduce((sum, group) => sum + (group.direction === "CREDIT" ? 1n : -1n) * (group._sum.amountMinor ?? 0n), 0n);
  return NextResponse.json({
    users: users.map((u) => ({ ...u, balance: (totals.get(u.id) ?? 0n).toString() })),
    recent: entries.map((e) => ({ id: e.id, accountId: e.accountId, amount: e.amountMinor.toString(), direction: e.direction, reference: e.reference, createdAt: e.createdAt.toISOString() })),
    platformNet: platformNet.toString(),
  }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const access = await requireOwner();
  if (!access.user) return NextResponse.json({ error: access.response?.error }, { status: access.response?.status ?? 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 });
  const data = body as Record<string, unknown>;
  const identifier = typeof data.identifier === "string" ? data.identifier.trim() : "";
  const direction = data.direction === "DEBIT" ? "DEBIT" : data.direction === "CREDIT" ? "CREDIT" : null;
  const amountRaw = typeof data.amount === "string" ? data.amount.trim() : String(data.amount ?? "");
  const reason = typeof data.reason === "string" ? data.reason.trim().slice(0, 180) : "";
  const requestKey = typeof data.idempotencyKey === "string" ? data.idempotencyKey : "";
  if (!identifier || identifier.length > 254 || !direction || !/^[1-9][0-9]{0,11}$/.test(amountRaw) || !reason || !/^[0-9a-f-]{36}$/i.test(requestKey)) {
    return NextResponse.json({ error: "Укажите пользователя, целое количество D-C и причину операции." }, { status: 400 });
  }
  const amount = BigInt(amountRaw);
  try {
    const result = await prisma.$transaction(async (tx) => {
      const target = await tx.user.findFirst({
        where: { status: "ACTIVE", OR: [{ email: identifier.toLowerCase() }, { username: identifier }] },
        select: { id: true, username: true },
      });
      if (!target) throw new Error("USER_NOT_FOUND");
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${target.id}))`;
      const current = await tx.ledgerEntry.findMany({ where: { accountId: target.id, currency: "DC" }, select: { amountMinor: true, direction: true } });
      const balance = current.reduce((sum, e) => sum + (e.direction === "CREDIT" ? e.amountMinor : -e.amountMinor), 0n);
      const idempotencyKey = "owner-adjustment:" + requestKey;
      const existing = await tx.ledgerEntry.findUnique({ where: { idempotencyKey } });
      if (existing) {
        if (existing.accountId !== target.id || existing.currency !== "DC" || existing.amountMinor !== amount || existing.direction !== direction) throw new Error("IDEMPOTENCY_CONFLICT");
        return { username: target.username, balance: balance.toString() };
      }
      if (direction === "DEBIT" && balance < amount) throw new Error("INSUFFICIENT_BALANCE");
      const entry = await tx.ledgerEntry.create({ data: {
        accountId: target.id, currency: "DC", amountMinor: amount, direction,
        reference: "OWNER_ADJUSTMENT: " + reason,
        idempotencyKey,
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
    if (message === "IDEMPOTENCY_CONFLICT") return NextResponse.json({ error: "Ключ операции уже использован для другого начисления." }, { status: 409 });
    return NextResponse.json({ error: "Не удалось провести операцию. Обновите страницу и попробуйте снова." }, { status: 500 });
  }
}
