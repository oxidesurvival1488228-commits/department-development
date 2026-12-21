import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createSession, hashPassword } from "@/lib/auth";
import { enforceRateLimit, requestIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  const username = typeof data.username === "string" ? data.username.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";

  const reservedOwnerEmail = process.env.DEPARTMENT_OWNER_EMAIL?.trim().toLowerCase();
  if (reservedOwnerEmail && email === reservedOwnerEmail) {
    return NextResponse.json({
      error: "Для защиты владельца используйте кнопку «Продолжить с Google» и выберите подтверждённый аккаунт владельца. Ввод email вручную не подтверждает владение адресом."
    }, { status: 403 });
  }
  const password = typeof data.password === "string" ? data.password : "";
  const displayName = typeof data.displayName === "string" ? data.displayName.trim().slice(0, 60) : null;

  if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) {
    return NextResponse.json({ error: "Логин: 3–24 символа, латиница, цифры и _." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Укажите корректный email." }, { status: 400 });
  }
  if (password.length < 12 || password.length > 128) {
    return NextResponse.json({ error: "Пароль должен содержать от 12 до 128 символов." }, { status: 400 });
  }

  const allowed = await enforceRateLimit([`register:ip:${requestIp(request)}`], 5, 60);
  if (!allowed) return NextResponse.json({ error: "Слишком много регистраций с этого адреса. Попробуйте позже." }, { status: 429 });

  try {
    const passwordHash = await hashPassword(password);
    const user = await prisma.$transaction(async (tx) => {
      const memberRole = await tx.role.upsert({
        where: { code: "MEMBER" },
        update: {},
        create: { code: "MEMBER", name: "Участник", system: true },
      });
      const created = await tx.user.create({
        data: {
          username,
          email,
          displayName: displayName || username,
          passwordHash,
        },
      });
      await tx.userRole.create({ data: { userId: created.id, roleId: memberRole.id } });
      return created;
    });
    await createSession(user.id);
    return NextResponse.json({
      user: { id: user.id, username: user.username, displayName: user.displayName },
    }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "Логин или email уже используется." }, { status: 409 });
    }
    return NextResponse.json({ error: "Не удалось создать аккаунт. Попробуйте позже." }, { status: 500 });
  }
}
