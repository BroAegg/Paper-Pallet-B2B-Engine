import { describe, expect, it } from "vitest";
import { calculateIndonesianTax } from "@/lib/calculators/taxCoretaxEngine";
import { formatIdr } from "@/lib/format/currency";

describe("taxCoretaxEngine — PMK 131/2024 Kode 04 & Non-PKP Toggle", () => {
  it("PMK 131/2024 calculation on Rp 100.000.000 subtotal produces DPP Nilai Lain Rp 91.666.667 and PPN 12% = Rp 11.000.000 (Kode Faktur 04)", () => {
    const tax = calculateIndonesianTax(100_000_000, "PKP_CORETAX_04");

    expect(tax.taxMode).toBe("PKP_CORETAX_04");
    expect(tax.fakturCode).toBe("04");
    expect(tax.subtotalIdr).toBe(100_000_000);
    expect(tax.dppNilaiLainIdr).toBe(91_666_667);
    expect(tax.ppnIdr).toBe(11_000_000);
    expect(tax.grandTotalIdr).toBe(111_000_000);
    expect(tax.effectivePpnRatePct).toBe(11);

    expect(formatIdr(tax.dppNilaiLainIdr)).toBe("Rp 91.666.667");
    expect(formatIdr(tax.ppnIdr)).toBe("Rp 11.000.000");
    expect(formatIdr(tax.grandTotalIdr)).toBe("Rp 111.000.000");
  });

  it("supports line items array for PMK 131/2024 and never applies flat 12%", () => {
    const tax = calculateIndonesianTax(
      [
        { qty: 100, unitPriceIdr: 112_000 },
        { qty: 20, unitPriceIdr: 160_000 },
      ],
      "PKP_CORETAX_04"
    );

    // Subtotal = 11,200,000 + 3,200,000 = 14,400,000
    expect(tax.subtotalIdr).toBe(14_400_000);
    expect(tax.dppNilaiLainIdr).toBe(13_200_000);
    expect(tax.ppnIdr).toBe(1_584_000); // 11% effective, NOT 1,728,000 (flat 12%)
    expect(tax.grandTotalIdr).toBe(15_984_000);
  });

  it("defaults to NON_PKP mode for CV Gunung Makmur Abadi lean bootstrapping", () => {
    const tax = calculateIndonesianTax(11_500_000);

    expect(tax.taxMode).toBe("NON_PKP");
    expect(tax.fakturCode).toBeNull();
    expect(tax.dppNilaiLainIdr).toBe(0);
    expect(tax.ppnIdr).toBe(0);
    expect(tax.grandTotalIdr).toBe(11_500_000);
    expect(tax.disclosureId).toContain("Non-PKP");
  });
});
