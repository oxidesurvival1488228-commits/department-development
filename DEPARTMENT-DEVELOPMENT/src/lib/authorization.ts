import "server-only";
import { getCurrentUser } from "@/lib/auth";

export async function requireAnyRole(allowed: string[]) {
  const user = await getCurrentUser();
  if (!user) return { user: null, response: { error: "Требуется авторизация.", status: 401 } as const };
  if (!user.roles.some((role) => allowed.includes(role))) {
    return { user: null, response: { error: "Недостаточно прав.", status: 403 } as const };
  }
  return { user, response: null };
}

export async function requireOwner() {
  const result = await requireAnyRole(["THE_CREATOR"]);
  return result;
}
