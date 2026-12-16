/**
 * Pure Indonesian Tax Engine
 * Supports:
 * 1. NON_PKP (Current CV Gunung Makmur Abadi bootstrapping default — no PPN billed)
 * 2. PKP_CORETAX_04 (PMK 131/2024 & Coretax DJP — Kode Faktur 04 for BKP non-mewah)
 *    - DPP Nilai Lain = Math.round(subtotal * 11 / 12)
 *    - PPN 12% (Kode 04) = Math.round(dppNilaiLain * 0.12)  [effectively 11% of subtotal]
 *    - Grand Total = subtotal + ppn
 */

export type TaxMode = "NON_PKP" | "PKP_CORETAX_04";

export interface TaxLineItem {
  qty: number;
  unitPriceIdr: number;
}

export interface TaxCalculationResult {
  taxMode: TaxMode;
  subtotalIdr: number;
  dppNilaiLainIdr: number;
  ppnRatePct: number;
  effectivePpnRatePct: number;
  ppnIdr: number;
  grandTotalIdr: number;
  fakturCode: "04" | null;
  disclosureId: string;
  disclosureEn: string;
}

export function calculateIndonesianTax(
  subtotalOrItems: number | TaxLineItem[],
  taxMode: TaxMode = "NON_PKP"
): TaxCalculationResult {
  const subtotalIdr =
    typeof subtotalOrItems === "number"
      ? Math.round(subtotalOrItems)
      : Math.round(
          subtotalOrItems.reduce((sum, item) => sum + item.qty * item.unitPriceIdr, 0)
        );

  if (taxMode === "NON_PKP") {
    return {
      taxMode: "NON_PKP",
      subtotalIdr,
      dppNilaiLainIdr: 0,
      ppnRatePct: 0,
      effectivePpnRatePct: 0,
      ppnIdr: 0,
      grandTotalIdr: subtotalIdr,
      fakturCode: null,
      disclosureId:
        "Status Badan Usaha: Non-PKP (Penawaran tanpa pemungutan PPN). Dapat ditingkatkan ke e-Faktur Coretax Kode 04 apabila status PKP aktif.",
      disclosureEn:
        "Tax Status: Non-VAT Registered Entity (Non-PKP — VAT not charged). Ready to transition to Coretax e-Faktur Code 04 once PKP status is active.",
    };
  }

  // PMK 131/2024 & Coretax DJP — BKP Non-Mewah (Kode Faktur 04)
  const dppNilaiLainIdr = Math.round((subtotalIdr * 11) / 12);
  const ppnIdr = Math.round(dppNilaiLainIdr * 0.12);
  const grandTotalIdr = subtotalIdr + ppnIdr;

  return {
    taxMode: "PKP_CORETAX_04",
    subtotalIdr,
    dppNilaiLainIdr,
    ppnRatePct: 12,
    effectivePpnRatePct: 11,
    ppnIdr,
    grandTotalIdr,
    fakturCode: "04",
    disclosureId:
      "Sesuai PMK 131/2024 & Coretax DJP (BKP Non-Mewah, Kode Faktur 04): DPP Nilai Lain = 11/12 × Harga Jual; PPN 12% × DPP Nilai Lain (efektif 11%).",
    disclosureEn:
      "Per PMK 131/2024 & DJP Coretax (Non-Luxury B2B Goods, Invoice Code 04): Other Tax Base (DPP Nilai Lain) = 11/12 × Subtotal; 12% VAT on DPP (effective 11%).",
  };
}
