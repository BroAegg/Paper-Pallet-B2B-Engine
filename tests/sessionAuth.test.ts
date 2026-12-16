import { describe, expect, it } from "vitest";
import {
  createAdminSessionToken,
  verifyAdminSessionToken,
} from "@/lib/auth/session";

describe("auth/session — HMAC-SHA256 Admin Session Tokens", () => {
  const secret = "unit-test-secret-key-for-gma-ceo-session";
  const user = {
    id: "admin-ceo-1",
    email: "ceo@gunungmakmurabadi.id",
    displayName: "Ishak Billik (CEO)",
    role: "CEO",
  };

  it("creates and verifies a valid session token", async () => {
    const now = 1_765_000_000;
    const token = await createAdminSessionToken(user, secret, now);
    const verified = await verifyAdminSessionToken(token, secret, now + 60);
    expect(verified).not.toBeNull();
    expect(verified?.sub).toBe("admin-ceo-1");
    expect(verified?.email).toBe("ceo@gunungmakmurabadi.id");
    expect(verified?.role).toBe("CEO");
  });

  it("rejects tampered tokens and expired tokens", async () => {
    const now = 1_765_000_000;
    const token = await createAdminSessionToken(user, secret, now);

    // Tampered signature
    expect(await verifyAdminSessionToken(token + "a", secret, now + 60)).toBeNull();
    // Wrong secret
    expect(await verifyAdminSessionToken(token, "wrong-secret", now + 60)).toBeNull();
    // Expired (>12h)
    expect(await verifyAdminSessionToken(token, secret, now + 60 * 60 * 13)).toBeNull();
  });
});
