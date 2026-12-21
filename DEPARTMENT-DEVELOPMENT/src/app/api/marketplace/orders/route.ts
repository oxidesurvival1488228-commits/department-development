import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Требуется вход в аккаунт." }, { status: 401 });
  const orders = await prisma.order.findMany({
    where: { buyerId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { items: { select: { id: true, productTitle: true, unitPriceKopecks: true, quantity: true } } },
  });
  return NextResponse.json({
    orders: orders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      totalKopecks: order.totalKopecks.toString(),
      createdAt: order.createdAt,
      items: order.items.map((item) => ({
        title: item.productTitle,
        unitPriceKopecks: item.unitPriceKopecks.toString(),
        quantity: item.quantity,
      })),
    })),
  }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Для оформления заказа войдите в аккаунт." }, { status: 401 });

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 });
  }
  const referralCode = typeof (body as { referralCode?: unknown })?.referralCode === "string" ? (body as { referralCode: string }).referralCode.trim().toUpperCase() : "";
  const items = (body as { items?: unknown })?.items;
  if (!Array.isArray(items) || items.length < 1 || items.length > 20) {
    return NextResponse.json({ error: "В заказе должно быть от 1 до 20 позиций." }, { status: 400 });
  }

  const quantities = new Map<string, number>();
  for (const item of items) {
    if (!item || typeof item !== "object") return NextResponse.json({ error: "Некорректная позиция заказа." }, { status: 400 });
    const row = item as Record<string, unknown>;
    const productId = typeof row.productId === "string" ? row.productId : "";
    const quantity = typeof row.quantity === "number" ? row.quantity : 1;
    if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      return NextResponse.json({ error: "Проверьте товар и количество." }, { status: 400 });
    }
    quantities.set(productId, (quantities.get(productId) ?? 0) + quantity);
  }
  if ([...quantities.values()].some((quantity) => quantity > 10)) {
    return NextResponse.json({ error: "Максимум 10 единиц одного товара." }, { status: 400 });
  }

  const productIds = [...quantities.keys()];
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, status: "PUBLISHED" },
    select: { id: true, sellerId: true, title: true, priceKopecks: true },
  });
  if (products.length !== productIds.length) {
    return NextResponse.json({ error: "Один из товаров больше не доступен." }, { status: 409 });
  }
  if (products.some((product) => product.sellerId === user.id)) {
    return NextResponse.json({ error: "Нельзя оформить заказ на собственный товар." }, { status: 400 });
  }

  const partner = referralCode ? await prisma.partnerProfile.findUnique({ where: { referralCode } }) : null;
  if (referralCode && !partner) return NextResponse.json({ error: "Партнёрский код не найден." }, { status: 400 });
  if (partner?.userId === user.id) return NextResponse.json({ error: "Нельзя использовать собственный партнёрский код." }, { status: 400 });

  const total = products.reduce((sum, product) => sum + product.priceKopecks * BigInt(quantities.get(product.id)!), 0n);
  if (total <= 0n || total > 100000000000000n) {
    return NextResponse.json({ error: "Недопустимая сумма заказа." }, { status: 400 });
  }
  const orderNumber = `DD-${Date.now().toString(36).toUpperCase()}-${randomBytes(4).toString("hex").toUpperCase()}`;

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        orderNumber,
        buyerId: user.id,
        status: "PENDING",
        totalKopecks: total,
        items: {
          create: products.map((product) => ({
            productId: product.id,
            productTitle: product.title,
            unitPriceKopecks: product.priceKopecks,
            quantity: quantities.get(product.id)!,
          })),
        },
      },
      select: { id: true, orderNumber: true, status: true, totalKopecks: true, createdAt: true },
    });
    if (partner) {
      await tx.referralEvent.create({ data: { partnerId: partner.id, eventType: "ORDER_CREATED", referenceId: created.id } });
    }
    await tx.auditLog.create({
      data: {
        actorId: user.id,
        action: "marketplace.order.created",
        targetType: "Order",
        targetId: created.id,
        metadata: { orderNumber: created.orderNumber, totalKopecks: total.toString() },
      },
    });
    return created;
  });

  return NextResponse.json({
    order: { ...order, totalKopecks: order.totalKopecks.toString() },
    payment: { status: "NOT_CONFIGURED", message: "Заказ создан. Приём оплаты ещё не подключён." },
  }, { status: 201 });
}
