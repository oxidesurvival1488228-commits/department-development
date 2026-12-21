import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAnyRole } from "@/lib/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const STAFF = ["THE_CREATOR", "OWNER", "DEPARTMENT_ADMIN", "MODERATOR"];

export async function GET() {
  const access = await requireAnyRole(STAFF);
  if (!access.user) return NextResponse.json({ error: access.response?.error }, { status: access.response?.status ?? 403 });
  const jobs = await prisma.jobPosting.findMany({
    where: { status: "PENDING_REVIEW" },
    orderBy: { createdAt: "asc" },
    take: 100,
    include: { author: { select: { username: true, displayName: true } }, _count: { select: { applications: true } } },
  });
  return NextResponse.json({ jobs }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: NextRequest) {
  const access = await requireAnyRole(STAFF);
  if (!access.user) return NextResponse.json({ error: access.response?.error }, { status: access.response?.status ?? 403 });
  let payload: unknown;
  try { payload = await request.json(); } catch { return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 }); }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 });
  const data = payload as Record<string, unknown>;
  const id = typeof data.id === "string" ? data.id : "";
  const status = data.status;
  if (!id || (status !== "PUBLISHED" && status !== "REJECTED")) {
    return NextResponse.json({ error: "Укажите вакансию и корректное решение." }, { status: 400 });
  }
  const existing = await prisma.jobPosting.findUnique({ where: { id }, select: { id: true, status: true } });
  if (!existing || existing.status !== "PENDING_REVIEW") return NextResponse.json({ error: "Вакансия уже обработана или не найдена." }, { status: 409 });
  const job = await prisma.$transaction(async (tx) => {
    const updated = await tx.jobPosting.update({ where: { id }, data: { status } });
    await tx.auditLog.create({ data: { actorId: access.user!.id, action: `jobs.moderation.${status.toLowerCase()}`, targetType: "JobPosting", targetId: id, metadata: {} } });
    return updated;
  });
  return NextResponse.json({ job: { id: job.id, status: job.status } });
}
