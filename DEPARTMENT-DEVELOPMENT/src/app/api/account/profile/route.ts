import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function validImageUrl(value: unknown) {
  if (value === "") return true;
  if (typeof value !== "string" || value.length > 2048) return false;
  try { const url = new URL(value); return url.protocol === "https:"; } catch { return false; }
}

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Войдите в аккаунт, чтобы изменить профиль." }, { status: 401 });
  let payload: unknown;
  try { payload = await request.json(); } catch { return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 }); }
  if (!payload || typeof payload !== "object") return NextResponse.json({ error: "Некорректные данные." }, { status: 400 });
  const data = payload as Record<string, unknown>;
  const username = typeof data.username === "string" ? data.username.trim() : "";
  const displayName = typeof data.displayName === "string" ? data.displayName.trim() : "";
  const bio = typeof data.bio === "string" ? data.bio.trim() : "";
  const avatarUrl = typeof data.avatarUrl === "string" ? data.avatarUrl.trim() : "";
  const bannerUrl = typeof data.bannerUrl === "string" ? data.bannerUrl.trim() : "";
  if (!/^[A-Za-z0-9_.-]{3,24}$/.test(username)) return NextResponse.json({ error: "Имя пользователя: 3–24 допустимых символа." }, { status: 400 });
  if (displayName.length > 48 || bio.length > 500) return NextResponse.json({ error: "Слишком длинное имя или описание." }, { status: 400 });
  if (!validImageUrl(avatarUrl) || !validImageUrl(bannerUrl)) return NextResponse.json({ error: "Для изображений разрешены только HTTPS-ссылки." }, { status: 400 });
  const duplicate = await prisma.user.findFirst({ where: { username, NOT: { id: user.id } }, select: { id: true } });
  if (duplicate) return NextResponse.json({ error: "Это имя пользователя уже занято." }, { status: 409 });
  try {
    const updated = await prisma.user.update({ where: { id: user.id }, data: { username, displayName: displayName || null, avatarUrl: avatarUrl || null, bannerUrl: bannerUrl || null, bio: bio || null }, select: { username: true, displayName: true, avatarUrl: true, bannerUrl: true, bio: true } });
    await prisma.auditLog.create({ data: { actorId: user.id, action: "account.profile.updated", targetType: "User", targetId: user.id, metadata: { usernameChanged: username !== user.username, avatarChanged: avatarUrl !== (user.avatarUrl || ""), bannerChanged: bannerUrl !== (user.bannerUrl || "") } } });
    return NextResponse.json({ user: { username: updated.username, displayName: updated.displayName || "", avatarUrl: updated.avatarUrl || "", bannerUrl: updated.bannerUrl || "", bio: updated.bio || "" } }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "Не удалось сохранить профиль. Попробуйте позже." }, { status: 503 }); }
}
