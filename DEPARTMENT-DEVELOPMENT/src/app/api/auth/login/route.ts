import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession, verifyPassword } from "@/lib/auth";
import { enforceRateLimit, requestIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {\n    return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 });\n  }\n  const data = body as Record<string, unknown>;
  const identifier = typeof data.identifier === "string" ? data.identifier.trim() : "";
  const password = typeof data.password === "string" ? data.password : "";
  if (!identifier || !password || identifier.length > 254 || password.length > 128) {
    return NextResponse.json({ error: "Неверный логин или пароль." }, { status: 400 });
  }

  const ip = requestIp(request);
  const allowed = await enforceRateLimit([`login:ip:${ip}`, `login:identity:${ip}:${identifier.toLowerCase()}`], 10, 15);
  if (!allowed) return NextResponse.json({ error: "Слишком много попыток. Повторите позже." }, { status: 429 });

  const user = await prisma.user.findFirst({
    include: { roles: { include: { role: true } } },
    where: {
      OR: [
        { username: identifier },
        { email: identifier.toLowerCase() },
      ],
    },
  });
  const valid = await verifyPassword(password, user?.passwordHash ?? null);
  if (!user || !valid || user.status !== "ACTIVE") {
    return NextResponse.json({ error: "Неверный логин или пароль." }, { status: 401 });
  }

  await createSession(user.id);
  const isCreator = user.roles.some(({ role }) => role.code === "THE_CREATOR");
  return NextResponse.json({
    user: { id: user.id, username: user.username, displayName: user.displayName },
    isCreator,
  });
}
