import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const jobs = await prisma.jobPosting.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { author: { select: { username: true, displayName: true } }, _count: { select: { applications: true } } },
    });
    return NextResponse.json({ jobs: jobs.map((job) => ({
      id: job.id, title: job.title, slug: job.slug, description: job.description,
      employmentType: job.employmentType, location: job.location, remote: job.remote,
      createdAt: job.createdAt, author: job.author, applications: job._count.applications,
    })) }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Вакансии временно недоступны." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Войдите, чтобы опубликовать вакансию." }, { status: 401 });
  let input: unknown;
  try { input = await request.json(); } catch {
    return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 });
  }
  const data = input as Record<string, unknown>;
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const description = typeof data.description === "string" ? data.description.trim() : "";
  const employmentType = typeof data.employmentType === "string" ? data.employmentType.trim() : "";
  const location = typeof data.location === "string" ? data.location.trim().slice(0, 120) : null;
  const remote = data.remote === true;
  if (title.length < 5 || title.length > 120 || description.length < 30 || description.length > 8000 ||
      !["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP"].includes(employmentType)) {
    return NextResponse.json({ error: "Проверьте название, описание и тип занятости." }, { status: 400 });
  }
  const slug = title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9а-яё]+/gi, "-").replace(/^-|-$/g, "").slice(0, 72) + "-" + randomUUID().slice(0, 8);
  const job = await prisma.$transaction(async (tx) => {
    const created = await tx.jobPosting.create({
      data: { authorId: user.id, title, slug, description, employmentType, location, remote, status: "PENDING_REVIEW" },
    });
    await tx.auditLog.create({
      data: { actorId: user.id, action: "jobs.posting.submitted", targetType: "JobPosting", targetId: created.id, metadata: { employmentType, remote } },
    });
    return created;
  });
  return NextResponse.json({ job: { id: job.id, title: job.title, status: job.status }, message: "Вакансия отправлена на модерацию." }, { status: 201 });
}
