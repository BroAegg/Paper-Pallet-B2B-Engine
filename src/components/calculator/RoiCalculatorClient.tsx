"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Leaf,
  Lock,
  MessageCircle,
  Plane,
  Scale,
  Ship,
  Sparkles,
  Warehouse,
  X,
} from "lucide-react";
import { useLocale } from "@/components/i18n/LanguageContext";
import {
  calculateAirFreightTco,
  calculateSeaFcl40ftTco,
  DEFAULT_PALLET_SPECS,
  EXPORT_ROUTES,
  type BaselinePalletType,
  type ExportRouteCode,
  type TransportMode,
} from "@/lib/calculators/tcoEngine";
import {
  calculateScope3Carbon,
  type PaperMaterialGrade,
} from "@/lib/calculators/carbonEngine";
import { formatIdr, formatNumberId } from "@/lib/format/currency";
import { downloadRoiBriefPdf } from "@/lib/pdf/roiBriefPdf";
import type { PublicCompanySettings } from "@/lib/db/defaults";
import { buildWhatsAppHref } from "@/lib/db/runtime";

const BASELINE_OPTIONS: Array<{
  code: BaselinePalletType;
  labelId: string;
  labelEn: string;
  meta: string;
}> = [
  {
    code: "WOOD_NEW_ISPM15",
    labelId: "Kayu Baru ISPM-15",
    labelEn: "New Wood ISPM-15",
    meta: "22,0 kg • 15 cm • Rp 195.000",
  },
  {
    code: "WOOD_USED_HT",
    labelId: "Kayu Bekas + HT",
    labelEn: "Used Wood + HT",
    meta: "23,0 kg • 15 cm • Rp 135.000 + HT",
  },
  {
    code: "PLASTIC_ONE_WAY",
    labelId: "Plastik One-Way",
    labelEn: "Plastic One-Way",
    meta: "8,5 kg • 12 cm • Rp 165.000",
  },
];

const FOOTPRINTS = [
  { label: "120 × 100 cm (ISO)", lengthCm: 120, widthCm: 100, paperWeightKg: 6.5, basePrice: 125_000 },
  { label: "110 × 110 cm (Export)", lengthCm: 110, widthCm: 110, paperWeightKg: 6.2, basePrice: 115_000 },
  { label: "120 × 80 cm (Euro)", lengthCm: 120, widthCm: 80, paperWeightKg: 5.5, basePrice: 110_000 },
] as const;

export function RoiCalculatorClient({ settings }: { settings: PublicCompanySettings }) {
  const { locale } = useLocale();
  const isId = locale === "id";

  // Calculator State
  const [transportMode, setTransportMode] = useState<TransportMode>("AIR_FREIGHT");
  const [routeCode, setRouteCode] = useState<ExportRouteCode>("EU_ROTTERDAM");
  const [customAirRate, setCustomAirRate] = useState<number>(120_000);
  const [customDistanceKm, setCustomDistanceKm] = useState<number>(10_000);
  const [baselinePallet, setBaselinePallet] = useState<BaselinePalletType>("WOOD_NEW_ISPM15");
  const [footprintIdx, setFootprintIdx] = useState<number>(0);
  const [materialGrade, setMaterialGrade] = useState<PaperMaterialGrade>("GRADE_A_ECO");
  const [paperPalletHeightCm, setPaperPalletHeightCm] = useState<number>(
    DEFAULT_PALLET_SPECS.PAPER.factoryDefaultHeightCm
  );
  const [cargoNetWeightKg, setCargoNetWeightKg] = useState<number>(450);
  const [cargoHeightCm, setCargoHeightCm] = useState<number>(100);
  const [monthlyVolume, setMonthlyVolume] = useState<number>(100);
  const [useContainerFumigation, setUseContainerFumigation] = useState<boolean>(true);
  const [includeDestinationDisposal, setIncludeDestinationDisposal] = useState<boolean>(true);

  // Lead Capture Modal State (UU PDP No. 27/2022)
  const [modalOpen, setModalOpen] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactRole, setContactRole] = useState("Export / Logistics Manager");
  const [corporateEmail, setCorporateEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [uupdpConsent, setUupdpConsent] = useState(false); // STRICTLY UNCHECKED BY DEFAULT
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedInfo, setSubmittedInfo] = useState<{
    leadId: string;
    consentTimestamp: string;
  } | null>(null);

  const selectedFootprint = FOOTPRINTS[footprintIdx] ?? FOOTPRINTS[0];
  const paperUnitPriceIdr =
    selectedFootprint.basePrice +
    (materialGrade === "GRADE_B_NEW_MILL" ? settings.gradeBSellSurchargeIdr : 0);

  const airResult = useMemo(
    () =>
      calculateAirFreightTco({
        lengthCm: selectedFootprint.lengthCm,
        widthCm: selectedFootprint.widthCm,
        cargoHeightCm: Math.max(20, cargoHeightCm || 100),
        cargoNetWeightKg: Math.max(10, cargoNetWeightKg || 140),
        monthlyVolume: Math.max(1, monthlyVolume || 50),
        routeCode,
        customAirRateIdrPerKg: routeCode === "CUSTOM" ? customAirRate : undefined,
        baselinePallet,
        paperPalletHeightCm,
        paperPalletWeightKg: selectedFootprint.paperWeightKg,
        paperUnitPriceIdr,
        includeDestinationDisposal,
      }),
    [
      selectedFootprint,
      cargoHeightCm,
      cargoNetWeightKg,
      monthlyVolume,
      routeCode,
      customAirRate,
      baselinePallet,
      paperPalletHeightCm,
      paperUnitPriceIdr,
      includeDestinationDisposal,
    ]
  );

  const seaResult = useMemo(
    () =>
      calculateSeaFcl40ftTco({
        monthlyVolume: Math.max(1, monthlyVolume || 50),
        baselinePallet,
        paperUnitPriceIdr,
        useContainerFumigation,
        includeDestinationDisposal,
      }),
    [monthlyVolume, baselinePallet, paperUnitPriceIdr, useContainerFumigation, includeDestinationDisposal]
  );

  const carbonResult = useMemo(
    () =>
      calculateScope3Carbon({
        transportMode,
        routeCode,
        customDistanceKm: routeCode === "CUSTOM" ? customDistanceKm : undefined,
        baselinePallet,
        paperMaterialGrade: materialGrade,
        paperPalletWeightKg: selectedFootprint.paperWeightKg,
        roadTruckingDistanceKm: 165, // Bandung -> CGK / Tanjung Priok proxy
        monthlyVolume: Math.max(1, monthlyVolume || 50),
      }),
    [transportMode, routeCode, customDistanceKm, baselinePallet, materialGrade, selectedFootprint, monthlyVolume]
  );

  const isAir = transportMode === "AIR_FREIGHT";
  const savingsPerPallet = isAir
    ? airResult.totalTcoSavingsPerPalletIdr
    : seaResult.totalTcoSavingsPerPalletIdr;
  const monthlySavings = isAir ? airResult.monthlySavingsIdr : seaResult.monthlySavingsIdr;
  const annualSavings = isAir ? airResult.annualSavingsIdr : seaResult.annualSavingsIdr;

  const maxWeightForBar = Math.max(
    airResult.baseline.chargeableWeightKg,
    airResult.paper.chargeableWeightKg,
    1
  );

  const baselineLabel =
    BASELINE_OPTIONS.find((b) => b.code === baselinePallet)?.[isId ? "labelId" : "labelEn"] ??
    baselinePallet;
  const routeSpec = EXPORT_ROUTES[routeCode];
  const routeLabel = isId ? routeSpec.labelId : routeSpec.labelEn;
  const materialGradeLabel =
    materialGrade === "GRADE_A_ECO"
      ? "Grade A — Eco-Recycled Industrial Grade"
      : "Grade B — New Mill Export Grade";

  const applyPreset = (preset: "DENSE_AIR" | "BULKY_GARMENT" | "SEA_FCL") => {
    if (preset === "DENSE_AIR") {
      setTransportMode("AIR_FREIGHT");
      setRouteCode("EU_ROTTERDAM");
      setBaselinePallet("WOOD_NEW_ISPM15");
      setFootprintIdx(0);
      setPaperPalletHeightCm(10);
      setCargoNetWeightKg(450);
      setCargoHeightCm(100);
      setMonthlyVolume(100);
    } else if (preset === "BULKY_GARMENT") {
      setTransportMode("AIR_FREIGHT");
      setRouteCode("EU_ROTTERDAM");
      setBaselinePallet("WOOD_NEW_ISPM15");
      setFootprintIdx(0);
      setPaperPalletHeightCm(10);
      setCargoNetWeightKg(140);
      setCargoHeightCm(100);
      setMonthlyVolume(100);
    } else {
      setTransportMode("SEA_FCL_40FT");
      setRouteCode("USA");
      setBaselinePallet("WOOD_USED_HT");
      setFootprintIdx(0);
      setPaperPalletHeightCm(12);
      setUseContainerFumigation(true);
      setIncludeDestinationDisposal(true);
      setMonthlyVolume(200);
    }
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!uupdpConsent) {
      setFormError(
        isId
          ? "Anda wajib mencentang persetujuan eksplisit UU PDP No. 27/2022 sebelum mengunduh Business Case PDF."
          : "You must check the explicit UU PDP Law No. 27/2022 consent box before downloading the Business Case PDF."
      );
      return;
    }

    setSubmitting(true);
    try {
      const snapshot = {
        transportMode,
        routeCode,
        baselinePallet,
        materialGrade,
        paperPalletHeightCm,
        cargoNetWeightKg,
        cargoHeightCm,
        monthlyVolume,
        savingsPerPallet,
        annualSavings,
        annualCo2SavedTonnes: carbonResult.annualCo2SavedTonnes,
      };

      const res = await fetch("/api/leads/roi-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName,
          contactName,
          contactRole,
          email: corporateEmail,
          whatsapp,
          industry: "Export / Manufacturing",
          transportMode,
          routeCode,
          monthlyVolume,
          annualSavingsIdr: annualSavings,
          annualCo2SavedKg: carbonResult.annualCo2SavedKg,
          roiSnapshotJson: JSON.stringify(snapshot),
          uupdpConsent: true,
          consentTextVersion: "UUPDP-2026-v1",
        }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        id?: string;
        consentTimestamp?: string;
        error?: string;
      };

      if (!res.ok || !json.ok) {
        setFormError(json.error ?? "Gagal memproses formulir.");
        setSubmitting(false);
        return;
      }

      // Immediately generate & download crisp 2-page PDF
      downloadRoiBriefPdf({
        locale,
        companyName,
        contactName,
        contactRole,
        corporateEmail,
        displayedLocation: settings.displayedLocation,
        legalName: settings.legalName,
        ownerName: settings.ownerName,
        transportMode,
        routeLabel,
        baselineLabel,
        materialGradeLabel,
        monthlyVolume,
        paperPalletHeightCm,
        cargoNetWeightKg,
        cargoHeightCm,
        airResult,
        seaResult,
        carbonResult,
      });

      setSubmittedInfo({
        leadId: json.id ?? "saved",
        consentTimestamp: json.consentTimestamp ?? new Date().toISOString(),
      });
    } catch {
      setFormError(
        isId
          ? "Gagal menghubungi server. Periksa koneksi Anda dan coba lagi."
          : "Network error while saving ROI lead. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = isId
    ? `Halo CV Gunung Makmur Abadi, saya ${contactName || "Tim Export"} dari ${companyName || "[Perusahaan]"}. Dari Kalkulator ROI (${isAir ? "Air Freight" : "Sea FCL 40ft"} rute ${routeLabel}, ${monthlyVolume} pallet/bln), estimasi penghematan kami ${formatIdr(annualSavings)}/tahun. Kami ingin diskusi sampel Uji Beban Zero-Risk.`
    : `Hello CV Gunung Makmur Abadi, I am ${contactName || "Export Team"} from ${companyName || "[Company]"}. Our ROI Calculator simulation (${isAir ? "Air Freight" : "Sea FCL 40ft"}, ${routeLabel}, ${monthlyVolume} pallets/mo) shows ${formatIdr(annualSavings)}/yr savings. We would like to discuss a Zero-Risk Load Trial.`;

  return (
    <div className="bg-slate-50 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Page Header + Presets */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200">
              <Scale className="h-3.5 w-3.5" />
              {isId
                ? "Kalkulator Export TCO, IATA Volumetric & Scope 3 Carbon"
                : "Export TCO, IATA Volumetric & Scope 3 Carbon Calculator"}
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {isId
                ? "Hitung Penghematan Ekspor & Reduksi Emisi Anda Secara Real-Time"
                : "Calculate Your Export Savings & Carbon Reduction in Real Time"}
            </h1>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              {isId
                ? "Dibangun langsung dari formula IATA Volumetric (/6000), perbandingan Sea FCL 40ft ISPM-15, dan metodologi GLEC Framework v3.2 + UK DESNZ 2025."
                : "Powered strictly by IATA Volumetric (/6000) math, Sea FCL 40ft ISPM-15 TCO comparison, and GLEC Framework v3.2 + UK DESNZ 2025 factors."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => applyPreset("DENSE_AIR")}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:border-blue-600 hover:text-blue-700"
            >
              {isId ? "Preset: Kargo Padat 450 kg" : "Preset: Dense 450 kg Air"}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("BULKY_GARMENT")}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:border-blue-600 hover:text-blue-700"
            >
              {isId ? "Preset: Garmen Bulky 140 kg" : "Preset: Bulky 140 kg Garment"}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("SEA_FCL")}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:border-blue-600 hover:text-blue-700"
            >
              {isId ? "Preset: Sea FCL 40ft" : "Preset: Sea FCL 40ft"}
            </button>
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* LEFT: INPUT CONTROLS */}
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-5">
            {/* Transport Mode Switch */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {isId ? "1. Moda Transportasi Ekspor" : "1. Export Transport Mode"}
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTransportMode("AIR_FREIGHT")}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-all ${
                    isAir
                      ? "border-blue-700 bg-blue-700 text-white shadow-xs"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Plane className="h-4 w-4" /> Air Freight
                </button>
                <button
                  type="button"
                  onClick={() => setTransportMode("SEA_FCL_40FT")}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-all ${
                    !isAir
                      ? "border-blue-700 bg-blue-700 text-white shadow-xs"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Ship className="h-4 w-4" /> Sea FCL 40ft
                </button>
              </div>
            </div>

            {/* Route Selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                {isId ? "2. Rute Ekspor (Tarif Referensi 2026)" : "2. Export Corridor (2026 Ref Rates)"}
              </label>
              <select
                value={routeCode}
                onChange={(e) => setRouteCode(e.target.value as ExportRouteCode)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-blue-700 focus:outline-none"
              >
                {Object.values(EXPORT_ROUTES).map((r) => (
                  <option key={r.code} value={r.code}>
                    {isId ? r.labelId : r.labelEn}{" "}
                    {r.code !== "CUSTOM" ? `(${formatIdr(r.airRateIdrPerKg)}/kg)` : ""}
                  </option>
                ))}
              </select>

              {routeCode === "CUSTOM" && (
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">
                      {isId ? "Tarif Air (Rp/kg)" : "Air Rate (Rp/kg)"}
                    </span>
                    <input
                      type="number"
                      min={10_000}
                      step={1000}
                      value={customAirRate}
                      onChange={(e) => setCustomAirRate(Number(e.target.value))}
                      className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">
                      {isId ? "Jarak (km)" : "Distance (km)"}
                    </span>
                    <input
                      type="number"
                      min={500}
                      step={100}
                      value={customDistanceKm}
                      onChange={(e) => setCustomDistanceKm(Number(e.target.value))}
                      className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Baseline Pallet */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {isId ? "3. Pallet Saat Ini (Baseline)" : "3. Current Pallet (Baseline)"}
              </span>
              <div className="mt-2 space-y-2">
                {BASELINE_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setBaselinePallet(opt.code)}
                    className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-all ${
                      baselinePallet === opt.code
                        ? "border-blue-700 bg-blue-50/70 ring-1 ring-blue-700"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <span className="text-sm font-semibold text-slate-900">
                      {isId ? opt.labelId : opt.labelEn}
                    </span>
                    <span className="tabular-nums text-xs text-slate-500">{opt.meta}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Footprint & Grade */}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {isId ? "4. Ukuran Pallet" : "4. Pallet Footprint"}
                </span>
                <select
                  value={footprintIdx}
                  onChange={(e) => setFootprintIdx(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
                >
                  {FOOTPRINTS.map((f, idx) => (
                    <option key={f.label} value={idx}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {isId ? "5. Grade Paper Pallet" : "5. Paper Material Grade"}
                </span>
                <select
                  value={materialGrade}
                  onChange={(e) => setMaterialGrade(e.target.value as PaperMaterialGrade)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
                >
                  <option value="GRADE_A_ECO">Grade A — Eco-Recycled</option>
                  <option value="GRADE_B_NEW_MILL">Grade B — New Mill Export</option>
                </select>
              </label>
            </div>

            {/* Paper Pallet Deck Height (Editable 10-15 cm, default 12 cm per CEO spec) */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700">
                  {isId ? "Tinggi Profil Paper Pallet (cm)" : "Paper Pallet Deck Height (cm)"}
                </span>
                <span className="tabular-nums font-bold text-blue-700">
                  {paperPalletHeightCm} cm
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={15}
                step={1}
                value={paperPalletHeightCm}
                onChange={(e) => setPaperPalletHeightCm(Number(e.target.value))}
                className="mt-2 w-full accent-blue-700"
              />
              <div className="mt-1.5 flex justify-between gap-1 text-[11px]">
                {[10, 12, 15].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setPaperPalletHeightCm(h)}
                    className={`rounded px-2 py-0.5 font-semibold ${
                      paperPalletHeightCm === h
                        ? "bg-blue-700 text-white"
                        : "bg-white text-slate-600 ring-1 ring-slate-200"
                    }`}
                  >
                    {h} cm {h === 10 ? "(IATA Ref)" : h === 12 ? "(Standar GMA)" : "(Oversized)"}
                  </button>
                ))}
              </div>
            </div>

            {/* Cargo Weight, Stack Height, Monthly Volume */}
            <div className="grid grid-cols-3 gap-3">
              <label className="block">
                <span className="text-[11px] font-bold text-slate-600">
                  {isId ? "Berat Kargo (kg)" : "Cargo Net (kg)"}
                </span>
                <input
                  type="number"
                  min={10}
                  max={2000}
                  value={cargoNetWeightKg}
                  onChange={(e) => setCargoNetWeightKg(Number(e.target.value))}
                  className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm font-semibold text-slate-900"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold text-slate-600">
                  {isId ? "Tinggi Muatan (cm)" : "Stack Height (cm)"}
                </span>
                <input
                  type="number"
                  min={20}
                  max={220}
                  value={cargoHeightCm}
                  onChange={(e) => setCargoHeightCm(Number(e.target.value))}
                  className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm font-semibold text-slate-900"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold text-slate-600">
                  {isId ? "Volume / Bln" : "Pallets / Mo"}
                </span>
                <input
                  type="number"
                  min={10}
                  max={10000}
                  step={10}
                  value={monthlyVolume}
                  onChange={(e) => setMonthlyVolume(Number(e.target.value))}
                  className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm font-semibold text-slate-900"
                />
              </label>
            </div>

            {/* Sea / Disposal Options */}
            <div className="space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-700">
              {!isAir && (
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={useContainerFumigation}
                    onChange={(e) => setUseContainerFumigation(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-blue-700"
                  />
                  <span>
                    {isId
                      ? "Hitung biaya fumigasi kontainer 40ft (Rp 4.250.000 / 20 pallet)"
                      : "Include 40ft container fumigation fee (Rp 4,250,000 / 20 pallets)"}
                  </span>
                </label>
              )}
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={includeDestinationDisposal}
                  onChange={(e) => setIncludeDestinationDisposal(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-blue-700"
                />
                <span>
                  {isId
                    ? "Sertakan biaya buang pallet di negara tujuan (Rp 35.000 kayu / Rp 25.000 plastik vs Rp 0 kertas)"
                    : "Include destination disposal cost (Rp 35k wood / Rp 25k plastic vs Rp 0 recycled paper)"}
                </span>
              </label>
            </div>
          </div>

          {/* RIGHT: REAL-TIME RESULTS, CHARTS & LEAD GATE */}
          <div className="space-y-5 lg:col-span-7">
            {/* Primary Savings Banner */}
            <div className="rounded-2xl bg-slate-950 p-6 text-white shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  {isId ? "Estimasi Total Cost-Down Ekspor" : "Estimated Export Cost-Down"}
                </span>
                <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200">
                  {isAir ? "Air Freight IATA / 6000" : "Sea Freight FCL 40ft"} • {monthlyVolume}{" "}
                  pallets/{isId ? "bln" : "mo"}
                </span>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 p-4 sm:col-span-2">
                  <div className="text-xs text-emerald-200">
                    {isId ? "Estimasi Penghematan Tahunan" : "Estimated Annual Savings"}
                  </div>
                  <div className="tabular-nums mt-1 text-3xl font-extrabold text-emerald-400 sm:text-4xl">
                    {formatIdr(annualSavings)}
                  </div>
                  <div className="tabular-nums mt-1 text-xs text-slate-300">
                    {formatIdr(monthlySavings)} / {isId ? "bulan" : "month"} •{" "}
                    <span className="font-semibold text-white">{formatIdr(savingsPerPallet)}</span>{" "}
                    / pallet
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                  <div className="flex items-center gap-1.5 text-xs text-slate-300">
                    <Leaf className="h-3.5 w-3.5 text-emerald-400" />
                    {isId ? "Reduksi Scope 3 / Thn" : "Annual Scope 3 Saved"}
                  </div>
                  <div className="tabular-nums mt-1 text-2xl font-extrabold text-white">
                    {formatNumberId(carbonResult.annualCo2SavedTonnes, 2)} t
                  </div>
                  <div className="tabular-nums mt-1 text-[11px] text-emerald-300">
                    CO₂e ({formatNumberId(carbonResult.totalCo2SavedKgPerPallet, 1)} kg/pallet)
                  </div>
                </div>
              </div>

              {/* Primary Download PDF Gate CTA */}
              <div className="mt-5 flex flex-col gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xs text-slate-300">
                  {isId
                    ? "Butuh dokumen resmi untuk rapat Direksi, Purchasing & Export Manager?"
                    : "Need an executive PDF brief for Purchasing, Export & ESG alignment?"}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFormError(null);
                    setModalOpen(true);
                  }}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-blue-500"
                >
                  <Download className="h-4 w-4" />
                  {isId
                    ? "Download Custom Cost-Down Business Case PDF"
                    : "Download Custom Cost-Down Business Case PDF"}
                </button>
              </div>
            </div>

            {/* Visual Comparison: Actual vs Volumetric Chargeable Weight (Air) OR Sea FCL Breakdown */}
            {isAir ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-slate-900">
                    {isId
                      ? "Bukti Berat Tertagih: Actual vs Volumetric (IATA / 6000)"
                      : "Chargeable Weight Proof: Actual vs Volumetric (IATA / 6000)"}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      airResult.paper.billedBasis === "VOLUMETRIC"
                        ? "bg-amber-100 text-amber-900"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {isId ? "DASAR TAGIHAN MASKAPAI:" : "AIRLINE BILLED BASIS:"}{" "}
                    {airResult.paper.billedBasis}
                  </span>
                </div>

                {/* Lightweight SVG Bar Chart */}
                <div className="mt-5 space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>{baselineLabel}</span>
                      <span className="tabular-nums text-slate-900">
                        {airResult.baseline.chargeableWeightKg} kg ({airResult.baseline.billedBasis})
                      </span>
                    </div>
                    <div className="mt-1.5 h-5 w-full overflow-hidden rounded-full bg-slate-100">
                      <svg className="h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 10">
                        <rect
                          x="0"
                          y="0"
                          width={Math.min(
                            100,
                            (airResult.baseline.chargeableWeightKg / maxWeightForBar) * 100
                          )}
                          height="10"
                          fill="#64748B"
                          rx="2"
                        />
                      </svg>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span className="text-blue-700">
                        CV GMA Paper Pallet ({paperPalletHeightCm} cm, {selectedFootprint.paperWeightKg} kg)
                      </span>
                      <span className="tabular-nums font-bold text-emerald-700">
                        {airResult.paper.chargeableWeightKg} kg ({airResult.paper.billedBasis}) •{" "}
                        Hemat {airResult.chargeableWeightSavedKg} kg
                      </span>
                    </div>
                    <div className="mt-1.5 h-5 w-full overflow-hidden rounded-full bg-slate-100">
                      <svg className="h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 10">
                        <rect
                          x="0"
                          y="0"
                          width={Math.min(
                            100,
                            (airResult.paper.chargeableWeightKg / maxWeightForBar) * 100
                          )}
                          height="10"
                          fill="#059669"
                          rx="2"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Detailed Matrix */}
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="text-[11px] font-medium text-slate-500">
                      {isId ? "Hemat Berat Aktual" : "Actual Weight Saved"}
                    </div>
                    <div className="tabular-nums mt-1 text-lg font-bold text-slate-900">
                      {airResult.actualWeightSavedKg} kg
                    </div>
                    <div className="tabular-nums text-[11px] text-slate-500">
                      {airResult.baseline.actualWeightKg} → {airResult.paper.actualWeightKg} kg
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="text-[11px] font-medium text-slate-500">
                      {isId ? "Hemat Berat Volumetrik" : "Volumetric Weight Saved"}
                    </div>
                    <div className="tabular-nums mt-1 text-lg font-bold text-slate-900">
                      {airResult.volumetricWeightSavedKg} kg
                    </div>
                    <div className="tabular-nums text-[11px] text-slate-500">
                      {airResult.baseline.volumetricWeightKg} → {airResult.paper.volumetricWeightKg} kg
                    </div>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
                    <div className="text-[11px] font-medium text-emerald-800">
                      {isId ? "Hemat Murni Air Freight" : "Pure Air Freight Saved"}
                    </div>
                    <div className="tabular-nums mt-1 text-lg font-bold text-emerald-700">
                      {formatIdr(airResult.pureFreightSavingsPerPalletIdr)}
                    </div>
                    <div className="tabular-nums text-[11px] text-emerald-700">
                      / pallet @ {formatIdr(airResult.routeRateIdrPerKg)}/kg
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                <h2 className="text-base font-bold text-slate-900">
                  {isId
                    ? "Rincian Perbandingan Sea Freight FCL 40ft"
                    : "Sea Freight FCL 40ft TCO Breakdown"}
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="text-[11px] font-medium text-slate-500">
                      {isId ? "Hemat ISPM-15 / Fumigasi" : "ISPM-15 / Fumigation Saved"}
                    </div>
                    <div className="tabular-nums mt-1 text-lg font-bold text-emerald-700">
                      {formatIdr(seaResult.ispm15OrFumigationSavedPerPalletIdr)}
                    </div>
                    <div className="text-[11px] text-slate-500">/ pallet</div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="text-[11px] font-medium text-slate-500">
                      {isId ? "Hemat Disposal Tujuan" : "Destination Disposal Saved"}
                    </div>
                    <div className="tabular-nums mt-1 text-lg font-bold text-emerald-700">
                      {formatIdr(seaResult.disposalSavedPerPalletIdr)}
                    </div>
                    <div className="text-[11px] text-slate-500">/ pallet</div>
                  </div>
                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5">
                    <div className="text-[11px] font-medium text-blue-800">
                      {isId ? "Total Biaya Paper vs Baseline" : "Paper vs Baseline Total"}
                    </div>
                    <div className="tabular-nums mt-1 text-sm font-bold text-blue-900">
                      {formatIdr(seaResult.paperTotalPerPalletIdr)} vs{" "}
                      {formatIdr(seaResult.baselineTotalPerPalletIdr)}
                    </div>
                    <div className="text-[11px] text-blue-700">/ pallet</div>
                  </div>
                </div>
              </div>
            )}

            {/* Storage Density & Scope 3 Carbon Scorecard */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Warehouse className="h-4 w-4 text-blue-700" />
                  {isId ? "Efisiensi Ruang Gudang Pallet Kosong" : "Empty-Pallet Storage Space Gain"}
                </div>
                <div className="tabular-nums mt-3 text-2xl font-extrabold text-blue-700">
                  {airResult.emptyStorageDensityMultiplier}×{" "}
                  <span className="text-sm font-semibold text-slate-600">
                    ({seaResult.emptyStorageSpaceReductionPct}%{" "}
                    {isId ? "lebih hemat ruang" : "less floor space"})
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {isId
                    ? `Hingga 1.500 unit paper pallet kosong per kontainer 40ft dibandingkan ~${seaResult.emptyUnitsPer40ftBaseline} unit ${baselineLabel} — menurunkan frekuensi truk inbound & area simpan gudang.`
                    : `Up to 1,500 empty paper pallets per 40ft container vs ~${seaResult.emptyUnitsPer40ftBaseline} ${baselineLabel} pallets — cutting inbound truck trips and warehouse floor footprint.`}
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 shadow-xs">
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-950">
                  <Leaf className="h-4 w-4 text-emerald-700" />
                  {isId ? "Scorecard Karbon Scope 3" : "Scope 3 Carbon Scorecard"}
                </div>
                <div className="tabular-nums mt-3 text-2xl font-extrabold text-emerald-800">
                  {formatNumberId(carbonResult.annualCo2SavedTonnes, 2)} Tonnes CO₂e /{" "}
                  {isId ? "thn" : "yr"}
                </div>
                <div className="tabular-nums mt-1.5 space-y-0.5 text-xs text-emerald-900">
                  <div>
                    • Air Freight (GLEC v3.2):{" "}
                    <strong>{formatNumberId(carbonResult.airFreightCo2SavedKgPerPallet, 1)} kg/pallet</strong>
                  </div>
                  <div>
                    • Material Cradle-to-Gate (DESNZ 2025):{" "}
                    <strong>{formatNumberId(carbonResult.materialCradleToGateCo2DeltaKgPerPallet, 1)} kg/pallet</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Mandatory Anti-Greenwashing Disclosure */}
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
              <div className="font-bold">
                {isId
                  ? "Transparansi Metodologi & Anti-Greenwashing:"
                  : "Methodology Transparency & Anti-Greenwashing Note:"}
              </div>
              <p className="mt-1">
                {isId ? carbonResult.methodologyNoteId : carbonResult.methodologyNoteEn}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* UU PDP LEAD CAPTURE MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="roi-modal-title"
        >
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1 text-xs font-bold text-blue-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  {isId ? "PDF Business Case 2 Halaman Siap Unduh" : "Instant 2-Page Business Case PDF"}
                </div>
                <h3 id="roi-modal-title" className="mt-1 text-lg font-bold text-slate-900">
                  {isId
                    ? "Download Custom Cost-Down Business Case PDF"
                    : "Download Custom Cost-Down Business Case PDF"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submittedInfo ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
                  <div className="flex items-center gap-2 font-bold text-emerald-800">
                    <CheckCircle2 className="h-5 w-5" />
                    {isId
                      ? "PDF 2 Halaman Berhasil Diunduh & Tersimpan!"
                      : "2-Page PDF Downloaded & Saved!"}
                  </div>
                  <p className="mt-1.5 text-xs text-emerald-900">
                    {isId
                      ? `Persetujuan UU PDP tercatat pada ${submittedInfo.consentTimestamp} (Versi UUPDP-2026-v1).`
                      : `UU PDP consent recorded at ${submittedInfo.consentTimestamp} (Version UUPDP-2026-v1).`}
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <a
                    href={buildWhatsAppHref(settings.whatsappNumber, whatsappText)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {isId ? "Kirim Ringkasan via WhatsApp" : "Send Summary via WhatsApp"}
                  </a>
                  <Link
                    href="/trial-gratis"
                    className="inline-flex flex-1 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    {isId ? "Ajukan Uji Beban Zero-Risk" : "Book Zero-Risk Trial"}
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} className="mt-4 space-y-3.5">
                {formError && (
                  <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">
                      {isId ? "Nama Perusahaan *" : "Company Name *"}
                    </span>
                    <input
                      required
                      type="text"
                      placeholder="PT Contoh Ekspor Bandung"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">
                      {isId ? "Nama Lengkap *" : "Full Name *"}
                    </span>
                    <input
                      required
                      type="text"
                      placeholder="Bpk./Ibu ..."
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">
                      {isId ? "Email Korporat *" : "Corporate Email *"}
                    </span>
                    <input
                      required
                      type="email"
                      placeholder="nama@perusahaan.co.id"
                      value={corporateEmail}
                      onChange={(e) => setCorporateEmail(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">
                      {isId ? "Jabatan / Divisi *" : "Role / Department *"}
                    </span>
                    <select
                      value={contactRole}
                      onChange={(e) => setContactRole(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    >
                      <option value="Export / Logistics Manager">Export / Logistics Manager</option>
                      <option value="Purchasing / Procurement">Purchasing / Procurement</option>
                      <option value="QA / QC / Packaging Engineer">QA / QC / Packaging Engineer</option>
                      <option value="Warehouse / PPIC Head">Warehouse / PPIC Head</option>
                      <option value="ESG Lead / Plant Director">ESG Lead / Plant Director</option>
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs font-semibold text-slate-700">
                    {isId ? "Nomor WhatsApp (Opsional)" : "WhatsApp Number (Optional)"}
                  </span>
                  <input
                    type="tel"
                    placeholder="+62 812-xxxx-xxxx"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </label>

                {/* Mandatory UU PDP No. 27/2022 Explicit Unchecked Opt-In */}
                <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                  <input
                    type="checkbox"
                    checked={uupdpConsent}
                    onChange={(e) => setUupdpConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-blue-700"
                  />
                  <span>
                    <strong className="text-slate-900">
                      {isId ? "Persetujuan Privasi Data (UU PDP No. 27/2022): " : "Data Privacy Consent (UU PDP Law No. 27/2022): "}
                    </strong>
                    {isId
                      ? "Saya menyetujui CV Gunung Makmur Abadi memproses data kontak & simulasi ROI ini semata-mata untuk penerbitan Business Case PDF dan tindak lanjut penawaran B2B. Data disimpan maksimal 24 bulan dan Anda berhak meminta penarikan persetujuan atau penghapusan data kapan saja."
                      : "I consent to CV Gunung Makmur Abadi processing my contact details & ROI simulation solely to issue this Business Case PDF and follow up on B2B inquiries. Data is retained up to 24 months and you may withdraw consent or request deletion anytime."}
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-800 disabled:opacity-60"
                >
                  <Lock className="h-4 w-4" />
                  {submitting
                    ? isId
                      ? "Membuat PDF & Menyimpan..."
                      : "Generating PDF & Saving..."
                    : isId
                      ? "Unduh Business Case PDF (2 Halaman)"
                      : "Download 2-Page Business Case PDF"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
