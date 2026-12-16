"use client";

import React from "react";
import Link from "next/link";
import {
  Boxes,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileCheck2,
  Leaf,
  MapPin,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useLocale } from "@/components/i18n/LanguageContext";
import type { PublicDsrBundle } from "@/lib/db/crmRuntime";
import { downloadProposal10PagePdf } from "@/lib/pdf/proposal10PagePdf";
import { CARBON_METHODOLOGY_NOTE } from "@/lib/calculators/carbonEngine";
import { formatIdr, formatNumberId } from "@/lib/format/currency";
import { buildWhatsAppHref } from "@/lib/db/runtime";

export function DigitalSalesRoomClient({ bundle }: { bundle: PublicDsrBundle }) {
  const { locale, setLocale } = useLocale();
  const isId = locale === "id";
  const { settings, roi, proposalPdfPayload, documents } = bundle;

  const waMessage = isId
    ? `Halo ${settings.legalName}, kami dari tim ${bundle.companyName} sedang meninjau Digital Sales Room (${proposalPdfPayload.proposalNumber}). Kami ingin koordinasi jadwal Uji Beban Zero-Risk.`
    : `Hello ${settings.legalName}, our team at ${bundle.companyName} is reviewing our Digital Sales Room (${proposalPdfPayload.proposalNumber}) and would like to schedule a Zero-Risk Load Trial.`;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top DSR Brand Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white">
              <Boxes className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold text-slate-900">
                {settings.legalName}
              </div>
              <div className="truncate text-[11px] font-medium text-slate-500">
                {isId ? "Ruang Penawaran Privat" : "Private Digital Sales Room"} •{" "}
                {bundle.companyName}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setLocale("id")}
                className={`rounded px-2 py-1 ${
                  isId ? "bg-slate-900 text-white" : "text-slate-600"
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLocale("en")}
                className={`rounded px-2 py-1 ${
                  !isId ? "bg-slate-900 text-white" : "text-slate-600"
                }`}
              >
                EN
              </button>
            </div>
            <button
              type="button"
              onClick={() => downloadProposal10PagePdf(proposalPdfPayload)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-800"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {isId ? "Unduh Proposal 10-Hal PDF" : "Download 10-Page PDF"}
              </span>
              <span className="sm:hidden">PDF</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        {/* Welcome Hero */}
        <section className="rounded-2xl bg-slate-950 p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
              <Users className="h-3.5 w-3.5" />
              {isId
                ? "Portal Alignment Internal: Purchasing • Export • QA/QC • Warehouse"
                : "Internal Alignment Hub: Purchasing • Export • QA/QC • Warehouse"}
            </span>
            <span className="font-mono text-xs text-slate-400">
              {proposalPdfPayload.proposalNumber}
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {bundle.companyName}
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-300">
            {isId ? bundle.welcomeMessageId : bundle.welcomeMessageEn}
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 p-4">
              <div className="text-xs text-emerald-200">
                {isId ? "Estimasi Penghematan Tahunan" : "Est. Annual Cost-Down"}
              </div>
              <div className="tabular-nums mt-1 text-2xl font-extrabold text-emerald-400">
                {formatIdr(roi.annualSavingsIdr)}
              </div>
              <div className="tabular-nums mt-0.5 text-xs text-slate-300">
                {formatIdr(roi.savingsPerPalletIdr)} / pallet ({roi.monthlyVolume} pallet/bln)
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <div className="text-xs text-slate-300">
                {isId ? "Nilai Penawaran Komersial" : "Commercial Quotation Total"}
              </div>
              <div className="tabular-nums mt-1 text-2xl font-extrabold text-white">
                {formatIdr(proposalPdfPayload.tax.grandTotalIdr)}
              </div>
              <div className="mt-0.5 text-xs text-blue-300">
                {proposalPdfPayload.tax.taxMode === "NON_PKP"
                  ? "Non-PKP (Tanpa PPN)"
                  : "Termasuk PPN 12% Kode 04 (DPP 11/12)"}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-300">
                <Leaf className="h-3.5 w-3.5 text-emerald-400" />
                {isId ? "Reduksi Karbon Scope 3 / Thn" : "Annual Scope 3 Saved"}
              </div>
              <div className="tabular-nums mt-1 text-2xl font-extrabold text-emerald-400">
                {formatNumberId(roi.annualCo2SavedTonnes, 2)} t CO₂e
              </div>
              <div className="mt-0.5 text-xs text-slate-400">
                {roi.routeLabel} • 100% ISPM-15 Exempt
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-slate-800 pt-5 sm:flex-row">
            <button
              type="button"
              onClick={() => downloadProposal10PagePdf(proposalPdfPayload)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-500"
            >
              <Download className="h-4 w-4" />
              {isId
                ? "Download Proposal & Quotation PDF (10 Halaman)"
                : "Download 10-Page Engineering & Commercial Proposal PDF"}
            </button>
            <Link
              href={`/trial-gratis?zone=${bundle.westJavaZone}`}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-500"
            >
              <PackageCheck className="h-4 w-4" />
              {isId ? "Jadwalkan Uji Beban Zero-Risk" : "Book Zero-Risk Load Trial"}
            </Link>
            <a
              href={buildWhatsAppHref(settings.whatsappNumber, waMessage)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <MessageCircle className="h-4 w-4 text-emerald-400" />
              WhatsApp Direct
            </a>
          </div>
        </section>

        {/* Commercial Quotation Table (Sanitized — Zero HPP / Zero Margin) */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">
              {isId
                ? "Ringkasan Penawaran Komersial & Perpajakan"
                : "Commercial Quotation & Tax Summary"}
            </h2>
            <span className="text-xs font-medium text-slate-500">
              {isId ? "Berlaku hingga" : "Valid until"}: {proposalPdfPayload.validUntilStr}
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2.5">SKU / Deskripsi</th>
                  <th className="px-3 py-2.5">Dimensi (mm)</th>
                  <th className="px-3 py-2.5 text-right">Qty</th>
                  <th className="px-3 py-2.5 text-right">Harga Satuan</th>
                  <th className="px-3 py-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {proposalPdfPayload.lines.map((line, i) => (
                  <tr key={`${line.skuCode}-${i}`}>
                    <td className="px-3 py-2.5">
                      <div className="font-bold text-slate-900">{line.skuCode}</div>
                      <div className="text-[11px] text-slate-500">{line.description}</div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">{line.dimensionsMm}</td>
                    <td className="tabular-nums px-3 py-2.5 text-right font-semibold">
                      {line.qty}
                    </td>
                    <td className="tabular-nums px-3 py-2.5 text-right">
                      {formatIdr(line.unitPriceIdr)}
                    </td>
                    <td className="tabular-nums px-3 py-2.5 text-right font-bold text-slate-900">
                      {formatIdr(line.lineTotalIdr)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-col items-end gap-1 border-t border-slate-200 pt-4 text-sm">
            <div className="flex w-full max-w-xs justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="tabular-nums font-semibold text-slate-900">
                {formatIdr(proposalPdfPayload.tax.subtotalIdr)}
              </span>
            </div>
            {proposalPdfPayload.tax.taxMode === "PKP_CORETAX_04" ? (
              <>
                <div className="flex w-full max-w-xs justify-between text-xs text-slate-600">
                  <span>DPP Nilai Lain (11/12)</span>
                  <span className="tabular-nums">
                    {formatIdr(proposalPdfPayload.tax.dppNilaiLainIdr)}
                  </span>
                </div>
                <div className="flex w-full max-w-xs justify-between text-xs text-slate-600">
                  <span>PPN 12% (Kode Faktur 04)</span>
                  <span className="tabular-nums">{formatIdr(proposalPdfPayload.tax.ppnIdr)}</span>
                </div>
              </>
            ) : (
              <div className="flex w-full max-w-xs justify-between text-xs text-slate-500">
                <span>PPN (Non-PKP / Tanpa PPN)</span>
                <span className="tabular-nums">Rp 0</span>
              </div>
            )}
            <div className="mt-1 flex w-full max-w-xs justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-blue-700">
              <span>GRAND TOTAL</span>
              <span className="tabular-nums">{formatIdr(proposalPdfPayload.tax.grandTotalIdr)}</span>
            </div>
          </div>
        </section>

        {/* BBSPJI Lab Proof + Legal Vendor Pack Grid */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900">
              <ClipboardCheck className="h-5 w-5 text-blue-700" />
              {isId
                ? "Uji Lab BBSPJI Selulosa (KAN) & Video ISO 8611"
                : "BBSPJI Lab Proof (KAN) & ISO 8611 Load Test Video"}
            </div>
            <div className="mt-4 space-y-3">
              {documents.map((doc) => (
                <div
                  key={doc.key}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">
                      {isId ? doc.labelId : doc.labelEn}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                        doc.status === "UPLOADED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {doc.status === "UPLOADED" ? "VERIFIED" : "PLACEHOLDER"}
                    </span>
                  </div>
                  <div className="mt-1.5 text-slate-600">
                    {doc.status === "UPLOADED" && doc.url ? (
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-bold text-blue-700 hover:underline"
                      >
                        {isId ? "Buka Dokumen Terverifikasi →" : "Open Verified Document →"}
                      </a>
                    ) : (
                      doc.placeholderNotice
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900">
              <FileCheck2 className="h-5 w-5 text-emerald-700" />
              {isId
                ? "Checklist Legal Vendor Pack & Pakta Integritas"
                : "Legal Vendor Pack Checklist & Integrity Pact"}
            </div>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-700">
              {[
                `Badan Usaha Resmi: ${settings.legalName} (Penanggung Jawab: ${settings.ownerName})`,
                `Operasional: ${settings.displayedLocation}`,
                "KBLI 17022 (Industri Kemasan Karton / Paper Pallet) & NIB OSS",
                `Status Perpajakan: ${
                  proposalPdfPayload.tax.taxMode === "NON_PKP"
                    ? "Non-PKP (Tanpa PPN) — Siap Coretax Kode 04 saat PKP aktif"
                    : "PKP — Coretax Kode Faktur 04 (PMK 131/2024)"
                }`,
                "Pakta Integritas Anti-Suap (Selaras ISO 37001 / SMAP) — 0% Kickback / Broker Markup",
                "Kesiapan Ekspor 2026: 100% Bebas ISPM-15, EU EUDR (EU) 2026/2102 & EU PPWR 12 Agt 2026",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-[11px] leading-relaxed text-amber-950">
              <strong>{isId ? "Catatan Metodologi Karbon:" : "Carbon Methodology Note:"}</strong>{" "}
              {isId ? CARBON_METHODOLOGY_NOTE.id : CARBON_METHODOLOGY_NOTE.en}
            </div>
          </div>
        </section>

        <footer className="flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-blue-700" />
            {settings.displayedLocation}
          </span>
          <span className="inline-flex items-center gap-1.5 text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Zero-Bribery Governance • {settings.legalName}
          </span>
        </footer>
      </main>
    </div>
  );
}
