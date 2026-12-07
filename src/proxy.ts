import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { jwtSecret, tokenVersion } from "@/lib/env";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Always allow login page and auth API
  if (pathname.startsWith("/login") || pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  const isApi = pathname.startsWith("/api");
  // API calls get a real 401 (JSON) so the client can detect an expired session;
  // page navigations get redirected to the login screen.
  const unauthorized = () =>
    isApi
      ? NextResponse.json({ error: "Session expired" }, { status: 401 })
      : NextResponse.redirect(new URL("/login", req.url));

  const token = req.cookies.get("auth")?.value;

  if (!token) {
    return unauthorized();
  }

  let secret: Uint8Array;
  try {
    secret = jwtSecret();
  } catch (error) {
    // Misconfigured environment: deny rather than verify against an empty key.
    console.error(error);
    return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });
  }

  try {
    const { payload } = await jwtVerify(token, secret);
    // Revocation lever: bump TOKEN_VERSION in the env to invalidate all sessions.
    if (payload.v !== tokenVersion()) return unauthorized();
    return NextResponse.next();
  } catch {
    return unauthorized();
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
