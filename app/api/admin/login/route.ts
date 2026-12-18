import { NextResponse } from "next/server";
import { checkCredentials, issueToken, setSessionCookie } from "@/lib/auth";
import { clientIp, rateLimited } from "@/lib/ratelimit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (rateLimited(`login:${clientIp(req)}`, 8, 15 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many login attempts. Try again later." },
      { status: 429 },
    );
  }
  let body: { username?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }

  const username = String(body.username ?? "").trim().slice(0, 100);
  const password = String(body.password ?? "").slice(0, 200);

  if (!username || !password) {
    return NextResponse.json(
      { error: "Username and password are required" },
      { status: 400 },
    );
  }

  const ok = await checkCredentials(username, password);
  if (!ok) {
    // Small delay to slow naive brute-forcing
    await new Promise((r) => setTimeout(r, 400));
    return NextResponse.json(
      { error: "Invalid credentials" },
      { status: 401 },
    );
  }

  const token = issueToken(username);
  setSessionCookie(token);
  return NextResponse.json({ ok: true, username });
}
