import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Войдите, чтобы откликнуться." }, { status: 401 });
  const { id } = await context.params;
  let input: unknown;
  try { input = await request.json(); } catch {
    return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 });
  }
  const message = typeof (input as Record<string, unknown>).message === "string"
    ? ((input as Record<string, unknown>).message as string).trim() : "";
  if (message.length < 20 || message.length > 3000) {
    return NextResponse.json({ error: "Сопроводительное сообщение должно содержать от 20 до 3000 символов." }, { status: 400 });
  }
  const job = await prisma.jobPosting.findFirst({ where: { id, status: "PUBLISHED" }, select: { id: true, authorId: true } });
  if (!job) return NextResponse.json({ error: "Вакансия не найдена или закрыта." }, { status: 404 });
  if (job.authorId === user.id) return NextResponse.json({ error: "Нельзя откликнуться на собственную вакансию." }, { status: 400 });
  try {
    const application = await prisma.$transaction(async (tx) => {
      const created = await tx.jobApplication.create({ data: { jobId: job.id, applicantId: user.id, message } });
      await tx.auditLog.create({
        data: { actorId: user.id, action: "jobs.application.created", targetType: "JobApplication", targetId: created.id, metadata: { jobId: job.id } },
      });
      return created;
    });
    return NextResponse.json({ application: { id: application.id, status: application.status }, message: "Отклик отправлен." }, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "Вы уже откликались на эту вакансию." }, { status: 409 });
    }
    return NextResponse.json({ error: "Не удалось отправить отклик." }, { status: 500 });
  }
}
