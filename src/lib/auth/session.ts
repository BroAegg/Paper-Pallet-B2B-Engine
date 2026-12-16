/**
 * Cloudflare Workers-compatible CEO Admin Session Management
 * Uses HMAC-SHA256 signed tokens stored in HttpOnly SameSite=Lax cookies.
 */

import { signHmacSha256, verifyHmacSha256 } from "./crypto";

export const ADMIN_SESSION_COOKIE_NAME = "gma_ceo_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export interface AdminSessionPayload {
  sub: string;
  email: string;
  displayName: string;
  role: string;
  iat: number;
  exp: number;
}

export function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    "dev-only-gma-session-secret-change-in-production-2026"
  );
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((encoded.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export async function createAdminSessionToken(
  user: { id: string; email: string; displayName: string; role: string },
  secret: string = getSessionSecret(),
  nowEpochSec: number = Math.floor(Date.now() / 1000)
): Promise<string> {
  const payload: AdminSessionPayload = {
    sub: user.id,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
    iat: nowEpochSec,
    exp: nowEpochSec + SESSION_TTL_SECONDS,
  };
  const encoded = toBase64Url(JSON.stringify(payload));
  const sig = await signHmacSha256(encoded, secret);
  return `${encoded}.${sig}`;
}

export async function verifyAdminSessionToken(
  token: string | undefined | null,
  secret: string = getSessionSecret(),
  nowEpochSec: number = Math.floor(Date.now() / 1000)
): Promise<AdminSessionPayload | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const validSig = await verifyHmacSha256(encoded, sig, secret);
  if (!validSig) return null;

  try {
    const parsed = JSON.parse(fromBase64Url(encoded)) as AdminSessionPayload;
    if (!parsed.sub || !parsed.email || typeof parsed.exp !== "number") {
      return null;
    }
    if (parsed.exp <= nowEpochSec) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function buildAdminCookieOptions(isSecure: boolean) {
  return {
    name: ADMIN_SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isSecure,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
