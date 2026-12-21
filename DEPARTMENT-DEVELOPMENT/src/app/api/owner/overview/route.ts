import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOwner } from "@/lib/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const access = await requireOwner();
  if (!access.user) return NextResponse.json({ error: access.response?.error }, { status: access.response?.status ?? 403 });

  const [users, roles, permissions, auditEvents, featureFlags] = await Promise.all([
    prisma.user.count(),
    prisma.role.count(),
    prisma.permission.count(),
    prisma.auditLog.count(),
    prisma.featureFlag.findMany({ orderBy: { key: "asc" } }),
  ]);
  return NextResponse.json({
    owner: { id: access.user.id, username: access.user.username },
    metrics: { users, roles, permissions, auditEvents },
    featureFlags,
    generatedAt: new Date().toISOString(),
  }, { headers: { "Cache-Control": "no-store" } });
}
