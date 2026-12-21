import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { seller: { select: { username: true, displayName: true } }, prefixes: { include: { prefix: true } } },
    });
    return NextResponse.json({
      products: products.map((product) => ({
        id: product.id,
        slug: product.slug,
        title: product.title,
        description: product.description,
        priceKopecks: product.priceKopecks.toString(),
        seller: product.seller.displayName || product.seller.username,
        prefixes: product.prefixes.map((item) => ({ code: item.prefix.code, label: item.prefix.label, group: item.prefix.groupName })),
        createdAt: product.createdAt,
      })),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Каталог временно недоступен." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Для публикации товара войдите в аккаунт." }, { status: 401 });

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 });
  }
  const data = body as Record<string, unknown>;
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const description = typeof data.description === "string" ? data.description.trim() : "";
  const slug = typeof data.slug === "string" ? data.slug.trim().toLowerCase() : "";
  const priceKopecks = typeof data.priceKopecks === "string" ? data.priceKopecks : "";
  const primaryPrefixCode = typeof data.primaryPrefixCode === "string" ? data.primaryPrefixCode : "";
  const additionalPrefixCodes = Array.isArray(data.additionalPrefixCodes) ? data.additionalPrefixCodes.filter((value): value is string => typeof value === "string") : [];
  if (title.length < 3 || title.length > 100 || description.length < 20 || description.length > 10000 ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 90 ||
      !/^\d{1,12}$/.test(priceKopecks) || BigInt(priceKopecks) <= 0n ||
      !primaryPrefixCode || additionalPrefixCodes.length > 5 || additionalPrefixCodes.includes(primaryPrefixCode) || new Set(additionalPrefixCodes).size !== additionalPrefixCodes.length) {
    return NextResponse.json({ error: "Проверьте название, описание, адрес и цену товара." }, { status: 400 });
  }

  const requestedCodes = [primaryPrefixCode, ...additionalPrefixCodes];
  const prefixes = await prisma.prefix.findMany({ where: { code: { in: requestedCodes }, active: true } });
  if (prefixes.length !== requestedCodes.length) return NextResponse.json({ error: "Выберите действующие префиксы каталога." }, { status: 400 });

  try {
    const product = await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          sellerId: user.id,
          title,
          slug,
          description,
          priceKopecks: BigInt(priceKopecks),
          status: "PENDING_REVIEW",
          prefixes: { create: prefixes.map((prefix) => ({ prefixId: prefix.id, primary: prefix.code === primaryPrefixCode })) },
        },
        select: { id: true, slug: true, title: true, status: true },
      });
      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: "marketplace.product.submitted",
          targetType: "Product",
          targetId: created.id,
          metadata: { status: created.status },
        },
      });
      return created;
    });
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "Такой адрес товара уже занят." }, { status: 409 });
    }
    return NextResponse.json({ error: "Не удалось отправить товар на проверку." }, { status: 500 });
  }
}
