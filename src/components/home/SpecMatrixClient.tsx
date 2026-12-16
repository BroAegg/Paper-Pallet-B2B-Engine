"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Droplets, Layers, Ruler, Sparkles } from "lucide-react";
import { useLocale } from "@/components/i18n/LanguageContext";
import {
  estimateCustomCadPricing,
  type CoatingOption,
} from "@/lib/calculators/cashflowGuard";
import type { PaperMaterialGrade } from "@/lib/calculators/carbonEngine";
import type { PublicCompanySettings, PublicPalletSku } from "@/lib/db/defaults";
import { formatIdr } from "@/lib/format/currency";

export function SpecMatrixClient({
  skus,
  settings,
}: {
  skus: PublicPalletSku[];
  settings: PublicCompanySettings;
}) {
  const { locale } = useLocale();
  const [grade, setGrade] = useState<PaperMaterialGrade>("GRADE_A_ECO");
  const [coating, setCoating] = useState<CoatingOption>("STANDARD_KRAFT");

  // Interactive Custom CAD Quick Estimator
  const [cadLengthMm, setCadLengthMm] = useState(1630);
  const [cadWidthMm, setCadWidthMm] = useState(1290);
  const [cadHeightMm, setCadHeightMm] = useState(150);

  const gradeSellSurcharge = grade === "GRADE_B_NEW_MILL" ? settings.gradeBSellSurchargeIdr : 0;
  const coatingSellSurcharge =
    coating === "PE_WATER_SPLASH"
      ? settings.peCoatingSellSurchargeIdr
      : coating === "CORNER_PROTECTOR"
        ? 10_000
        : 0;

  const cadEstimate = useMemo(
    () =>
      estimateCustomCadPricing({
        lengthMm: Math.max(600, Math.min(2400, cadLengthMm || 1200)),
        widthMm: Math.max(600, Math.min(1800, cadWidthMm || 1000)),
        heightMm: Math.max(100, Math.min(180, cadHeightMm || 120)),
        materialGrade: grade,
        coatingOption: coating,
        sellPerM2Idr: settings.customCadSellPerM2Idr,
        gradeBSellSurchargeIdr: settings.gradeBSellSurchargeIdr,
        peCoatingSellSurchargeIdr: settings.peCoatingSellSurchargeIdr,
      }),
    [cadLengthMm, cadWidthMm, cadHeightMm, grade, coating, settings]
  );

  return (
    <section id="spesifikasi" className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200">
            <Layers className="h-3.5 w-3.5" />
            {locale === "id"
              ? "Matriks Spesifikasi & Harga Langsung Pabrik"
              : "Technical Spec Matrix & Factory-Direct Pricing"}
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {locale === "id"
              ? "2 Grade Material & Fleksibilitas Custom Oversized (MOQ Rendah)"
              : "2 Material Grades & Low-MOQ Custom Oversized Flexibility"}
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            {locale === "id"
              ? "Semua ukuran diproduksi made-to-order dengan profil tinggi 12–15 cm, kompatibel 2-way/4-way forklift & hand pallet jack. Pilih grade material dan lapisan kelembapan untuk melihat estimasi harga langsung pabrik (Non-PKP)."
              : "All dimensions are manufactured made-to-order with 12–15 cm deck profiles, compatible with 2-way/4-way forklifts & hand pallet jacks. Toggle material grade and moisture protection to inspect live factory-direct pricing."}
          </p>
        </div>

        {/* Grade & Coating Interactive Controls */}
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {locale === "id" ? "1. Pilih Grade Material" : "1. Select Material Grade"}
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setGrade("GRADE_A_ECO")}
                className={`rounded-lg border p-3 text-left transition-all ${
                  grade === "GRADE_A_ECO"
                    ? "border-blue-700 bg-blue-50/70 ring-1 ring-blue-700"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">Grade A — Eco-Recycled</span>
                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                    DEFAULT
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {locale === "id"
                    ? "100% Upcycled / Reclaimed Corrugated Board. Paling hemat untuk tekstil, garmen, karpet, furnitur, otomotif non-pangan."
                    : "100% Upcycled / Reclaimed Corrugated Board. Best cost efficiency for textiles, garments, carpets, furniture, non-food auto parts."}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setGrade("GRADE_B_NEW_MILL")}
                className={`rounded-lg border p-3 text-left transition-all ${
                  grade === "GRADE_B_NEW_MILL"
                    ? "border-blue-700 bg-blue-50/70 ring-1 ring-blue-700"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">Grade B — New Mill Export</span>
                  <span className="tabular-nums rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-800">
                    +{formatIdr(settings.gradeBSellSurchargeIdr)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {locale === "id"
                    ? "Lembaran kertas/honeycomb baru dari pabrik kertas — khusus audit higienitas ketat Farmasi & F&B."
                    : "Virgin/new mill corrugated & honeycomb sheets — tailored for strict Pharmaceutical & F&B hygiene audits."}
                </p>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {locale === "id" ? "2. Opsi Pelindung Kelembapan & Sudut" : "2. Moisture & Edge Protection"}
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {(
                [
                  {
                    code: "STANDARD_KRAFT",
                    labelId: "Standard Kraft",
                    labelEn: "Standard Kraft",
                    addon: locale === "id" ? "Termasuk" : "Included",
                  },
                  {
                    code: "PE_WATER_SPLASH",
                    labelId: "PE Water-Splash",
                    labelEn: "PE Water-Splash",
                    addon: `+${formatIdr(settings.peCoatingSellSurchargeIdr)}`,
                  },
                  {
                    code: "CORNER_PROTECTOR",
                    labelId: "Corner Protector",
                    labelEn: "Corner Protector",
                    addon: "+Rp 10.000",
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setCoating(opt.code)}
                  className={`rounded-lg border p-3 text-left transition-all ${
                    coating === opt.code
                      ? "border-blue-700 bg-blue-50/70 ring-1 ring-blue-700"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <Droplets className="h-3.5 w-3.5 text-blue-700" />
                    {locale === "id" ? opt.labelId : opt.labelEn}
                  </div>
                  <div className="tabular-nums mt-1 text-xs font-semibold text-emerald-700">
                    {opt.addon}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* SKU Table */}
        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-900 text-xs uppercase tracking-wider text-slate-200">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">
                    {locale === "id" ? "SKU & Dimensi (mm)" : "SKU & Dimensions (mm)"}
                  </th>
                  <th className="px-4 py-3.5 font-semibold">
                    {locale === "id" ? "Beban Statis / Dinamis" : "Static / Dynamic Load"}
                  </th>
                  <th className="px-4 py-3.5 font-semibold">MOQ &amp; Lead Time</th>
                  <th className="px-4 py-3.5 text-right font-semibold">
                    {locale === "id" ? "Harga MOQ" : "MOQ Price"}
                  </th>
                  <th className="px-4 py-3.5 text-right font-semibold">Tier 100 pcs</th>
                  <th className="px-4 py-3.5 text-right font-semibold">Tier 300+ pcs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {skus.map((sku) => {
                  const pMoq = sku.priceMoqIdr + gradeSellSurcharge + coatingSellSurcharge;
                  const p100 = sku.priceTier100Idr + gradeSellSurcharge + coatingSellSurcharge;
                  const p300 = sku.priceTier300Idr + gradeSellSurcharge + coatingSellSurcharge;
                  return (
                    <tr key={sku.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            {locale === "id" ? sku.nameId : sku.nameEn}
                          </span>
                          {sku.category === "CUSTOM_OVERSIZED" && (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                              LOW MOQ CUSTOM
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {sku.code} • ~{sku.unitWeightKg} kg • {sku.forkliftEntry}
                        </div>
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-xs text-slate-700">
                        <div className="font-semibold text-slate-900">
                          Static {sku.staticLoadKg.toLocaleString("id-ID")} kg
                        </div>
                        <div className="text-slate-500">
                          Dynamic {sku.dynamicLoadKg.toLocaleString("id-ID")} kg
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-700">
                        <div className="tabular-nums font-semibold text-slate-900">
                          MOQ {sku.moq} pcs
                        </div>
                        <div className="text-slate-500">{sku.leadTimeWorkdays}</div>
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-right font-semibold text-slate-900">
                        {formatIdr(pMoq)}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-right font-semibold text-blue-700">
                        {formatIdr(p100)}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-right font-bold text-emerald-700">
                        {formatIdr(p300)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Honest Conservative Load Disclaimer + Interactive Custom CAD Estimator */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-5 lg:col-span-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <h3 className="text-sm font-bold text-amber-950">
                  {locale === "id"
                    ? "Catatan Rekayasa Jujur: Floor & Container Stacking Only"
                    : "Honest Engineering Note: Floor & Container Stacking Only"}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-amber-900">
                  {locale === "id"
                    ? "Kapasitas beban konservatif kami (Static 2.000–3.000 kg, Dynamic 800–1.000 kg) dirancang khusus untuk floor stacking dan container stacking. Tidak diperuntukkan bagi selective high-rack beam tanpa alas papan bantu (decking board)."
                    : "Our conservative load ratings (Static 2,000–3,000 kg, Dynamic 800–1,000 kg) are engineered strictly for floor stacking and container stacking. Not intended for unsupported selective high-rack beams without a decking board."}
                </p>
                <ul className="mt-3 space-y-1.5 text-xs text-amber-950">
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-amber-700" />
                    {locale === "id"
                      ? "Tinggi profil aktual: 12 cm (standar) s/d 15 cm (oversized)"
                      : "Actual profile height: 12 cm (standard) to 15 cm (oversized)"}
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-amber-700" />
                    {locale === "id"
                      ? "Sistem Made-to-Order: 5–7 hari kerja (standar) / 7–10 hari kerja (custom)"
                      : "Made-to-Order lead time: 5–7 workdays (standard) / 7–10 workdays (custom)"}
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Ruler className="h-4 w-4 text-blue-700" />
                <h3 className="text-sm font-bold text-slate-900">
                  {locale === "id"
                    ? "Estimator Cepat Custom CAD Oversized (P × L × T)"
                    : "Quick Custom CAD Oversized Estimator (L × W × H)"}
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                <Sparkles className="h-3 w-3" /> MOQ 15–30 pcs
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  {locale === "id" ? "Panjang (mm)" : "Length (mm)"}
                </span>
                <input
                  type="number"
                  min={600}
                  max={2400}
                  step={10}
                  value={cadLengthMm}
                  onChange={(e) => setCadLengthMm(Number(e.target.value))}
                  className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  {locale === "id" ? "Lebar (mm)" : "Width (mm)"}
                </span>
                <input
                  type="number"
                  min={600}
                  max={1800}
                  step={10}
                  value={cadWidthMm}
                  onChange={(e) => setCadWidthMm(Number(e.target.value))}
                  className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  {locale === "id" ? "Tinggi (mm)" : "Height (mm)"}
                </span>
                <input
                  type="number"
                  min={100}
                  max={180}
                  step={10}
                  value={cadHeightMm}
                  onChange={(e) => setCadHeightMm(Number(e.target.value))}
                  className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </label>
            </div>

            <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-lg bg-slate-50 p-4 sm:flex-row sm:items-center">
              <div className="grid grid-cols-2 gap-4 sm:flex sm:gap-6">
                <div>
                  <div className="text-[11px] font-medium text-slate-500">
                    {locale === "id" ? "Estimasi Harga / Unit" : "Est. Unit Price"}
                  </div>
                  <div className="tabular-nums text-lg font-bold text-blue-700">
                    {formatIdr(cadEstimate.estimatedUnitSellIdr)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-medium text-slate-500">
                    {locale === "id" ? "Estimasi Berat" : "Est. Weight"}
                  </div>
                  <div className="tabular-nums text-lg font-bold text-slate-900">
                    ~{cadEstimate.estimatedUnitWeightKg} kg
                  </div>
                </div>
              </div>
              <Link
                href={`/trial-gratis?custom=${cadLengthMm}x${cadWidthMm}x${cadHeightMm}`}
                className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
              >
                {locale === "id" ? "Ajukan Sampel Custom Ini" : "Request Custom Sample"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
