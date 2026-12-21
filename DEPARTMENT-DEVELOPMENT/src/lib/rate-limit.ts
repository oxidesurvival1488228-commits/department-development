import "server-only";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export async function enforceRateLimit(
  keys: string[],
  limit: number,
  windowMinutes: number,
) {
  for (const rawKey of keys) {
    const key = digest(rawKey);
    const rows = await prisma.$queryRaw<Array<{ count: number }>>`
      INSERT INTO "AuthRateLimit" ("key", "count", "windowStartedAt", "updatedAt")
      VALUES (${key}, 1, NOW(), NOW())
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE
          WHEN "AuthRateLimit"."windowStartedAt" < NOW() - (${windowMinutes} * INTERVAL '1 minute') THEN 1
          ELSE "AuthRateLimit"."count" + 1
        END,
        "windowStartedAt" = CASE
          WHEN "AuthRateLimit"."windowStartedAt" < NOW() - (${windowMinutes} * INTERVAL '1 minute') THEN NOW()
          ELSE "AuthRateLimit"."windowStartedAt"
        END,
        "updatedAt" = NOW()
      RETURNING "count"
    `;
    if ((rows[0]?.count ?? limit + 1) > limit) return false;
  }
  return true;
}

export function requestIp(request: Request) {
  return request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
}
