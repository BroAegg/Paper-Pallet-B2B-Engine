import { describe, expect, it } from "vitest";
import {
  createDsrUnlockToken,
  hashDsrPin,
  verifyDsrPinHash,
  verifyDsrUnlockToken,
} from "@/lib/auth/dsrSession";
import { buildPublicDsrBundle } from "@/lib/db/crmRuntime";

describe("DSR Security & Data Isolation (/room/[slug])", () => {
  it("hashes & verifies 6-digit DSR PINs and signed unlock cookies", async () => {
    const slug = "pt-farmasi-pasteur-bandung";
    const hash = await hashDsrPin(slug, "260102");
    expect(await verifyDsrPinHash(slug, "260102", hash)).toBe(true);
    expect(await verifyDsrPinHash(slug, "999999", hash)).toBe(false);

    const secret = "test-dsr-secret-key";
    const now = 1_765_000_000;
    const token = await createDsrUnlockToken(slug, secret, now);
    expect(await verifyDsrUnlockToken(slug, token, secret, now + 60)).toBe(true);
    expect(await verifyDsrUnlockToken("other-slug", token, secret, now + 60)).toBe(false);
    expect(await verifyDsrUnlockToken(slug, token, secret, now + 60 * 60 * 25)).toBe(false);
  });

  it("public DSR bundle strictly strips HPP, margin, cashflow warnings, internal notes, and exact street address", async () => {
    const bundle = await buildPublicDsrBundle("pt-farmasi-pasteur-bandung");
    expect(bundle).not.toBeNull();
    expect(bundle!.pinRequired).toBe(true);

    const serialized = JSON.stringify(bundle);
    expect(serialized).not.toContain("hppGradeAIdr");
    expect(serialized).not.toContain("internalCostingJson");
    expect(serialized).not.toContain("internalNotes");
    expect(serialized).not.toContain("pinCodeAdmin");
    expect(serialized).not.toContain("workingCapitalLimitIdr");
    expect(serialized).not.toContain("cashflowWarningTriggered");
    expect(bundle!.settings.displayedLocation).toContain("Bandung Raya");
  });
});
