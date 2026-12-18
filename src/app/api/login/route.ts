import { NextResponse } from "next/server";
import { AUTH_COOKIE, makeToken } from "@/lib/auth";

export async function POST(req: Request) {
  const expected = process.env.SITE_PASSWORD;
  const { password } = (await req.json().catch(() => ({}))) as { password?: string };

  if (!expected || password?.trim() === expected) {
    const res = NextResponse.json({ ok: true });
    if (expected) {
      res.cookies.set(AUTH_COOKIE, await makeToken(expected), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 60,
      });
    }
    return res;
  }
  return NextResponse.json({ ok: false }, { status: 401 });
}
