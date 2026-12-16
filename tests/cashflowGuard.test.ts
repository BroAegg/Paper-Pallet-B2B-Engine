import { describe, expect, it } from "vitest";
import {
  estimateCustomCadPricing,
  evaluateCashflowGuard,
} from "@/lib/calculators/cashflowGuard";

describe("cashflowGuard — CV GMA Margin, Custom CAD & Rp 5.000.000 Working Capital Guard", () => {
  it("flags CRITICAL_CASHFLOW_RISK when Net 30 ties up working capital above Rp 5.000.000 limit", () => {
    // 100 pcs 1100x1100 Grade A: sell Rp 11.200.000, HPP Rp 7.000.000
    const res = evaluateCashflowGuard({
      subtotalSellIdr: 11_200_000,
      grandTotalIdr: 11_200_000,
      totalHppIdr: 7_000_000,
      paymentTerm: "NET_30",
      workingCapitalLimitIdr: 5_000_000,
    });

    expect(res.exceedsLimit).toBe(true);
    expect(res.riskLevel).toBe("CRITICAL_CASHFLOW_RISK");
    expect(res.creditReceivableAmountIdr).toBe(11_200_000);
    expect(res.workingCapitalTiedUpIdr).toBe(7_000_000);
    expect(res.alertMessageId).toContain("PERINGATAN CASHFLOW MERAH");
  });

  it("shows SAFE and 98.57% raw-material COGS coverage on 60% DP + 40% COD for 1100x1100 Grade A", () => {
    // 100 pcs @ Rp 115.000 sell (Rp 11.500.000), HPP @ Rp 70.000 (Rp 7.000.000)
    // 60% DP = Rp 6.900.000 -> covers 98.57% of Rp 7.000.000 HPP (only Rp 100.000 out-of-pocket)
    const res = evaluateCashflowGuard({
      subtotalSellIdr: 11_500_000,
      grandTotalIdr: 11_500_000,
      totalHppIdr: 7_000_000,
      paymentTerm: "DP60_COD40",
      workingCapitalLimitIdr: 5_000_000,
    });

    expect(res.exceedsLimit).toBe(false);
    expect(res.riskLevel).toBe("SAFE");
    expect(res.upfrontDpAmountIdr).toBe(6_900_000);
    expect(res.dpToCogsCoveragePct).toBeCloseTo(98.57, 2);
    expect(res.workingCapitalTiedUpIdr).toBe(100_000);
    expect(res.grossProfitIdr).toBe(4_500_000);
    expect(res.netMarginPct).toBeCloseTo(39.13, 2);
    // Legacy 15% kickback baseline comparison
    expect(res.legacyKickbackCostIdr).toBe(1_725_000);
    expect(res.directModelProfitAdvantageIdr).toBe(1_725_000);
  });

  it("estimates Custom CAD oversized pricing accurately with Grade B & PE coating surcharges", () => {
    const gradeA = estimateCustomCadPricing({
      lengthMm: 1630,
      widthMm: 1290,
      heightMm: 150,
      materialGrade: "GRADE_A_ECO",
      coatingOption: "STANDARD_KRAFT",
    });

    const gradeBPe = estimateCustomCadPricing({
      lengthMm: 1630,
      widthMm: 1290,
      heightMm: 150,
      materialGrade: "GRADE_B_NEW_MILL",
      coatingOption: "PE_WATER_SPLASH",
    });

    expect(gradeA.areaM2).toBeCloseTo(2.1027, 3);
    expect(gradeA.estimatedUnitHppIdr).toBeGreaterThan(90_000);
    expect(gradeBPe.estimatedUnitHppIdr).toBe(gradeA.estimatedUnitHppIdr + 45_000);
    expect(gradeBPe.estimatedUnitSellIdr).toBe(gradeA.estimatedUnitSellIdr + 65_000);
  });
});
