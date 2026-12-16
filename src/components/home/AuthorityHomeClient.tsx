"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Globe2,
  Leaf,
  MapPin,
  PackageCheck,
  Plane,
  ShieldCheck,
} from "lucide-react";
import { useLocale } from "@/components/i18n/LanguageContext";
import { SpecMatrixClient } from "./SpecMatrixClient";
import type {
  DocumentProofSlot,
  PublicCompanySettings,
  PublicPalletSku,
  TrialOfferConfig,
} from "@/lib/db/defaults";
import { DEFAULT_DOCUMENT_SLOTS, DEFAULT_TRIAL_OFFER_CONFIG } from "@/lib/db/defaults";
import { formatIdr } from "@/lib/format/currency";

const CORRIDOR_CARDS = [
  {
    slug: "bandung-cimahi",
    zone: "ZONE 1",
    titleId: "Bandung Raya & Cimahi",
    titleEn: "Greater Bandung & Cimahi",
    focusId: "Tekstil, Garmen, Farmasi & Medis • Pengiriman Langsung Tercepat",
    focusEn: "Textile, Garment, Pharma & Medical • Fastest Direct Dispatch",
  },
  {
    slug: "padalarang-rancaekek",
    zone: "ZONE 1",
    titleId: "Padalarang & Rancaekek",
    titleEn: "Padalarang & Rancaekek",
    focusId: "Karpet, Furnitur Oversized, Pabrik Karton Box (B2B2B) & Manufaktur",
    focusEn: "Carpets, Oversized Furniture, Corrugated Box Plants (B2B2B) & Manufacturing",
  },
  {
    slug: "purwakarta-subang-patimban",
    zone: "ZONE 2",
    titleId: "Purwakarta BIC, Indotaisei & Subang Patimban",
    titleEn: "Purwakarta BIC, Indotaisei & Subang Patimban",
    focusId: "Koridor Ekspor Pelabuhan Patimban, Garmen Ekspor & Komponen Presisi",
    focusEn: "Patimban Port Export Corridor, Apparel Exporters & Precision Parts",
  },
  {
    slug: "karawang-cikarang-bekasi",
    zone: "ZONE 3",
    titleId: "Karawang KIIC, Suryacipta & Cikarang–Bekasi",
    titleEn: "Karawang KIIC, Suryacipta & Cikarang–Bekasi",
    focusId: "KIIC, Suryacipta, Jababeka, EJIP, MM2100, GIIC • Otomotif, Elektronik & F&B",
    focusEn: "KIIC, Suryacipta, Jababeka, EJIP, MM2100, GIIC • Auto, Electronics & F&B",
  },
];

export function AuthorityHomeClient({
  settings,
  skus,
}: {
  settings: PublicCompanySettings;
  skus: PublicPalletSku[];
}) {
  const { locale } = useLocale();

  const docs: DocumentProofSlot[] = (() => {
    try {
      return JSON.parse(settings.documentsJson) as DocumentProofSlot[];
    } catch {
      return DEFAULT_DOCUMENT_SLOTS;
    }
  })();

  const trialOffer: TrialOfferConfig = (() => {
    try {
      return JSON.parse(settings.trialOfferConfigJson) as TrialOfferConfig;
    } catch {
      return DEFAULT_TRIAL_OFFER_CONFIG;
    }
  })();

  return (
    <div>
      {/* HERO: Export Freight Cost-Down & 100% ISPM-15 Exemption */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-blue-500/40 bg-blue-950/60 px-3.5 py-1.5 text-xs font-semibold text-blue-200">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                {locale === "id"
                  ? "Produsen Langsung Bandung • 100% Bebas ISPM-15 • Zero-Bribery Governance"
                  : "Direct Bandung Manufacturer • 100% ISPM-15 Exempt • Zero-Bribery Governance"}
              </div>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
                {locale === "id" ? (
                  <>
                    Pangkas Biaya <span className="text-emerald-400">Air Freight Ekspor</span>{" "}
                    Hingga Rp 2,25 Juta/Pallet Tanpa Fumigasi ISPM-15.
                  </>
                ) : (
                  <>
                    Cut <span className="text-emerald-400">Export Air Freight Costs</span> Up to
                    Rp 2.25M/Pallet with 100% ISPM-15 Exemption.
                  </>
                )}
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {locale === "id"
                  ? "CV Gunung Makmur Abadi memproduksi Honeycomb & Corrugated Paper Pallet langsung dari pabrik di Bandung Raya—bobot hanya 5,5–6,5 kg (vs kayu 22 kg), harga Grade A mulai Rp 103.000/unit, serta sanggup Custom Oversized MOQ rendah 15–30 pcs."
                  : "CV Gunung Makmur Abadi manufactures Honeycomb & Corrugated Paper Pallets factory-direct in Greater Bandung—weighing just 5.5–6.5 kg (vs 22 kg wood), Grade A pricing from Rp 103,000/unit, and low-MOQ Custom Oversized orders from 15–30 pcs."}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/kalkulator-roi"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-900/40 transition-colors hover:bg-blue-500"
                >
                  <Calculator className="h-4 w-4" />
                  {locale === "id"
                    ? "Hitung ROI Ekspor & Karbon Scope 3"
                    : "Calculate Export ROI & Scope 3 Carbon"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/trial-gratis"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                >
                  <PackageCheck className="h-4 w-4 text-emerald-400" />
                  {locale === "id"
                    ? "Ajukan Uji Beban Zero-Risk"
                    : "Request Zero-Risk Load Trial"}
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-blue-400" />
                  {settings.displayedLocation}
                </span>
              </div>
            </div>

            {/* Verified Engineering Proof KPI Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {locale === "id"
                      ? "Simulasi Referensi Air Freight CGK → Eropa"
                      : "Reference Air Freight Simulation CGK → Europe"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                    <Plane className="h-3 w-3" /> IATA / 6000
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                    <div className="text-xs text-slate-400">
                      {locale === "id"
                        ? "Penghematan Berat Aktual (6,5 kg vs Kayu 22,0 kg)"
                        : "Actual Deadweight Saved (6.5 kg vs 22.0 kg Wood)"}
                    </div>
                    <div className="tabular-nums mt-1 flex items-baseline justify-between">
                      <span className="text-2xl font-extrabold text-emerald-400">
                        Rp 2.254.785
                      </span>
                      <span className="text-xs font-semibold text-slate-300">
                        -15,5 kg / pallet
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">
                      {locale === "id"
                        ? "Tarif referensi CGK–Rotterdam Rp 145.470/kg (450 kg kargo padat)."
                        : "Reference CGK–Rotterdam rate Rp 145,470/kg (450 kg dense cargo)."}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                      <div className="text-[11px] text-slate-400">
                        {locale === "id" ? "Kapasitas Gudang Kosong" : "Empty Storage Density"}
                      </div>
                      <div className="tabular-nums mt-1 text-xl font-bold text-white">3× Lipat</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        1.500 vs 500 pcs / 40ft
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                      <div className="text-[11px] text-slate-400">
                        {locale === "id" ? "Reduksi Scope 3 Air" : "Air Scope 3 Reduction"}
                      </div>
                      <div className="tabular-nums mt-1 text-xl font-bold text-emerald-400">
                        ~107 kg CO₂e
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        per pallet (GLEC v3.2)
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-blue-900/60 bg-blue-950/40 p-3.5 text-xs text-blue-100">
                    <span className="font-bold text-white">
                      {locale === "id" ? "Keunggulan Made-to-Order:" : "Made-to-Order Edge:"}
                    </span>{" "}
                    {locale === "id"
                      ? "Sanggup ukuran Custom Oversized (970×1630 / 1290×1630 mm) mulai MOQ 15–30 pcs tanpa biaya cetakan mahal."
                      : "Custom Oversized formats (970×1630 / 1290×1630 mm) from MOQ 15–30 pcs without heavy tooling fees."}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE TECHNICAL SPEC MATRIX */}
      <SpecMatrixClient skus={skus} settings={settings} />

      {/* REGULATORY ACCURACY: ISPM-15, EU EUDR (2026/2102) & EU PPWR (12 AUG 2026) */}
      <section id="regulasi" className="border-t border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <Globe2 className="h-3.5 w-3.5" />
              {locale === "id"
                ? "Kepatuhan Ekspor 2026 Tanpa Klaim Berlebihan"
                : "Accurate 2026 Export Compliance (Zero Fearmongering)"}
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {locale === "id"
                ? "Fakta Akurat ISPM-15, EU EUDR & EU PPWR 2026 untuk Eksportir Indonesia"
                : "Accurate Facts on ISPM-15, EU EUDR & EU PPWR 2026 for Indonesian Exporters"}
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                100% ISPM-15 Exempt
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {locale === "id"
                  ? "Berbahan serat kertas olahan (processed paper material), sehingga 100% dikecualikan dari kewajiban Heat Treatment (HT) & fumigasi kayu ISPM-15. Nol risiko penahanan karantina di pelabuhan tujuan EU, AS, Jepang, dan Australia."
                  : "Made from processed paper fiber, making it 100% exempt from ISPM-15 Heat Treatment (HT) & wood fumigation. Zero quarantine hold risk across EU, US, Japan, and Australia ports."}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                EU EUDR — Delegated Reg. (EU) 2026/2102
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {locale === "id"
                  ? "Kami menyampaikan fakta regulasi secara akurat: di bawah Delegated Regulation (EU) 2026/2102, pallet yang digunakan semata-mata untuk mengangkut barang berada di luar ruang lingkup EUDR, sedangkan pallet kosong mandiri tetap masuk cakupan kecuali terbuat dari 100% serat kertas daur ulang."
                  : "We state EUDR accurately: under Delegated Regulation (EU) 2026/2102, pallets used exclusively to carry goods are out of EUDR scope, whereas standalone empty pallets remain in scope unless manufactured from 100% recycled paper fiber."}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <Leaf className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                EU PPWR (Berlaku 12 Agustus 2026)
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {locale === "id"
                  ? "EU Packaging and Packaging Waste Regulation (PPWR) mewajibkan dossier teknis (akses 10 hari), Declaration of Conformity, serta mengunggulkan kemasan mono-material Grade-A yang dapat langsung masuk aliran daur ulang kertas di buyer Eropa tanpa biaya buang kayu."
                  : "EU PPWR (live 12 August 2026) mandates 10-day retrievable technical dossiers, Declaration of Conformity, and rewards Grade-A mono-material recyclability—entering European cardboard recycling streams at Rp 0 disposal cost."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* LAB PROOF & ANTI-BRIBERY GOVERNANCE (ZERO FABRICATION) */}
      <section className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-800">
                <ClipboardCheck className="h-3.5 w-3.5 text-blue-700" />
                {locale === "id"
                  ? "Transparansi Dokumen Lab & Tata Kelola Anti-Suap"
                  : "Lab Verification Transparency & Zero-Bribery Governance"}
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {locale === "id"
                  ? "Slot Bukti Uji Beban & Vendor Pack (Tanpa Sertifikat Fiktif)"
                  : "Load-Test & Vendor Pack Proof Slots (Zero Fabricated Certificates)"}
              </h2>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
              <span className="font-bold">ISO 37001 / SMAP Aligned:</span>{" "}
              {locale === "id"
                ? "100% transaksi langsung pabrik tanpa komisi broker/suap."
                : "100% transparent factory-direct invoicing with zero kickbacks."}
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {docs.map((doc) => (
              <div
                key={doc.key}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold tracking-wide ${
                      doc.status === "UPLOADED"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {doc.status === "UPLOADED" ? "VERIFIED DOCUMENT" : doc.placeholderNotice}
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-slate-900">
                    {locale === "id" ? doc.labelId : doc.labelEn}
                  </h3>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  {doc.status === "UPLOADED" && doc.url ? (
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      {locale === "id" ? "Buka Dokumen →" : "Open Document →"}
                    </a>
                  ) : locale === "id" ? (
                    "Slot resmi siap diisi dokumen terverifikasi dari panel Admin CEO."
                  ) : (
                    "Official slot awaiting verified upload in CEO Admin Settings."
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WEST JAVA INDUSTRIAL CORRIDORS (GEO / SEO HUB) */}
      <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {locale === "id"
                ? "Layanan Langsung Pabrik Koridor Industri Jawa Barat (Zona 1–3)"
                : "Factory-Direct Coverage Across West Java Industrial Corridors (Zones 1–3)"}
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              {locale === "id"
                ? "Pilih kawasan industri pabrik Anda untuk panduan pengiriman, rekomendasi grade material, dan FAQ ekspor khusus koridor."
                : "Select your factory corridor for dispatch lead times, material grade guidance, and corridor-specific export FAQs."}
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CORRIDOR_CARDS.map((c) => (
              <Link
                key={c.slug}
                href={`/kawasan/${c.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-5 transition-all hover:border-blue-600 hover:bg-white hover:shadow-md"
              >
                <div>
                  <span className="inline-block rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                    {c.zone}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-slate-900 group-hover:text-blue-700">
                    {locale === "id" ? c.titleId : c.titleEn}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {locale === "id" ? c.focusId : c.focusEn}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                  {locale === "id" ? "Lihat Panduan Koridor" : "View Corridor Guide"}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CASHFLOW-SAFE ZERO-RISK TRIAL CTA */}
      <section className="border-t border-slate-200 bg-blue-700 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="text-xs font-bold uppercase tracking-wider text-blue-200">
                {locale === "id" ? trialOffer.programTitleId : trialOffer.programTitleEn}
              </div>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {locale === "id"
                  ? "Uji Kekuatan Langsung di Gudang & Tim QA/QC Anda"
                  : "Validate Load Performance Directly with Your Warehouse & QA/QC Team"}
              </h2>
              <p className="mt-2 text-sm text-blue-100 sm:text-base">
                {locale === "id"
                  ? `Tersedia 2 pilihan fleksibel: ${trialOffer.option1TitleId} atau ${trialOffer.option2TitleId} (${formatIdr(trialOffer.option2PackPriceIdr)} dikreditkan penuh di PO pertama).`
                  : `Two flexible validation paths: ${trialOffer.option1TitleEn} or ${trialOffer.option2TitleEn} (${formatIdr(trialOffer.option2PackPriceIdr)} fully credited toward your first PO).`}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/trial-gratis"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3.5 text-sm font-bold text-blue-800 shadow-sm transition-colors hover:bg-blue-50"
              >
                {locale === "id" ? "Daftar Uji Beban Sekarang" : "Book Load Trial Now"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/kalkulator-roi"
                className="inline-flex items-center gap-2 rounded-lg border border-blue-400 bg-blue-800/40 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
              >
                {locale === "id" ? "Buka Kalkulator ROI" : "Open ROI Calculator"}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
