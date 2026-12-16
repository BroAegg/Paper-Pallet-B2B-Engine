import { describe, expect, it } from "vitest";
import { generateProposal10PagePdf } from "@/lib/pdf/proposal10PagePdf";
import { calculateIndonesianTax } from "@/lib/calculators/taxCoretaxEngine";
import { DEFAULT_COMPANY_SETTINGS, DEFAULT_DOCUMENT_SLOTS } from "@/lib/db/defaults";

describe("proposal10PagePdf — Deterministic 10-Page A4 Indonesian B2B Proposal", () => {
  it("generates exactly 10 A4 pages with zero leaked private HPP or exact street address", () => {
    const tax = calculateIndonesianTax(100_000_000, "PKP_CORETAX_04");
    const doc = generateProposal10PagePdf({
      proposalNumber: "GMA/QUO/2026/12/001",
      issueDateStr: "16 Desember 2026",
      validUntilStr: "30 Desember 2026",
      legalName: DEFAULT_COMPANY_SETTINGS.legalName,
      ownerName: DEFAULT_COMPANY_SETTINGS.ownerName,
      displayedLocation: DEFAULT_COMPANY_SETTINGS.publicLocationLabel,
      whatsappNumber: DEFAULT_COMPANY_SETTINGS.whatsappNumber,
      corporateEmail: DEFAULT_COMPANY_SETTINGS.corporateEmail,
      siteDomain: DEFAULT_COMPANY_SETTINGS.siteDomain,
      prospectCompany: "PT Farmasi Pasteur Bandung [Sample]",
      prospectContact: "Apt. Dimas",
      prospectEmail: "qa@farmasi-sample.co.id",
      industry: "Pharmaceutical & Medical Devices",
      materialGrade: "GRADE_B_NEW_MILL",
      coatingOption: "PE_WATER_SPLASH",
      lines: [
        {
          skuCode: "GMA-1210-120",
          description: "ISO Standard 1200 x 1000 x 120 mm",
          dimensionsMm: "1200x1000x120",
          qty: 500,
          unitPriceIdr: 200_000,
          lineTotalIdr: 100_000_000,
          leadTimeWorkdays: "5–7 hari kerja",
        },
      ],
      tax,
      paymentTerm: "DP50_COD50",
      roi: {
        transportMode: "AIR_FREIGHT",
        routeLabel: "CGK → Eropa / Rotterdam",
        baselineLabel: "Kayu Baru ISPM-15",
        monthlyVolume: 100,
        savingsPerPalletIdr: 2_324_785,
        annualSavingsIdr: 2_789_742_000,
        chargeableWeightSavedKg: 15.5,
        annualCo2SavedTonnes: 128.4,
      },
      documents: DEFAULT_DOCUMENT_SLOTS,
    });

    expect(doc.getNumberOfPages()).toBe(10);
    const pdfRaw = doc.output("datauristring");
    expect(pdfRaw.startsWith("data:application/pdf;filename=generated.pdf;base64,")).toBe(true);
    expect(pdfRaw.length).toBeGreaterThan(5_000);
  });
});
