/**
 * Pure Pricing, Custom CAD, CEO Margin, Kickback Comparison & Working Capital Cashflow Guard Engine
 * STRICTLY PRIVATE for CEO Admin (/admin/proposals) — NEVER expose HPP, Margin, or Cashflow alerts publicly.
 */

import type { PaperMaterialGrade } from "./carbonEngine";

export type CoatingOption = "STANDARD_KRAFT" | "PE_WATER_SPLASH" | "CORNER_PROTECTOR";

export type PaymentTermCode =
  | "DP50_COD50"
  | "DP60_COD40"
  | "NET_14"
  | "DISCOUNT_2_10_NET_30"
  | "NET_30"
  | "NET_60"
  | "PADI_UMKM";

export interface PaymentTermSpec {
  code: PaymentTermCode;
  labelId: string;
  labelEn: string;
  dpPercent: number; // % paid upfront at PO
  codPercent: number; // % paid on delivery
  creditDays: number; // 0 for DP+COD, 14/30/60 for credit terms
  isCreditTerm: boolean;
}

export const PAYMENT_TERMS: Record<PaymentTermCode, PaymentTermSpec> = {
  DP50_COD50: {
    code: "DP50_COD50",
    labelId: "50% DP saat PO + 50% COD saat Pengiriman (Default)",
    labelEn: "50% Deposit at PO + 50% COD on Delivery (Default)",
    dpPercent: 50,
    codPercent: 50,
    creditDays: 0,
    isCreditTerm: false,
  },
  DP60_COD40: {
    code: "DP60_COD40",
    labelId: "60% DP saat PO + 40% COD (Rekomendasi Order Custom / Perdana)",
    labelEn: "60% Deposit at PO + 40% COD (Recommended for First / Custom PO)",
    dpPercent: 60,
    codPercent: 40,
    creditDays: 0,
    isCreditTerm: false,
  },
  NET_14: {
    code: "NET_14",
    labelId: "Net 14 Hari (Klien Korporasi Terverifikasi)",
    labelEn: "Net 14 Days (Verified Corporate Accounts)",
    dpPercent: 0,
    codPercent: 0,
    creditDays: 14,
    isCreditTerm: true,
  },
  DISCOUNT_2_10_NET_30: {
    code: "DISCOUNT_2_10_NET_30",
    labelId: "2/10 Net 30 (Diskon 2% jika bayar ≤10 hari, jatuh tempo 30 hari)",
    labelEn: "2/10 Net 30 (2% discount if paid ≤10 days, net 30)",
    dpPercent: 0,
    codPercent: 0,
    creditDays: 30,
    isCreditTerm: true,
  },
  NET_30: {
    code: "NET_30",
    labelId: "Net 30 Hari",
    labelEn: "Net 30 Days",
    dpPercent: 0,
    codPercent: 0,
    creditDays: 30,
    isCreditTerm: true,
  },
  NET_60: {
    code: "NET_60",
    labelId: "Net 60 Hari",
    labelEn: "Net 60 Days",
    dpPercent: 0,
    codPercent: 0,
    creditDays: 60,
    isCreditTerm: true,
  },
  PADI_UMKM: {
    code: "PADI_UMKM",
    labelId: "PaDi UMKM / BUMN e-Procurement (Estimasi Cair 14–30 Hari)",
    labelEn: "PaDi UMKM / SOE e-Procurement (Est. 14–30 Days Settlement)",
    dpPercent: 0,
    codPercent: 0,
    creditDays: 30,
    isCreditTerm: true,
  },
};

export interface CustomCadPricingInput {
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  materialGrade: PaperMaterialGrade;
  coatingOption: CoatingOption;
  hppPerM2Idr?: number;
  sellPerM2Idr?: number;
  gradeBHppSurchargeIdr?: number;
  gradeBSellSurchargeIdr?: number;
  peCoatingHppSurchargeIdr?: number;
  peCoatingSellSurchargeIdr?: number;
  cornerProtectorHppIdr?: number;
  cornerProtectorSellIdr?: number;
}

export interface CustomCadPricingResult {
  areaM2: number;
  heightMultiplier: number;
  estimatedUnitHppIdr: number;
  estimatedUnitSellIdr: number;
  estimatedUnitWeightKg: number;
}

export function estimateCustomCadPricing(input: CustomCadPricingInput): CustomCadPricingResult {
  const areaM2 = Number(((input.lengthMm * input.widthMm) / 1_000_000).toFixed(4));
  // Height factor normalized to 120 mm standard deck; 150 mm oversized adds ~12% material
  const heightMultiplier = Number((1 + Math.max(0, input.heightMm - 120) * 0.004).toFixed(4));

  const baseHppRate = input.hppPerM2Idr ?? 48_000;
  const baseSellRate = input.sellPerM2Idr ?? 84_000;

  let hpp = Math.round(areaM2 * baseHppRate * heightMultiplier);
  let sell = Math.round(areaM2 * baseSellRate * heightMultiplier);

  if (input.materialGrade === "GRADE_B_NEW_MILL") {
    hpp += input.gradeBHppSurchargeIdr ?? 30_000;
    sell += input.gradeBSellSurchargeIdr ?? 45_000;
  }

  if (input.coatingOption === "PE_WATER_SPLASH") {
    hpp += input.peCoatingHppSurchargeIdr ?? 15_000;
    sell += input.peCoatingSellSurchargeIdr ?? 20_000;
  } else if (input.coatingOption === "CORNER_PROTECTOR") {
    hpp += input.cornerProtectorHppIdr ?? 6_000;
    sell += input.cornerProtectorSellIdr ?? 10_000;
  }

  // Round to nearest Rp 1.000 for clean B2B quotation pricing
  const estimatedUnitHppIdr = Math.round(hpp / 1_000) * 1_000;
  const estimatedUnitSellIdr = Math.round(sell / 1_000) * 1_000;
  const estimatedUnitWeightKg = Number((areaM2 * 5.4 * heightMultiplier).toFixed(2));

  return {
    areaM2,
    heightMultiplier,
    estimatedUnitHppIdr,
    estimatedUnitSellIdr,
    estimatedUnitWeightKg,
  };
}

export interface CashflowGuardInput {
  subtotalSellIdr: number;
  grandTotalIdr: number;
  totalHppIdr: number;
  paymentTerm: PaymentTermCode;
  workingCapitalLimitIdr: number; // Default Rp 5.000.000/bulan for CV GMA bootstrapping
  existingOpenReceivablesIdr?: number;
  legacyKickbackPct?: number; // Default 15% comparison vs broker/kickback model
}

export interface CashflowGuardResult {
  grossProfitIdr: number;
  netMarginPct: number;
  legacyKickbackCostIdr: number;
  legacyKickbackNetProfitIdr: number;
  legacyKickbackNetMarginPct: number;
  directModelProfitAdvantageIdr: number;
  upfrontDpAmountIdr: number;
  codAmountIdr: number;
  creditReceivableAmountIdr: number;
  dpToCogsCoveragePct: number; // e.g. 98.6% if 60% DP covers almost all HPP
  workingCapitalTiedUpIdr: number; // HPP funded out-of-pocket before cash arrives + existing receivables
  projectedTotalExposureIdr: number; // Receivable exposure + existing open receivables
  workingCapitalLimitIdr: number;
  exceedsLimit: boolean;
  riskLevel: "SAFE" | "CAUTION" | "CRITICAL_CASHFLOW_RISK";
  alertMessageId: string;
  alertMessageEn: string;
}

export function evaluateCashflowGuard(input: CashflowGuardInput): CashflowGuardResult {
  const term = PAYMENT_TERMS[input.paymentTerm];
  const existingReceivables = input.existingOpenReceivablesIdr ?? 0;
  const legacyKickbackPct = input.legacyKickbackPct ?? 15;

  const grossProfitIdr = Math.round(input.subtotalSellIdr - input.totalHppIdr);
  const netMarginPct =
    input.subtotalSellIdr > 0
      ? Number(((grossProfitIdr / input.subtotalSellIdr) * 100).toFixed(2))
      : 0;

  const legacyKickbackCostIdr = Math.round((input.subtotalSellIdr * legacyKickbackPct) / 100);
  const legacyKickbackNetProfitIdr = grossProfitIdr - legacyKickbackCostIdr;
  const legacyKickbackNetMarginPct =
    input.subtotalSellIdr > 0
      ? Number(((legacyKickbackNetProfitIdr / input.subtotalSellIdr) * 100).toFixed(2))
      : 0;

  const upfrontDpAmountIdr = Math.round((input.grandTotalIdr * term.dpPercent) / 100);
  const codAmountIdr = Math.round((input.grandTotalIdr * term.codPercent) / 100);
  const creditReceivableAmountIdr = term.isCreditTerm
    ? Math.max(0, input.grandTotalIdr - upfrontDpAmountIdr - codAmountIdr)
    : 0;

  const dpToCogsCoveragePct =
    input.totalHppIdr > 0
      ? Number(((upfrontDpAmountIdr / input.totalHppIdr) * 100).toFixed(2))
      : 0;

  // Out-of-pocket HPP tied up before customer cash arrives
  const outOfPocketHppIdr = Math.max(0, input.totalHppIdr - upfrontDpAmountIdr);
  const workingCapitalTiedUpIdr = term.isCreditTerm
    ? input.totalHppIdr + existingReceivables
    : outOfPocketHppIdr + existingReceivables;

  const projectedTotalExposureIdr = creditReceivableAmountIdr + existingReceivables;

  const creditExceedsLimit =
    term.isCreditTerm &&
    (projectedTotalExposureIdr > input.workingCapitalLimitIdr ||
      workingCapitalTiedUpIdr > input.workingCapitalLimitIdr);

  const dpCogsShortfallExceedsLimit =
    !term.isCreditTerm && workingCapitalTiedUpIdr > input.workingCapitalLimitIdr;

  const exceedsLimit = creditExceedsLimit || dpCogsShortfallExceedsLimit;

  let riskLevel: CashflowGuardResult["riskLevel"] = "SAFE";
  let alertMessageId =
    "AMAN: Modal kerja terlindungi oleh uang muka (DP) dan berada di bawah batas aman bulanan.";
  let alertMessageEn =
    "SAFE: Working capital is protected by upfront deposit and remains within monthly limit.";

  if (creditExceedsLimit) {
    riskLevel = "CRITICAL_CASHFLOW_RISK";
    alertMessageId = `PERINGATAN CASHFLOW MERAH: Termin ${term.labelId} menahan modal/piutang melewati batas aman bulanan. Ganti ke "50% DP + 50% COD" atau "60% DP + 40% COD" agar modal bahan baku tertutup uang muka klien.`;
    alertMessageEn = `CRITICAL CASHFLOW ALERT: Term ${term.labelEn} ties up working capital above your monthly safety limit. Switch to "50% DP + 50% COD" or "60% DP + 40% COD".`;
  } else if (dpCogsShortfallExceedsLimit) {
    riskLevel = "CAUTION";
    alertMessageId = `PERHATIAN MODAL KERJA: Selisih HPP di atas DP (${dpToCogsCoveragePct}% tertutupi) melebihi batas aman modal kerja. Pertimbangkan naikkan ke "60% DP + 40% COD".`;
    alertMessageEn = `WORKING CAPITAL CAUTION: Uncovered COGS gap (${dpToCogsCoveragePct}% covered by DP) exceeds your monthly limit. Consider switching to "60% DP + 40% COD".`;
  }

  return {
    grossProfitIdr,
    netMarginPct,
    legacyKickbackCostIdr,
    legacyKickbackNetProfitIdr,
    legacyKickbackNetMarginPct,
    directModelProfitAdvantageIdr: legacyKickbackCostIdr,
    upfrontDpAmountIdr,
    codAmountIdr,
    creditReceivableAmountIdr,
    dpToCogsCoveragePct,
    workingCapitalTiedUpIdr,
    projectedTotalExposureIdr,
    workingCapitalLimitIdr: input.workingCapitalLimitIdr,
    exceedsLimit,
    riskLevel,
    alertMessageId,
    alertMessageEn,
  };
}
