import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { jwtSecret, tokenVersion } from "@/lib/env";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });

// Defense-in-depth: verify the auth JWT inside each API route, so a middleware
// bypass (e.g. CVE-2025-29927) does not by itself grant database access.
// Returns a response to short-circuit the handler, or null when authorized.
export async function requireAuth(req: NextRequest): Promise<NextResponse | null> {
  const token = req.cookies.get("auth")?.value;
  if (!token) return unauthorized();

  let secret: Uint8Array;
  try {
    secret = jwtSecret();
  } catch (error) {
    // Misconfigured environment: fail closed, and make it loud in the logs
    // rather than falling back to an empty key that verifies anything.
    console.error(error);
    return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });
  }

  try {
    const { payload } = await jwtVerify(token, secret);
    // Revocation lever: bump TOKEN_VERSION in the env to invalidate all sessions.
    if (payload.v !== tokenVersion()) return unauthorized();
    return null;
  } catch {
    return unauthorized();
  }
}

// Allow-list an incoming body to a known set of columns before writing to the
// database — blocks mass assignment (spoofing id/timestamps, reparenting rows).
export function pick(body: Record<string, unknown>, keys: string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(body, key)) out[key] = body[key];
  }
  return out;
}

// Log the real error server-side, return a generic message to the client so we
// don't leak Supabase schema details.
export function dbError(error: unknown): NextResponse {
  console.error(error);
  return NextResponse.json({ error: "Request failed" }, { status: 500 });
}
