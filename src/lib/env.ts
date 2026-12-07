// Runtime validation for security-critical env vars.
//
// `process.env.JWT_SECRET!` is a TypeScript assertion that compiles away. At
// runtime a missing value makes `TextEncoder().encode(undefined)` return a
// ZERO-LENGTH key, which jose will happily both sign and verify — so auth
// silently turns off and anyone can forge a session. These helpers throw
// instead, so a misconfigured environment denies access rather than granting
// it to everyone.

// HS256 keys should be at least as long as the hash they feed (32 bytes).
const MIN_SECRET_LENGTH = 32;

function required(name: string, minLength: number): string {
  const value = process.env[name];
  if (!value || value.length < minLength) {
    throw new Error(
      `Env var ${name} is missing or shorter than ${minLength} characters. ` +
        `Set it in the Vercel project settings before deploying.`
    );
  }
  return value;
}

let cachedSecret: Uint8Array | null = null;

/** Signing/verification key for the auth JWT. Throws if unset or too short. */
export function jwtSecret(): Uint8Array {
  if (!cachedSecret) {
    cachedSecret = new TextEncoder().encode(required("JWT_SECRET", MIN_SECRET_LENGTH));
  }
  return cachedSecret;
}

/** The single shared login password. Throws if unset. */
export function appPassword(): string {
  return required("APP_PASSWORD", 1);
}

/** Bump TOKEN_VERSION in the env to invalidate every outstanding session. */
export function tokenVersion(): string {
  return process.env.TOKEN_VERSION || "1";
}
