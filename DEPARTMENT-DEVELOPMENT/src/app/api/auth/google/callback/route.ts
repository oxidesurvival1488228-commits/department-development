import { randomBytes, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type GoogleProfile = { sub: string; email: string; email_verified: boolean; name?: string; picture?: string };

function fail(request: NextRequest, reason: string) {
  return NextResponse.redirect(new URL("/account?authError=" + encodeURIComponent(reason), request.url));
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const savedState = request.cookies.get("dd_google_state")?.value;
  if (!code || !state || !savedState) return fail(request, "google_state_invalid");
  const left = Buffer.from(state);
  const right = Buffer.from(savedState);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return fail(request, "google_state_invalid");

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return fail(request, "google_not_configured");
  const redirectUri = new URL("/api/auth/google/callback", process.env.APP_URL || request.nextUrl.origin).toString();

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code, client_id: clientId, client_secret: clientSecret,
        redirect_uri: redirectUri, grant_type: "authorization_code",
      }),
      cache: "no-store",
    });
    if (!tokenResponse.ok) return fail(request, "google_token_exchange_failed");
    const tokens = await tokenResponse.json() as { access_token?: string; token_type?: string };
    if (!tokens.access_token) return fail(request, "google_token_missing");

    const profileResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: "Bearer " + tokens.access_token },
      cache: "no-store",
    });
    if (!profileResponse.ok) return fail(request, "google_profile_failed");
    const profile = await profileResponse.json() as GoogleProfile;
    if (!profile.sub || !profile.email || !profile.email_verified) return fail(request, "google_email_unverified");

    let user = await prisma.user.findUnique({ where: { email: profile.email.toLowerCase() } });
    if (!user) {
      const base = (profile.email.split("@")[0] || "google_user").toLowerCase().replace(/[^a-z0-9_]/g, "_").slice(0, 14) || "google_user";
      const memberRole = await prisma.role.upsert({
        where: { code: "MEMBER" }, update: {},
        create: { code: "MEMBER", name: "Участник", system: true },
      });
      for (let attempt = 0; attempt < 5 && !user; attempt++) {
        const username = base + "_" + randomBytes(3).toString("hex");
        try {
          user = await prisma.user.create({
            data: {
              username, email: profile.email.toLowerCase(),
              displayName: profile.name?.slice(0, 60) || base,
              avatarUrl: profile.picture || null,
              roles: { create: { roleId: memberRole.id } },
            },
          });
        } catch (error) {
          if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002" || attempt === 4) throw error;
          user = await prisma.user.findUnique({ where: { email: profile.email.toLowerCase() } });
        }
      }
    }
    if (!user || user.status !== "ACTIVE") return fail(request, "account_unavailable");
    await createSession(user.id);
    const response = NextResponse.redirect(new URL("/account?google=connected", request.url));
    response.cookies.delete("dd_google_state");
    return response;
  } catch {
    return fail(request, "google_login_failed");
  }
}
