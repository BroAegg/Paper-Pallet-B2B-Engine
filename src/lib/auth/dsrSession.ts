/**
 * Cloudflare Workers-compatible Digital Sales Room (DSR) 6-Digit PIN Unlock Cookie Helper.
 * Uses HMAC-SHA256 signed HttpOnly cookie scoped per room slug.
 */

import { constantTimeEqual, sha256Hex, signHmacSha256, verifyHmacSha256 } from "./crypto";
import { getSessionSecret } from "./session";

export const DSR_UNLOCK_TTL_SECONDS = 60 * 60 * 24; // 24 hours

export function dsrCookieName(slug: string): string {
  const safe = slug.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 48);
  return `gma_dsr_${safe}`;
}

export async function hashDsrPin(slug: string, pin: string): Promise<string> {
  return sha256Hex(`${slug.toLowerCase().trim()}:${pin.trim()}`);
}

export async function verifyDsrPinHash(
  slug: string,
  pin: string,
  expectedHash: string | null
): Promise<boolean> {
  if (!expectedHash) return false;
  const computed = await hashDsrPin(slug, pin);
  return constantTimeEqual(computed, expectedHash);
}

export function generateSixDigitPin(): string {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  const num = 100_000 + (bytes[0]! % 900_000);
  return String(num);
}

export async function createDsrUnlockToken(
  slug: string,
  secret: string = getSessionSecret(),
  nowEpochSec: number = Math.floor(Date.now() / 1000)
): Promise<string> {
  const exp = nowEpochSec + DSR_UNLOCK_TTL_SECONDS;
  const payload = `dsr:${slug.toLowerCase().trim()}:${exp}`;
  const sig = await signHmacSha256(payload, secret);
  return `${payload}.${sig}`;
}

export async function verifyDsrUnlockToken(
  slug: string,
  token: string | undefined | null,
  secret: string = getSessionSecret(),
  nowEpochSec: number = Math.floor(Date.now() / 1000)
): Promise<boolean> {
  if (!token) return false;
  const lastDot = token.lastIndexOf(".");
  if (lastDot <= 0) return false;
  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);
  const parts = payload.split(":");
  if (parts.length !== 3 || parts[0] !== "dsr") return false;
  if (parts[1] !== slug.toLowerCase().trim()) return false;
  const exp = Number(parts[2]);
  if (!Number.isFinite(exp) || exp <= nowEpochSec) return false;
  return verifyHmacSha256(payload, sig, secret);
}
