import { describe, expect, it } from "vitest";
import { evaluateMultiThreadingHealth } from "@/lib/crm/multiThreadingHealth";
import {
  DEFAULT_COMPANY_SETTINGS,
  DEFAULT_PALLET_SKUS,
  toPublicCompanySettings,
  toPublicPalletSku,
} from "@/lib/db/defaults";

describe("multiThreadingHealth — Anti-Turnover 5-Seat CRM Engine", () => {
  const refDate = new Date("2026-12-16T10:00:00.000Z");

  it("returns HIGH_RISK when fewer than 3 unique buying committee roles are engaged", () => {
    const result = evaluateMultiThreadingHealth(
      [
        {
          seatRole: "WAREHOUSE_HEAD",
          engagementStatus: "CHAMPION",
          isPrimaryContact: true,
          lastTouchAt: "2026-12-15T10:00:00.000Z",
        },
        {
          seatRole: "PURCHASING",
          engagementStatus: "ENGAGED",
          isPrimaryContact: false,
          lastTouchAt: "2026-12-14T10:00:00.000Z",
        },
        {
          seatRole: "EXPORT_LOGISTICS",
          engagementStatus: "IDENTIFIED", // Identified does NOT count as engaged
          isPrimaryContact: false,
          lastTouchAt: "2026-12-14T10:00:00.000Z",
        },
      ],
      refDate
    );

    expect(result.status).toBe("HIGH_RISK");
    expect(result.badgeLabel).toBe("HIGH TURNOVER RISK (SINGLE-THREAD)");
    expect(result.engagedRoleCount).toBe(2);
    expect(result.isUnderThreaded).toBe(true);
    expect(result.isPrimaryStale).toBe(false);
  });

  it("returns HIGH_RISK when 3+ roles are engaged but primary contact is inactive > 14 days", () => {
    const result = evaluateMultiThreadingHealth(
      [
        {
          seatRole: "EXPORT_LOGISTICS",
          engagementStatus: "CHAMPION",
          isPrimaryContact: true,
          lastTouchAt: "2026-11-28T10:00:00.000Z", // 18 days ago
        },
        {
          seatRole: "PURCHASING",
          engagementStatus: "ENGAGED",
          isPrimaryContact: false,
          lastTouchAt: "2026-12-10T10:00:00.000Z",
        },
        {
          seatRole: "QA_QC_ENGINEER",
          engagementStatus: "ENGAGED",
          isPrimaryContact: false,
          lastTouchAt: "2026-12-10T10:00:00.000Z",
        },
      ],
      refDate
    );

    expect(result.status).toBe("HIGH_RISK");
    expect(result.engagedRoleCount).toBe(3);
    expect(result.isUnderThreaded).toBe(false);
    expect(result.isPrimaryStale).toBe(true);
    expect(result.daysSincePrimaryTouch).toBe(18);
  });

  it("returns HEALTHY when >= 3 unique buying committee roles are engaged and primary contact is active <= 14 days", () => {
    const result = evaluateMultiThreadingHealth(
      [
        {
          seatRole: "EXPORT_LOGISTICS",
          engagementStatus: "CHAMPION",
          isPrimaryContact: true,
          lastTouchAt: "2026-12-14T10:00:00.000Z",
        },
        {
          seatRole: "PURCHASING",
          engagementStatus: "ENGAGED",
          isPrimaryContact: false,
          lastTouchAt: "2026-12-12T10:00:00.000Z",
        },
        {
          seatRole: "WAREHOUSE_HEAD",
          engagementStatus: "ENGAGED",
          isPrimaryContact: false,
          lastTouchAt: "2026-12-11T10:00:00.000Z",
        },
      ],
      refDate
    );

    expect(result.status).toBe("HEALTHY");
    expect(result.badgeLabel).toBe("MULTI-THREADED");
    expect(result.engagedRoleCount).toBe(3);
    expect(result.scorePercent).toBe(60);
    expect(result.missingRoles).toEqual(["QA_QC_ENGINEER", "ESG_DIRECTOR"]);
  });

  it("public data projections strip private HPP and exact street address when showExactAddress=false", () => {
    const pubSettings = toPublicCompanySettings({
      ...DEFAULT_COMPANY_SETTINGS,
      factoryAddress: "Jl. Rahasia Workshop No. 99 Bandung",
      showExactAddress: false,
    });
    expect("factoryAddress" in pubSettings).toBe(false);
    expect("workingCapitalLimitIdr" in pubSettings).toBe(false);
    expect(pubSettings.displayedLocation).toBe(DEFAULT_COMPANY_SETTINGS.publicLocationLabel);
    expect(pubSettings.displayedLocation).not.toContain("Jl. Rahasia");

    const firstSku = DEFAULT_PALLET_SKUS[0]!;
    const pubSku = toPublicPalletSku(firstSku);
    expect("hppGradeAIdr" in pubSku).toBe(false);
    expect(pubSku.priceMoqIdr).toBe(115_000);
  });
});
