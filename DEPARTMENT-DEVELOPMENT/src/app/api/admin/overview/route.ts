import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAnyRole } from "@/lib/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const access = await requireAnyRole(["THE_CREATOR", "OWNER", "DEPARTMENT_ADMIN", "MODERATOR"]);
  if (!access.user) return NextResponse.json({ error: access.response?.error }, { status: access.response?.status ?? 403 });

  const [users, publishedProducts, pendingProducts, orders, openTickets, topics] = await Promise.all([
    prisma.user.count({ where: { status: "ACTIVE" } }),
    prisma.product.count({ where: { status: "PUBLISHED" } }),
    prisma.product.count({ where: { status: "PENDING_REVIEW" } }),
    prisma.order.count(),
    prisma.supportTicket.count({ where: { status: { in: ["OPEN", "IN_PROGRESS", "WAITING_FOR_USER"] } } }),
    prisma.forumTopic.count(),
  ]);
  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    metrics: { users, publishedProducts, pendingProducts, orders, openTickets, topics },
  }, { headers: { "Cache-Control": "no-store" } });
}
