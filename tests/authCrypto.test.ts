import { describe, expect, it } from "vitest";
import {
  hashPasswordPbkdf2,
  signHmacSha256,
  verifyHmacSha256,
  verifyPasswordPbkdf2,
} from "@/lib/auth/crypto";

describe("auth/crypto — Cloudflare Workers Web Crypto PBKDF2 & HMAC", () => {
  it("hashes and verifies PBKDF2-SHA256 passwords accurately", async () => {
    const salt = "a1b2c3d4e5f60718293a4b5c6d7e8f90";
    const hash = await hashPasswordPbkdf2("GMA-Bandung-2026!", salt);
    expect(hash).toHaveLength(64);
    expect(await verifyPasswordPbkdf2("GMA-Bandung-2026!", salt, hash)).toBe(true);
    expect(await verifyPasswordPbkdf2("wrong-password", salt, hash)).toBe(false);
  });

  it("signs and verifies HMAC-SHA256 session cookies accurately", async () => {
    const secret = "test-super-secret-key-32-chars-minimum";
    const payload = JSON.stringify({ sub: "admin-ceo-1", exp: 1_900_000_000 });
    const sig = await signHmacSha256(payload, secret);
    expect(await verifyHmacSha256(payload, sig, secret)).toBe(true);
    expect(await verifyHmacSha256(payload + "x", sig, secret)).toBe(false);
  });
});
