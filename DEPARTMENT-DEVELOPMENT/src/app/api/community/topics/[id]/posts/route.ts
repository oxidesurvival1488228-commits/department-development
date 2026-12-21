import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  const { id } = await params;
  const topic = await prisma.forumTopic.findUnique({
    where: { id },
    select: {
      id: true, authorId: true, title: true, body: true, pinned: true, createdAt: true,
      category: { select: { name: true, slug: true } },
      posts: { orderBy: { createdAt: "asc" }, take: 200, select: { id: true, authorId: true, body: true, createdAt: true } },
    },
  });
  if (!topic) return NextResponse.json({ error: "Тема не найдена." }, { status: 404 });
  const ids = [...new Set([topic.authorId, ...topic.posts.map((post) => post.authorId)])];
  const authors = await prisma.user.findMany({ where: { id: { in: ids } }, select: { id: true, username: true, displayName: true, avatarUrl: true, roles: { select: { role: { select: { code: true, name: true } } } } } });
  const authorMap = new Map(authors.map((author) => [author.id, author]));
  return NextResponse.json({
    topic: { id: topic.id, title: topic.title, body: topic.body, pinned: topic.pinned, createdAt: topic.createdAt, category: topic.category, author: authorMap.get(topic.authorId) ? { username: authorMap.get(topic.authorId)!.username, displayName: authorMap.get(topic.authorId)!.displayName, avatarUrl: authorMap.get(topic.authorId)!.avatarUrl, roles: authorMap.get(topic.authorId)!.roles.map((entry) => entry.role.code) } : { username: "unknown", displayName: "Участник", roles: ["MEMBER"] } },
    posts: topic.posts.map((post) => ({ id: post.id, body: post.body, createdAt: post.createdAt, author: (() => { const author = authorMap.get(post.authorId); return author ? { username: author.username, displayName: author.displayName, avatarUrl: author.avatarUrl, roles: author.roles.map((entry) => entry.role.code) } : { username: "unknown", displayName: "Участник", roles: ["MEMBER"] }; })() })),
  }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest, { params }: Context) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Для ответа войдите в аккаунт." }, { status: 401 });
  if (!await enforceRateLimit([`forum:reply:${user.id}`], 12, 60)) {
    return NextResponse.json({ error: "Слишком часто. Попробуйте через минуту." }, { status: 429 });
  }
  const { id } = await params;
  const topic = await prisma.forumTopic.findUnique({ where: { id }, select: { id: true } });
  if (!topic) return NextResponse.json({ error: "Тема не найдена." }, { status: 404 });
  let payload: unknown;
  try { payload = await request.json(); } catch {
    return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 });
  }
  const body = typeof (payload as Record<string, unknown>)?.body === "string" ? ((payload as Record<string, string>).body).trim() : "";
  if (body.length < 2 || body.length > 5000) {
    return NextResponse.json({ error: "Ответ должен содержать от 2 до 5000 символов." }, { status: 400 });
  }
  const post = await prisma.$transaction(async (tx) => {
    const created = await tx.forumPost.create({ data: { topicId: id, authorId: user.id, body } });
    await tx.auditLog.create({ data: { actorId: user.id, action: "community.reply.created", targetType: "ForumPost", targetId: created.id, metadata: { topicId: id } } });
    return created;
  });
  return NextResponse.json({ post: { id: post.id, body: post.body, createdAt: post.createdAt, author: { username: user.username, displayName: user.displayName, roles: user.roles } } }, { status: 201 });
}
