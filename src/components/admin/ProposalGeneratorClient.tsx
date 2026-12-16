"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Lock,
  Plus,
  Ruler,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import type {
  AccountRow,
  CompanySettingsRow,
  PalletSkuRow,
  ProposalRow,
} from "@/lib/db/schema";
import { DEFAULT_DOCUMENT_SLOTS, type DocumentProofSlot } from "@/lib/db/defaults";
import {
  calculateAirFreightTco,
  calculateSeaFcl40ftTco,
  EXPORT_ROUTES,
  type BaselinePalletType,
  type ExportRouteCode,
  type TransportMode,
} from "@/lib/calculators/tcoEngine";
import {
  calculateScope3Carbon,
  type PaperMaterialGrade,
} from "@/lib/calculators/carbonEngine";
import { calculateIndonesianTax, type TaxMode } from "@/lib/calculators/taxCoretaxEngine";
import {
  estimateCustomCadPricing,
  evaluateCashflowGuard,
  PAYMENT_TERMS,
  type CoatingOption,
  type PaymentTermCode,
} from "@/lib/calculators/cashflowGuard";
import { formatIdr, formatNumberId, formatPercent } from "@/lib/format/currency";
import {
  downloadProposal10PagePdf,
  type Proposal10PagePayload,
} from "@/lib/pdf/proposal10PagePdf";

interface BuilderLine {
  id: string;
  skuCode: string;
  description: string;
  dimensionsMm: string;
  qty: number;
  unitPriceIdr: number;
  unitHppIdr: number;
  leadTimeWorkdays: string;
}

const INDUSTRIES = [
  "Textile & Garment Export",
  "Pharmaceutical & Medical Devices",
  "Carpet & Furniture Export",
  "Automotive & Precision Parts",
  "Electronics & Semiconductor Packaging",
  "Food, Beverage & Nutraceuticals",
  "Corrugated Box & Freight Forwarding (B2B2B)",
];

function resolveTierPrice(sku: PalletSkuRow, qty: number): number {
  if (qty >= 300) return sku.priceTier300Idr;
  if (qty >= 100) return sku.priceTier100Idr;
  return sku.priceMoqIdr;
}

export function ProposalGeneratorClient({
  settings,
  skus,
  accounts,
  initialProposals,
}: {
  settings: CompanySettingsRow;
  skus: PalletSkuRow[];
  accounts: AccountRow[];
  initialProposals: ProposalRow[];
}) {
  const defaultSku = skus[0]!;
  const [savedProposals, setSavedProposals] = useState<ProposalRow[]>(initialProposals);

  // Proposal Metadata
  const [proposalNumber, setProposalNumber] = useState(
    `GMA/QUO/2026/12/${String(initialProposals.length + 1).padStart(3, "0")}`
  );
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");
  const [prospectCompany, setProspectCompany] = useState("PT Farmasi Pasteur Bandung [Sample]");
  const [prospectContact, setProspectContact] = useState("Apt. Dimas — QA & Procurement");
  const [prospectEmail, setProspectEmail] = useState("procurement@farmasi-sample.co.id");
  const [industry, setIndustry] = useState("Pharmaceutical & Medical Devices");
  const [validDays, setValidDays] = useState(14);

  // Material, Coating, Tax & Payment
  const [materialGrade, setMaterialGrade] = useState<PaperMaterialGrade>("GRADE_A_ECO");
  const [coatingOption, setCoatingOption] = useState<CoatingOption>("STANDARD_KRAFT");
  const [taxMode, setTaxMode] = useState<TaxMode>(
    settings.taxModeDefault === "PKP_CORETAX_04" ? "PKP_CORETAX_04" : "NON_PKP"
  );
  const [paymentTerm, setPaymentTerm] = useState<PaymentTermCode>(
    (settings.defaultPaymentTerm as PaymentTermCode) || "DP50_COD50"
  );
  const [existingOpenReceivablesIdr, setExistingOpenReceivablesIdr] = useState<number>(0);

  // Line Items
  const [lines, setLines] = useState<BuilderLine[]>([
    {
      id: "line-1",
      skuCode: defaultSku.code,
      description: defaultSku.nameId,
      dimensionsMm: `${defaultSku.lengthMm}×${defaultSku.widthMm}×${defaultSku.heightMm}`,
      qty: 100,
      unitPriceIdr: resolveTierPrice(defaultSku, 100),
      unitHppIdr: defaultSku.hppGradeAIdr,
      leadTimeWorkdays: defaultSku.leadTimeWorkdays,
    },
  ]);

  // Custom CAD Quick Add State
  const [cadL, setCadL] = useState(1630);
  const [cadW, setCadW] = useState(1290);
  const [cadH, setCadH] = useState(150);
  const [cadQty, setCadQty] = useState(30);

  // Attached ROI Config (Page 3 of Proposal)
  const [roiMode, setRoiMode] = useState<TransportMode>("AIR_FREIGHT");
  const [roiRoute, setRoiRoute] = useState<ExportRouteCode>("EU_ROTTERDAM");
  const [roiBaseline, setRoiBaseline] = useState<BaselinePalletType>("WOOD_NEW_ISPM15");
  const [roiMonthlyVol, setRoiMonthlyVol] = useState<number>(100);
  const [roiCargoWeight, setRoiCargoWeight] = useState<number>(450);

  // UI Status & 10-Page Preview Modal
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const gradeSellSurcharge =
    materialGrade === "GRADE_B_NEW_MILL" ? settings.gradeBSellSurchargeIdr : 0;
  const gradeHppSurcharge =
    materialGrade === "GRADE_B_NEW_MILL" ? settings.gradeBHppSurchargeIdr : 0;
  const coatingSellSurcharge =
    coatingOption === "PE_WATER_SPLASH"
      ? settings.peCoatingSellSurchargeIdr
      : coatingOption === "CORNER_PROTECTOR"
        ? 10_000
        : 0;
  const coatingHppSurcharge =
    coatingOption === "PE_WATER_SPLASH"
      ? settings.peCoatingHppSurchargeIdr
      : coatingOption === "CORNER_PROTECTOR"
        ? 6_000
        : 0;

  // Apply CRM account selection
  const handleSelectAccount = (accountId: string) => {
    setSelectedAccountId(accountId);
    const acc = accounts.find((a) => a.id === accountId);
    if (!acc) return;
    setProspectCompany(acc.companyName);
    setIndustry(acc.industry);
    setRoiMonthlyVol(acc.estimatedMonthlyVolume);
    if (acc.primaryRoute in EXPORT_ROUTES) {
      setRoiRoute(acc.primaryRoute as ExportRouteCode);
    }
    setRoiMode(acc.tier === "TIER_1_AIR_FREIGHT" ? "AIR_FREIGHT" : "SEA_FCL_40FT");
  };

  const addSkuLine = (sku: PalletSkuRow, qty = 100) => {
    const sell = resolveTierPrice(sku, qty) + gradeSellSurcharge + coatingSellSurcharge;
    const hpp = sku.hppGradeAIdr + gradeHppSurcharge + coatingHppSurcharge;
    setLines((prev) => [
      ...prev,
      {
        id: `line-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        skuCode: sku.code,
        description: sku.nameId,
        dimensionsMm: `${sku.lengthMm}×${sku.widthMm}×${sku.heightMm}`,
        qty,
        unitPriceIdr: sell,
        unitHppIdr: hpp,
        leadTimeWorkdays: sku.leadTimeWorkdays,
      },
    ]);
  };

  const addCustomCadLine = () => {
    const est = estimateCustomCadPricing({
      lengthMm: cadL,
      widthMm: cadW,
      heightMm: cadH,
      materialGrade,
      coatingOption,
      hppPerM2Idr: settings.customCadHppPerM2Idr,
      sellPerM2Idr: settings.customCadSellPerM2Idr,
      gradeBHppSurchargeIdr: settings.gradeBHppSurchargeIdr,
      gradeBSellSurchargeIdr: settings.gradeBSellSurchargeIdr,
      peCoatingHppSurchargeIdr: settings.peCoatingHppSurchargeIdr,
      peCoatingSellSurchargeIdr: settings.peCoatingSellSurchargeIdr,
    });
    setLines((prev) => [
      ...prev,
      {
        id: `cad-${Date.now()}`,
        skuCode: `GMA-CAD-${cadL}x${cadW}`,
        description: `Custom CAD Oversized (${materialGrade === "GRADE_B_NEW_MILL" ? "Grade B" : "Grade A"})`,
        dimensionsMm: `${cadL}×${cadW}×${cadH}`,
        qty: Math.max(15, cadQty || 15),
        unitPriceIdr: est.estimatedUnitSellIdr,
        unitHppIdr: est.estimatedUnitHppIdr,
        leadTimeWorkdays: "7–10 hari kerja",
      },
    ]);
  };

  // Authoritative Tax + Cashflow + ROI computations
  const tax = useMemo(
    () =>
      calculateIndonesianTax(
        lines.map((l) => ({ qty: l.qty, unitPriceIdr: l.unitPriceIdr })),
        taxMode
      ),
    [lines, taxMode]
  );

  const totalHppIdr = useMemo(
    () => lines.reduce((sum, l) => sum + l.qty * l.unitHppIdr, 0),
    [lines]
  );

  const cashflow = useMemo(
    () =>
      evaluateCashflowGuard({
        subtotalSellIdr: tax.subtotalIdr,
        grandTotalIdr: tax.grandTotalIdr,
        totalHppIdr,
        paymentTerm,
        workingCapitalLimitIdr: settings.workingCapitalLimitIdr,
        existingOpenReceivablesIdr,
      }),
    [tax, totalHppIdr, paymentTerm, settings.workingCapitalLimitIdr, existingOpenReceivablesIdr]
  );

  const roiAttached = useMemo(() => {
    const air = calculateAirFreightTco({
      lengthCm: 120,
      widthCm: 100,
      cargoHeightCm: 100,
      cargoNetWeightKg: roiCargoWeight,
      monthlyVolume: roiMonthlyVol,
      routeCode: roiRoute,
      baselinePallet: roiBaseline,
      paperPalletHeightCm: 12,
      includeDestinationDisposal: true,
    });
    const sea = calculateSeaFcl40ftTco({
      monthlyVolume: roiMonthlyVol,
      baselinePallet: roiBaseline,
      useContainerFumigation: true,
      includeDestinationDisposal: true,
    });
    const carbon = calculateScope3Carbon({
      transportMode: roiMode,
      routeCode: roiRoute,
      baselinePallet: roiBaseline,
      paperMaterialGrade: materialGrade,
      monthlyVolume: roiMonthlyVol,
    });
    return {
      transportMode: roiMode,
      routeLabel: EXPORT_ROUTES[roiRoute].labelId,
      baselineLabel:
        roiBaseline === "WOOD_NEW_ISPM15"
          ? "Kayu Baru ISPM-15 (22 kg)"
          : roiBaseline === "WOOD_USED_HT"
            ? "Kayu Bekas + HT (23 kg)"
            : "Plastik One-Way (8,5 kg)",
      monthlyVolume: roiMonthlyVol,
      savingsPerPalletIdr:
        roiMode === "AIR_FREIGHT"
          ? air.totalTcoSavingsPerPalletIdr
          : sea.totalTcoSavingsPerPalletIdr,
      annualSavingsIdr: roiMode === "AIR_FREIGHT" ? air.annualSavingsIdr : sea.annualSavingsIdr,
      chargeableWeightSavedKg: air.chargeableWeightSavedKg,
      annualCo2SavedTonnes: carbon.annualCo2SavedTonnes,
    };
  }, [roiMode, roiRoute, roiBaseline, roiMonthlyVol, roiCargoWeight, materialGrade]);

  const docs: DocumentProofSlot[] = useMemo(() => {
    try {
      return JSON.parse(settings.documentsJson) as DocumentProofSlot[];
    } catch {
      return DEFAULT_DOCUMENT_SLOTS;
    }
  }, [settings.documentsJson]);

  const displayedLocation =
    settings.showExactAddress && settings.factoryAddress.trim().length > 0
      ? settings.factoryAddress
      : settings.publicLocationLabel;

  const buildPdfPayload = (): Proposal10PagePayload => {
    const now = new Date();
    const validUntil = new Date(now.getTime() + validDays * 86400 * 1000);
    return {
      proposalNumber,
      issueDateStr: now.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      validUntilStr: validUntil.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      legalName: settings.legalName,
      ownerName: settings.ownerName,
      displayedLocation,
      whatsappNumber: settings.whatsappNumber,
      corporateEmail: settings.corporateEmail,
      siteDomain: settings.siteDomain,
      prospectCompany,
      prospectContact,
      prospectEmail,
      industry,
      materialGrade,
      coatingOption,
      lines: lines.map((l) => ({
        skuCode: l.skuCode,
        description: l.description,
        dimensionsMm: l.dimensionsMm,
        qty: l.qty,
        unitPriceIdr: l.unitPriceIdr,
        lineTotalIdr: l.qty * l.unitPriceIdr,
        leadTimeWorkdays: l.leadTimeWorkdays,
      })),
      tax,
      paymentTerm,
      roi: roiAttached,
      documents: docs,
    };
  };

  const handleSaveAndExport = async () => {
    setFeedback(null);
    setSaving(true);
    try {
      const validUntilIso = new Date(Date.now() + validDays * 86400 * 1000).toISOString();
      const res = await fetch("/api/admin/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proposalNumber,
          accountId: selectedAccountId || null,
          prospectCompany,
          prospectContact,
          prospectEmail,
          industry,
          materialGrade,
          coatingOption,
          taxMode,
          paymentTerm,
          existingOpenReceivablesIdr,
          lines: lines.map((l) => ({
            skuCode: l.skuCode,
            description: l.description,
            dimensionsMm: l.dimensionsMm,
            qty: l.qty,
            unitPriceIdr: l.unitPriceIdr,
            unitHppIdr: l.unitHppIdr,
            leadTimeWorkdays: l.leadTimeWorkdays,
          })),
          roiSnapshotJson: JSON.stringify(roiAttached),
          validUntil: validUntilIso,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        proposal?: ProposalRow;
        persistedTo?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.proposal) {
        setFeedback({ type: "err", text: json.error ?? "Gagal menyimpan proposal." });
        return;
      }

      setSavedProposals((prev) => [json.proposal!, ...prev]);
      downloadProposal10PagePdf(buildPdfPayload());
      setFeedback({
        type: "ok",
        text: `Proposal ${proposalNumber} tersimpan (${json.persistedTo}) & PDF 10 halaman berhasil diunduh!`,
      });
      setProposalNumber(
        `GMA/QUO/2026/12/${String(savedProposals.length + 2).padStart(3, "0")}`
      );
    } catch {
      setFeedback({ type: "err", text: "Kesalahan jaringan saat menyimpan proposal." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Generator Proposal &amp; Quotation PDF 10 Halaman
          </h1>
          <p className="text-sm text-slate-600">
            Menggantikan proposal lama secara permanen — lengkap dengan Cashflow Guard{" "}
            <strong>{formatIdr(settings.workingCapitalLimitIdr)}/bulan</strong> &amp; toggle pajak
            Non-PKP / Coretax Kode 04.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            <Eye className="h-4 w-4 text-blue-700" /> Preview 10 Halaman
          </button>
          <button
            type="button"
            onClick={handleSaveAndExport}
            disabled={saving || lines.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-blue-800 disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            {saving ? "Menyimpan & Render PDF..." : "Simpan & Download PDF 10-Hal"}
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-3.5 text-sm font-semibold ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* LOUD RED CASHFLOW GUARD BANNER (CEO PRIVATE) */}
      {cashflow.riskLevel === "CRITICAL_CASHFLOW_RISK" && (
        <div className="rounded-2xl border-2 border-red-600 bg-red-50 p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-red-700" />
              <div>
                <div className="text-sm font-extrabold text-red-900">
                  PERINGATAN CASHFLOW GUARD MERAH — MELEBIHI BATAS MODAL KERJA{" "}
                  {formatIdr(settings.workingCapitalLimitIdr)}!
                </div>
                <p className="mt-1 text-xs leading-relaxed text-red-800">
                  {cashflow.alertMessageId} (Modal/Piutang tertahan:{" "}
                  <strong className="tabular-nums">
                    {formatIdr(cashflow.projectedTotalExposureIdr)}
                  </strong>{" "}
                  | HPP bahan baku:{" "}
                  <strong className="tabular-nums">{formatIdr(totalHppIdr)}</strong>)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPaymentTerm("DP60_COD40")}
              className="shrink-0 rounded-lg bg-red-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-800"
            >
              Switch Aman ke 60% DP + 40% COD
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT 7 COLS: PROPOSAL BUILDER */}
        <div className="space-y-5 lg:col-span-7">
          {/* 1. Prospect Info */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">1. Identitas Prospek &amp; Nomor Proposal</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-slate-600">
                  Ambil Cepat dari CRM Jawa Barat (Opsional)
                </span>
                <select
                  value={selectedAccountId}
                  onChange={(e) => handleSelectAccount(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                >
                  <option value="">-- Input Prospek Manual --</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.companyName} ({a.westJavaZone.replace("ZONE_", "Z")} • {a.industry})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Nomor Proposal *</span>
                <input
                  type="text"
                  value={proposalNumber}
                  onChange={(e) => setProposalNumber(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Masa Berlaku (Hari)</span>
                <input
                  type="number"
                  min={7}
                  max={60}
                  value={validDays}
                  onChange={(e) => setValidDays(Number(e.target.value))}
                  className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Nama Perusahaan Prospek *</span>
                <input
                  type="text"
                  value={prospectCompany}
                  onChange={(e) => setProspectCompany(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Sektor Industri</span>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {INDUSTRIES.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">PIC / Up.</span>
                <input
                  type="text"
                  value={prospectContact}
                  onChange={(e) => setProspectContact(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Email Prospek</span>
                <input
                  type="email"
                  value={prospectEmail}
                  onChange={(e) => setProspectEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
            </div>
          </div>

          {/* 2. Grade, Coating, Tax & Payment Term */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">
              2. Grade Material, Mode Pajak &amp; Termin Pembayaran
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Grade Material</span>
                <select
                  value={materialGrade}
                  onChange={(e) => setMaterialGrade(e.target.value as PaperMaterialGrade)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
                >
                  <option value="GRADE_A_ECO">Grade A — Eco-Recycled Industrial (Default)</option>
                  <option value="GRADE_B_NEW_MILL">
                    Grade B — New Mill Export (+{formatIdr(settings.gradeBSellSurchargeIdr)} jual)
                  </option>
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Pelindung Kelembapan</span>
                <select
                  value={coatingOption}
                  onChange={(e) => setCoatingOption(e.target.value as CoatingOption)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
                >
                  <option value="STANDARD_KRAFT">Standard Kraft Liner (Termasuk)</option>
                  <option value="PE_WATER_SPLASH">
                    PE Water-Splash Coating (+{formatIdr(settings.peCoatingSellSurchargeIdr)})
                  </option>
                  <option value="CORNER_PROTECTOR">Corner/Edge Protector (+Rp 10.000)</option>
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Mode Pajak Penawaran (Per-Quotation Toggle)
                </span>
                <select
                  value={taxMode}
                  onChange={(e) => setTaxMode(e.target.value as TaxMode)}
                  className="mt-1 w-full rounded-lg border border-blue-300 bg-blue-50/40 px-3 py-2 text-sm font-bold text-slate-900"
                >
                  <option value="NON_PKP">Non-PKP — Tanpa PPN (Default CV GMA)</option>
                  <option value="PKP_CORETAX_04">
                    PKP Coretax Kode 04 — PMK 131/2024 (DPP 11/12 × 12% = Efektif 11%)
                  </option>
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Termin Pembayaran</span>
                <select
                  value={paymentTerm}
                  onChange={(e) => setPaymentTerm(e.target.value as PaymentTermCode)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
                >
                  {Object.values(PAYMENT_TERMS).map((t) => (
                    <option key={t.code} value={t.code}>
                      {t.labelId}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* 3. Line Items & Custom CAD */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                3. Item Penawaran SKU &amp; Custom CAD
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {skus.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => addSkuLine(s, Math.max(s.moq, 100))}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-700"
                  >
                    <Plus className="h-3 w-3" /> {s.lengthMm}×{s.widthMm}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 space-y-2.5">
              {lines.map((line, idx) => (
                <div
                  key={line.id}
                  className="grid items-end gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12"
                >
                  <div className="sm:col-span-4">
                    <div className="text-xs font-bold text-slate-900">{line.skuCode}</div>
                    <div className="text-[11px] text-slate-500">
                      {line.description} ({line.dimensionsMm})
                    </div>
                  </div>
                  <label className="sm:col-span-2">
                    <span className="text-[10px] font-bold text-slate-500">Qty</span>
                    <input
                      type="number"
                      min={1}
                      value={line.qty}
                      onChange={(e) => {
                        const qty = Math.max(1, Number(e.target.value));
                        const matchedSku = skus.find((s) => s.code === line.skuCode);
                        const next = [...lines];
                        next[idx] = {
                          ...line,
                          qty,
                          unitPriceIdr: matchedSku
                            ? resolveTierPrice(matchedSku, qty) +
                              gradeSellSurcharge +
                              coatingSellSurcharge
                            : line.unitPriceIdr,
                        };
                        setLines(next);
                      }}
                      className="tabular-nums mt-0.5 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs font-bold"
                    />
                  </label>
                  <label className="sm:col-span-2">
                    <span className="text-[10px] font-bold text-slate-500">Harga Jual</span>
                    <input
                      type="number"
                      value={line.unitPriceIdr}
                      onChange={(e) => {
                        const next = [...lines];
                        next[idx] = { ...line, unitPriceIdr: Number(e.target.value) };
                        setLines(next);
                      }}
                      className="tabular-nums mt-0.5 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-blue-800"
                    />
                  </label>
                  <label className="sm:col-span-3">
                    <span className="text-[10px] font-bold text-red-700">HPP Unit (Privat)</span>
                    <input
                      type="number"
                      value={line.unitHppIdr}
                      onChange={(e) => {
                        const next = [...lines];
                        next[idx] = { ...line, unitHppIdr: Number(e.target.value) };
                        setLines(next);
                      }}
                      className="tabular-nums mt-0.5 w-full rounded border border-red-300 bg-red-50/40 px-2 py-1 text-xs font-bold text-red-900"
                    />
                  </label>
                  <div className="flex justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => setLines((prev) => prev.filter((l) => l.id !== line.id))}
                      className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Hapus baris"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Custom CAD Adder */}
            <div className="mt-4 rounded-xl border border-dashed border-blue-300 bg-blue-50/40 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
                <Ruler className="h-3.5 w-3.5" /> Tambah Baris Custom CAD Oversized (P × L × T mm)
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                <input
                  type="number"
                  value={cadL}
                  onChange={(e) => setCadL(Number(e.target.value))}
                  placeholder="P (mm)"
                  className="tabular-nums rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                />
                <input
                  type="number"
                  value={cadW}
                  onChange={(e) => setCadW(Number(e.target.value))}
                  placeholder="L (mm)"
                  className="tabular-nums rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                />
                <input
                  type="number"
                  value={cadH}
                  onChange={(e) => setCadH(Number(e.target.value))}
                  placeholder="T (mm)"
                  className="tabular-nums rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                />
                <input
                  type="number"
                  value={cadQty}
                  onChange={(e) => setCadQty(Number(e.target.value))}
                  placeholder="Qty"
                  className="tabular-nums rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={addCustomCadLine}
                  className="col-span-2 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 sm:col-span-1"
                >
                  + CAD
                </button>
              </div>
            </div>
          </div>

          {/* 4. Attached ROI Snapshot (Page 3) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">
              4. Lampiran Simulasi Export ROI &amp; Karbon Scope 3 (Halaman 3 PDF)
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-4">
              <select
                value={roiMode}
                onChange={(e) => setRoiMode(e.target.value as TransportMode)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
              >
                <option value="AIR_FREIGHT">Air Freight</option>
                <option value="SEA_FCL_40FT">Sea FCL 40ft</option>
              </select>
              <select
                value={roiRoute}
                onChange={(e) => setRoiRoute(e.target.value as ExportRouteCode)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
              >
                {Object.values(EXPORT_ROUTES)
                  .filter((r) => r.code !== "CUSTOM")
                  .map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.labelId}
                    </option>
                  ))}
              </select>
              <select
                value={roiBaseline}
                onChange={(e) => setRoiBaseline(e.target.value as BaselinePalletType)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
              >
                <option value="WOOD_NEW_ISPM15">Kayu Baru ISPM-15</option>
                <option value="WOOD_USED_HT">Kayu Bekas + HT</option>
                <option value="PLASTIC_ONE_WAY">Plastik One-Way</option>
              </select>
              <input
                type="number"
                min={10}
                value={roiMonthlyVol}
                onChange={(e) => setRoiMonthlyVol(Number(e.target.value))}
                placeholder="Vol/bln"
                className="tabular-nums rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-semibold"
              />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-emerald-50 p-3 text-xs">
              <div>
                <div className="text-[10px] font-bold text-emerald-800">Hemat / Pallet</div>
                <div className="tabular-nums font-extrabold text-emerald-900">
                  {formatIdr(roiAttached.savingsPerPalletIdr)}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold text-emerald-800">Hemat / Tahun</div>
                <div className="tabular-nums font-extrabold text-emerald-900">
                  {formatIdr(roiAttached.annualSavingsIdr)}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold text-emerald-800">Reduksi CO₂e / Thn</div>
                <div className="tabular-nums font-extrabold text-emerald-900">
                  {formatNumberId(roiAttached.annualCo2SavedTonnes, 2)} t
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT 5 COLS: COMMERCIAL QUOTATION SUMMARY + PRIVATE CEO COCKPIT */}
        <div className="space-y-5 lg:col-span-5">
          {/* Commercial Totals (Printed on Page 5) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Ringkasan Penawaran Komersial (Halaman 5 PDF)
              </h2>
              <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                {tax.taxMode === "NON_PKP" ? "NON-PKP" : "CORETAX KODE 04"}
              </span>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Harga Jual / Subtotal</span>
                <span className="tabular-nums font-semibold text-slate-900">
                  {formatIdr(tax.subtotalIdr)}
                </span>
              </div>

              {tax.taxMode === "PKP_CORETAX_04" ? (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>DPP Nilai Lain (11/12)</span>
                    <span className="tabular-nums font-semibold text-slate-900">
                      {formatIdr(tax.dppNilaiLainIdr)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>PPN 12% (Kode Faktur 04 — Efektif 11%)</span>
                    <span className="tabular-nums font-semibold text-slate-900">
                      {formatIdr(tax.ppnIdr)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-slate-500">
                  <span>PPN (Non-PKP / Tanpa PPN)</span>
                  <span className="tabular-nums">Rp 0</span>
                </div>
              )}

              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold text-blue-700">
                <span>GRAND TOTAL</span>
                <span className="tabular-nums">{formatIdr(tax.grandTotalIdr)}</span>
              </div>
            </div>

            <p className="mt-3 rounded-lg bg-slate-50 p-2.5 text-[11px] leading-relaxed text-slate-600">
              {tax.disclosureId}
            </p>
          </div>

          {/* PRIVATE CEO COMMERCIAL & CASHFLOW GUARD COCKPIT */}
          <div className="rounded-2xl border-2 border-slate-900 bg-slate-950 p-5 text-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-400">
                <Lock className="h-3.5 w-3.5" /> Private CEO Margin &amp; Cashflow Guard
              </div>
              <span className="rounded bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-300">
                TIDAK DICETAK DI PDF
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
                <div className="text-[11px] text-slate-400">Total HPP Internal</div>
                <div className="tabular-nums mt-0.5 text-base font-bold text-white">
                  {formatIdr(totalHppIdr)}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-800/60 bg-emerald-950/40 p-3">
                <div className="text-[11px] text-emerald-300">Net Margin CEO</div>
                <div className="tabular-nums mt-0.5 text-base font-extrabold text-emerald-400">
                  {formatPercent(cashflow.netMarginPct)} ({formatIdr(cashflow.grossProfitIdr)})
                </div>
              </div>
            </div>

            {/* DP vs Raw Material COGS Coverage */}
            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900 p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300">
                  Cakupan Uang Muka (DP) terhadap HPP Bahan Baku
                </span>
                <span
                  className={`tabular-nums font-extrabold ${
                    cashflow.dpToCogsCoveragePct >= 85
                      ? "text-emerald-400"
                      : cashflow.dpToCogsCoveragePct > 0
                        ? "text-amber-400"
                        : "text-red-400"
                  }`}
                >
                  {formatPercent(cashflow.dpToCogsCoveragePct)}
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all ${
                    cashflow.dpToCogsCoveragePct >= 85
                      ? "bg-emerald-500"
                      : cashflow.dpToCogsCoveragePct > 0
                        ? "bg-amber-500"
                        : "bg-red-500"
                  }`}
                  style={{ width: `${Math.min(100, cashflow.dpToCogsCoveragePct)}%` }}
                />
              </div>
              <div className="tabular-nums mt-2 flex justify-between text-[11px] text-slate-400">
                <span>DP di muka: {formatIdr(cashflow.upfrontDpAmountIdr)}</span>
                <span>Modal keluar: {formatIdr(cashflow.workingCapitalTiedUpIdr)}</span>
              </div>
            </div>

            {/* Legacy 15% Kickback Baseline Comparison */}
            <div className="mt-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5 text-xs">
              <div className="font-bold text-blue-300">
                Keunggulan Anti-Suap vs Model Broker/Kickback 15%
              </div>
              <div className="mt-1.5 flex justify-between text-slate-300">
                <span>Laba jika kena kickback 15%</span>
                <span className="tabular-nums">
                  {formatIdr(cashflow.legacyKickbackNetProfitIdr)} (
                  {formatPercent(cashflow.legacyKickbackNetMarginPct)})
                </span>
              </div>
              <div className="mt-1 flex justify-between font-bold text-emerald-400">
                <span>Tambahan Laba Model Direct Anda</span>
                <span className="tabular-nums">
                  +{formatIdr(cashflow.directModelProfitAdvantageIdr)}
                </span>
              </div>
            </div>

            {/* Existing Open Receivables Input */}
            <div className="mt-3">
              <label className="block text-[11px] text-slate-400">
                Piutang Berjalan Bulan Ini (Rp) — untuk cek batas kumulatif{" "}
                {formatIdr(settings.workingCapitalLimitIdr)}
                <input
                  type="number"
                  min={0}
                  step={500_000}
                  value={existingOpenReceivablesIdr}
                  onChange={(e) => setExistingOpenReceivablesIdr(Number(e.target.value))}
                  className="tabular-nums mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
                />
              </label>
            </div>

            <div
              className={`mt-3 flex items-start gap-2 rounded-xl p-3 text-xs font-medium ${
                cashflow.riskLevel === "SAFE"
                  ? "bg-emerald-950/70 text-emerald-200 ring-1 ring-emerald-700"
                  : cashflow.riskLevel === "CAUTION"
                    ? "bg-amber-950/70 text-amber-200 ring-1 ring-amber-600"
                    : "bg-red-950/90 text-red-100 ring-1 ring-red-500"
              }`}
            >
              {cashflow.riskLevel === "SAFE" ? (
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              )}
              <span>{cashflow.alertMessageId}</span>
            </div>
          </div>
        </div>
      </div>

      {/* SAVED PROPOSALS HISTORY */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Riwayat Proposal Tersimpan ({savedProposals.length})
          </h2>
        </div>
        {savedProposals.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">
            Belum ada proposal tersimpan di sesi ini. Klik &ldquo;Simpan &amp; Download PDF
            10-Hal&rdquo; untuk menerbitkan proposal pertama Anda.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">Nomor</th>
                  <th className="px-3 py-2">Prospek</th>
                  <th className="px-3 py-2">Pajak &amp; Termin</th>
                  <th className="px-3 py-2 text-right">Grand Total</th>
                  <th className="px-3 py-2">Cashflow Guard</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {savedProposals.map((p) => (
                  <tr key={p.id}>
                    <td className="px-3 py-2.5 font-bold text-slate-900">{p.proposalNumber}</td>
                    <td className="px-3 py-2.5">
                      <div className="font-semibold text-slate-900">{p.prospectCompany}</div>
                      <div className="text-[11px] text-slate-500">{p.industry}</div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {p.taxMode} • {p.paymentTerm}
                    </td>
                    <td className="tabular-nums px-3 py-2.5 text-right font-bold text-blue-700">
                      {formatIdr(p.grandTotalIdr)}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          p.cashflowWarningTriggered
                            ? "bg-red-100 text-red-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {p.cashflowWarningTriggered ? "CASHFLOW ALERT" : "SAFE"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 10-PAGE PREVIEW MODAL */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-700" />
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Preview Struktur Proposal A4 (10 Halaman) — {proposalNumber}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Diverifikasi: 0 data HPP/Margin privat, lokasi publik &ldquo;{displayedLocation}
                    &rdquo;.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                [
                  "Hal 1 — Cover Eksekutif",
                  `${settings.legalName} → ${prospectCompany} (${industry}) • Status: ${taxMode}`,
                ],
                [
                  "Hal 2 — Ringkasan Eksekutif",
                  "Keunggulan factory-direct, 2 Grade Material, Low-MOQ Custom Oversized 15–30 pcs.",
                ],
                [
                  "Hal 3 — Export TCO & Karbon Scope 3",
                  `Estimasi hemat ${formatIdr(roiAttached.annualSavingsIdr)}/thn & ${formatNumberId(roiAttached.annualCo2SavedTonnes, 2)} t CO₂e (GLEC v3.2 + DESNZ 2025).`,
                ],
                [
                  "Hal 4 — Spesifikasi & Beban Jujur",
                  "Static 2.000–3.000 kg / Dynamic 800–1.000 kg, floor & container stacking disclaimer.",
                ],
                [
                  "Hal 5 — Penawaran Komersial & Pajak",
                  `${lines.length} item • Grand Total ${formatIdr(tax.grandTotalIdr)} (${taxMode === "NON_PKP" ? "Non-PKP" : `DPP ${formatIdr(tax.dppNilaiLainIdr)} + PPN ${formatIdr(tax.ppnIdr)}`}).`,
                ],
                [
                  "Hal 6 — Program Uji Beban Zero-Risk",
                  "Gratis 1 Unit Sampel Terkualifikasi atau Paket Uji 5 Unit (100% Kredit di PO 1) + Checklist QA.",
                ],
                [
                  "Hal 7 — Bukti Lab BBSPJI & ISO 8611",
                  `${docs.filter((d) => d.status === "UPLOADED").length}/4 dokumen terunggah; sisanya slot [PLACEHOLDER] resmi.`,
                ],
                [
                  "Hal 8 — Regulasi Ekspor 2026",
                  "100% Bebas ISPM-15, fakta akurat EU EUDR (EU) 2026/2102 & kesiapan EU PPWR 12 Agt 2026.",
                ],
                [
                  "Hal 9 — Pakta Integritas Anti-Suap",
                  `Selaras ISO 37001 / SMAP ditandatangani oleh ${settings.ownerName} (${settings.legalName}).`,
                ],
                [
                  "Hal 10 — Legal Vendor Pack & PO Sign-off",
                  "Ringkasan Akta CV, NIB KBLI 17022, NPWP, Lead Time 5–10 hari kerja & blok tanda tangan.",
                ],
              ].map(([title, desc]) => (
                <div
                  key={title}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs"
                >
                  <div className="font-bold text-blue-800">{title}</div>
                  <p className="mt-1 text-slate-600">{desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => downloadProposal10PagePdf(buildPdfPayload())}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
              >
                <Download className="h-4 w-4" /> Download PDF 10 Halaman Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
