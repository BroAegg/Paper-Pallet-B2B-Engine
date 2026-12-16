/**
 * Default seed data & safe public projections for CV Gunung Makmur Abadi.
 * Guarantees zero leakage of internal HPP/COGS, exact street address (when disabled),
 * or private CRM notes into public pages or Digital Sales Rooms.
 */

import type { CompanySettingsRow, PalletSkuRow } from "./schema";

export interface TrialOfferConfig {
  programTitleId: string;
  programTitleEn: string;
  option1TitleId: string;
  option1TitleEn: string;
  option1DescId: string;
  option1DescEn: string;
  option2TitleId: string;
  option2TitleEn: string;
  option2DescId: string;
  option2DescEn: string;
  option2PackPriceIdr: number;
}

export interface DocumentProofSlot {
  key: "bbspji_kan" | "iso_8611_video" | "legal_vendor_pack" | "recycled_fiber_statement";
  labelId: string;
  labelEn: string;
  status: "PLACEHOLDER" | "UPLOADED";
  url: string | null;
  placeholderNotice: string;
}

export const DEFAULT_TRIAL_OFFER_CONFIG: TrialOfferConfig = {
  programTitleId: "Program Uji Beban Zero-Risk",
  programTitleEn: "Zero-Risk Load Trial Program",
  option1TitleId: "Gratis 1 Unit Sampel (Terkualifikasi)",
  option1TitleEn: "Free 1-Unit Qualified Sample",
  option1DescId:
    "Khusus pabrik/eksportir terkualifikasi di koridor Jawa Barat untuk verifikasi fisik & dimensi forklift/hand pallet.",
  option1DescEn:
    "For qualified West Java factories/exporters to verify physical fit with forklifts and hand pallet jacks.",
  option2TitleId: "Paket Uji 5 Unit (Biaya 100% Dipotong di PO Pertama)",
  option2TitleEn: "5-Unit Load Test Pack (100% Credited on First PO)",
  option2DescId:
    "Uji beban penuh 5 unit di lini gudang & QA/QC Anda. Biaya paket 100% dipotong langsung sebagai kredit di PO pertama.",
  option2DescEn:
    "Full 5-unit operational load test for your Warehouse & QA/QC team. Pack fee is 100% credited back on your first production PO.",
  option2PackPriceIdr: 625_000,
};

export const DEFAULT_DOCUMENT_SLOTS: DocumentProofSlot[] = [
  {
    key: "bbspji_kan",
    labelId: "Laporan Uji Kuat Tekan BBSPJI Selulosa (KAN)",
    labelEn: "BBSPJI Cellulose Compression Lab Report (KAN)",
    status: "PLACEHOLDER",
    url: null,
    placeholderNotice: "[PLACEHOLDER — UPLOAD REAL DOCUMENT IN ADMIN]",
  },
  {
    key: "iso_8611_video",
    labelId: "Video Uji Beban Statis & Dinamis (Protokol ISO 8611)",
    labelEn: "Static & Dynamic Load Test Video (ISO 8611 Protocol)",
    status: "PLACEHOLDER",
    url: null,
    placeholderNotice: "[PLACEHOLDER — UPLOAD REAL DOCUMENT IN ADMIN]",
  },
  {
    key: "legal_vendor_pack",
    labelId: "Legal Vendor Pack CV Gunung Makmur Abadi (Akta, NIB KBLI 17022, NPWP)",
    labelEn: "Legal Vendor Pack CV Gunung Makmur Abadi (Deed, NIB KBLI 17022, Tax ID)",
    status: "PLACEHOLDER",
    url: null,
    placeholderNotice: "[PLACEHOLDER — UPLOAD REAL DOCUMENT IN ADMIN]",
  },
  {
    key: "recycled_fiber_statement",
    labelId: "Surat Pernyataan Bahan Baku 100% Recycled Paper Fiber (EU EUDR/PPWR)",
    labelEn: "100% Recycled Paper Fiber Material Declaration (EU EUDR/PPWR)",
    status: "PLACEHOLDER",
    url: null,
    placeholderNotice: "[PLACEHOLDER — UPLOAD REAL DOCUMENT IN ADMIN]",
  },
];

export const DEFAULT_COMPANY_SETTINGS: CompanySettingsRow = {
  id: 1,
  legalName: "CV Gunung Makmur Abadi",
  brandName: "CV Gunung Makmur Abadi",
  ownerName: "Ishak Billik",
  taxModeDefault: "NON_PKP",
  factoryAddress: "",
  showExactAddress: false,
  publicLocationLabel:
    "Bandung Raya, Jawa Barat (Operasional Made-to-Order | Kunjungan Workshop Berdasarkan Janji Temu)",
  whatsappNumber: "+62 800-0000-0000 [EDIT IN ADMIN SETTINGS]",
  corporateEmail: "sales@gunungmakmurabadi.id [EDIT IN ADMIN SETTINGS]",
  siteDomain: "gunungmakmurabadi.id",
  workingCapitalLimitIdr: 5_000_000,
  defaultPaymentTerm: "DP50_COD50",
  gradeBHppSurchargeIdr: 30_000,
  gradeBSellSurchargeIdr: 45_000,
  peCoatingHppSurchargeIdr: 15_000,
  peCoatingSellSurchargeIdr: 20_000,
  customCadHppPerM2Idr: 48_000,
  customCadSellPerM2Idr: 84_000,
  trialOfferConfigJson: JSON.stringify(DEFAULT_TRIAL_OFFER_CONFIG),
  documentsJson: JSON.stringify(DEFAULT_DOCUMENT_SLOTS),
  updatedAt: "2026-12-16T00:00:00.000Z",
};

export const DEFAULT_PALLET_SKUS: PalletSkuRow[] = [
  {
    id: "sku-1100x1100",
    code: "GMA-1111-120",
    nameId: "Export Standard 1100 × 1100 × 120 mm",
    nameEn: "Export Standard 1100 × 1100 × 120 mm",
    category: "STANDARD",
    lengthMm: 1100,
    widthMm: 1100,
    heightMm: 120,
    unitWeightKg: 6.2,
    staticLoadKg: 2500,
    dynamicLoadKg: 1000,
    forkliftEntry: "4-Way Forklift & Hand Pallet Jack",
    leadTimeWorkdays: "5–7 hari kerja",
    moq: 50,
    hppGradeAIdr: 70_000,
    priceMoqIdr: 115_000,
    priceTier100Idr: 112_000,
    priceTier300Idr: 108_000,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "sku-1200x1000",
    code: "GMA-1210-120",
    nameId: "ISO Standard 1200 × 1000 × 120 mm",
    nameEn: "ISO Standard 1200 × 1000 × 120 mm",
    category: "STANDARD",
    lengthMm: 1200,
    widthMm: 1000,
    heightMm: 120,
    unitWeightKg: 6.5,
    staticLoadKg: 2500,
    dynamicLoadKg: 1000,
    forkliftEntry: "4-Way Forklift & Hand Pallet Jack",
    leadTimeWorkdays: "5–7 hari kerja",
    moq: 50,
    hppGradeAIdr: 75_000,
    priceMoqIdr: 125_000,
    priceTier100Idr: 120_000,
    priceTier300Idr: 115_000,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "sku-1200x800",
    code: "GMA-1208-120",
    nameId: "Euro Pallet 1200 × 800 × 120 mm",
    nameEn: "Euro Pallet 1200 × 800 × 120 mm",
    category: "STANDARD",
    lengthMm: 1200,
    widthMm: 800,
    heightMm: 120,
    unitWeightKg: 5.5,
    staticLoadKg: 2000,
    dynamicLoadKg: 800,
    forkliftEntry: "4-Way Forklift & Hand Pallet Jack",
    leadTimeWorkdays: "5–7 hari kerja",
    moq: 50,
    hppGradeAIdr: 68_000,
    priceMoqIdr: 110_000,
    priceTier100Idr: 107_000,
    priceTier300Idr: 103_000,
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "sku-970x1630",
    code: "GMA-CUST-9716",
    nameId: "Custom Oversized 970 × 1630 × 150 mm",
    nameEn: "Custom Oversized 970 × 1630 × 150 mm",
    category: "CUSTOM_OVERSIZED",
    lengthMm: 1630,
    widthMm: 970,
    heightMm: 150,
    unitWeightKg: 8.8,
    staticLoadKg: 2500,
    dynamicLoadKg: 900,
    forkliftEntry: "2-Way / 4-Way Forklift & Hand Pallet Jack",
    leadTimeWorkdays: "7–10 hari kerja",
    moq: 15,
    hppGradeAIdr: 92_000,
    priceMoqIdr: 160_000,
    priceTier100Idr: 155_000,
    priceTier300Idr: 149_000,
    isActive: true,
    sortOrder: 4,
  },
  {
    id: "sku-1290x1630",
    code: "GMA-CUST-1216",
    nameId: "Custom Oversized Jumbo 1290 × 1630 × 150 mm",
    nameEn: "Custom Oversized Jumbo 1290 × 1630 × 150 mm",
    category: "CUSTOM_OVERSIZED",
    lengthMm: 1630,
    widthMm: 1290,
    heightMm: 150,
    unitWeightKg: 10.2,
    staticLoadKg: 3000,
    dynamicLoadKg: 1000,
    forkliftEntry: "2-Way / 4-Way Forklift & Hand Pallet Jack",
    leadTimeWorkdays: "7–10 hari kerja",
    moq: 15,
    hppGradeAIdr: 100_000,
    priceMoqIdr: 175_000,
    priceTier100Idr: 169_000,
    priceTier300Idr: 162_000,
    isActive: true,
    sortOrder: 5,
  },
];

export type PublicCompanySettings = Omit<
  CompanySettingsRow,
  | "factoryAddress"
  | "workingCapitalLimitIdr"
  | "gradeBHppSurchargeIdr"
  | "peCoatingHppSurchargeIdr"
  | "customCadHppPerM2Idr"
> & {
  displayedLocation: string;
};

export type PublicPalletSku = Omit<PalletSkuRow, "hppGradeAIdr">;

export function toPublicCompanySettings(row: CompanySettingsRow): PublicCompanySettings {
  const displayedLocation =
    row.showExactAddress && row.factoryAddress.trim().length > 0
      ? row.factoryAddress
      : row.publicLocationLabel;

  return {
    id: row.id,
    legalName: row.legalName,
    brandName: row.brandName,
    ownerName: row.ownerName,
    taxModeDefault: row.taxModeDefault,
    showExactAddress: row.showExactAddress,
    publicLocationLabel: row.publicLocationLabel,
    displayedLocation,
    whatsappNumber: row.whatsappNumber,
    corporateEmail: row.corporateEmail,
    siteDomain: row.siteDomain,
    defaultPaymentTerm: row.defaultPaymentTerm,
    gradeBSellSurchargeIdr: row.gradeBSellSurchargeIdr,
    peCoatingSellSurchargeIdr: row.peCoatingSellSurchargeIdr,
    customCadSellPerM2Idr: row.customCadSellPerM2Idr,
    trialOfferConfigJson: row.trialOfferConfigJson,
    documentsJson: row.documentsJson,
    updatedAt: row.updatedAt,
  };
}

export function toPublicPalletSku(row: PalletSkuRow): PublicPalletSku {
  const { hppGradeAIdr: _privateHpp, ...publicFields } = row;
  return publicFields;
}
