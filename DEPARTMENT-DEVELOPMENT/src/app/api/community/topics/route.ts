import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const defaults = [
  { name: "Общие обсуждения", slug: "general", description: "Новости, вопросы и общение сообщества.", sortOrder: 1 },
  { name: "Разработка", slug: "development", description: "Код, архитектура, инструменты и технологии.", sortOrder: 2 },
  { name: "Помощь и поддержка", slug: "support", description: "Вопросы по проектам и помощь участников.", sortOrder: 3 },
];

async function ensureCategories() {
  for (const category of defaults) {
    await prisma.forumCategory.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
  }
}

export async function GET() {
  try {
    await ensureCategories();
    const [categories, topics] = await Promise.all([
      prisma.forumCategory.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
      prisma.forumTopic.findMany({
        orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
        take: 50,
        include: { category: true, _count: { select: { posts: true } } },
      }),
    ]);
    const authorIds = [...new Set(topics.map((topic) => topic.authorId))];
    const authors = await prisma.user.findMany({
      where: { id: { in: authorIds } },
      select: { id: true, username: true, displayName: true, avatarUrl: true, roles: { select: { role: { select: { code: true, name: true } } } } },
    });
    const authorMap = new Map(authors.map((author) => [author.id, author]));
    return NextResponse.json({
      categories,
      topics: topics.map((topic) => ({
        id: topic.id,
        title: topic.title,
        body: topic.body,
        pinned: topic.pinned,
        createdAt: topic.createdAt,
        category: { id: topic.category.id, name: topic.category.name, slug: topic.category.slug },
        replies: topic._count.posts,
        author: (() => { const author = authorMap.get(topic.authorId); return author ? { id: author.id, username: author.username, displayName: author.displayName, avatarUrl: author.avatarUrl, roles: author.roles.map((entry) => entry.role.code) } : { username: "unknown", displayName: "Участник", roles: ["MEMBER"] }; })(),
      })),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Форум временно недоступен." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Для публикации войдите в аккаунт." }, { status: 401 });
  if (!await enforceRateLimit([`forum:topic:${user.id}`], 5, 15)) {
    return NextResponse.json({ error: "Слишком часто. Можно создать не более 5 тем за 15 минут." }, { status: 429 });
  }

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 });
  const data = body as Record<string, unknown>;
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const message = typeof data.body === "string" ? data.body.trim() : "";
  const categoryId = typeof data.categoryId === "string" ? data.categoryId : "";
  if (title.length < 5 || title.length > 120 || message.length < 10 || message.length > 10000 || !categoryId) {
    return NextResponse.json({ error: "Проверьте заголовок, текст и категорию." }, { status: 400 });
  }

  const category = await prisma.forumCategory.findFirst({ where: { id: categoryId, active: true } });
  if (!category) return NextResponse.json({ error: "Категория не найдена." }, { status: 404 });

  const topic = await prisma.$transaction(async (tx) => {
    const created = await tx.forumTopic.create({
      data: { categoryId, authorId: user.id, title, body: message },
    });
    await tx.auditLog.create({
      data: {
        actorId: user.id,
        action: "community.topic.created",
        targetType: "ForumTopic",
        targetId: created.id,
        metadata: { categoryId },
      },
    });
    return created;
  });
  return NextResponse.json({ topic: { id: topic.id, title: topic.title } }, { status: 201 });
}
