"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Factory, Leaf } from "lucide-react";
import { useLocale } from "@/components/i18n/LanguageContext";
import type { PublicCompanySettings } from "@/lib/db/defaults";

export function SiteFooter({ settings }: { settings: PublicCompanySettings }) {
  const { locale } = useLocale();

  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="text-base font-bold text-white">{settings.legalName}</div>
            <p className="text-xs leading-relaxed text-slate-400">
              {locale === "id"
                ? "Produsen langsung spesialis Paper Pallet (Honeycomb & Corrugated Export Pallet) — 100% bebas ISPM-15, fleksibel Custom Oversized MOQ rendah, dan tata kelola anti-suap."
                : "Direct-from-factory Paper Pallet specialist (Honeycomb & Corrugated Export Pallet) — 100% ISPM-15 exempt, low-MOQ Custom Oversized flexibility, and zero-bribery corporate governance."}
            </p>
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 text-xs text-slate-300">
              <div className="font-semibold text-white">
                {locale === "id" ? "Lokasi Operasional:" : "Operating Location:"}
              </div>
              <div className="mt-0.5 text-slate-400">{settings.displayedLocation}</div>
              <div className="mt-1.5 text-[11px] text-slate-400">
                {locale === "id" ? "Penanggung Jawab:" : "Principal:"}{" "}
                <span className="text-slate-200">{settings.ownerName}</span>
              </div>
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {locale === "id" ? "Solusi & Kalkulator" : "Tools & Solutions"}
            </div>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/#spesifikasi" className="hover:text-white">
                  {locale === "id" ? "Matriks Spesifikasi Teknis" : "Technical Spec Matrix"}
                </Link>
              </li>
              <li>
                <Link href="/kalkulator-roi" className="hover:text-white">
                  {locale === "id"
                    ? "Kalkulator Export TCO & Karbon Scope 3"
                    : "Export TCO & Scope 3 Carbon Calculator"}
                </Link>
              </li>
              <li>
                <Link href="/trial-gratis" className="hover:text-white">
                  {locale === "id"
                    ? "Program Uji Beban Zero-Risk"
                    : "Zero-Risk Load Trial Program"}
                </Link>
              </li>
              <li>
                <Link href="/#regulasi" className="hover:text-white">
                  {locale === "id"
                    ? "Kesiapan ISPM-15, EU EUDR & PPWR 2026"
                    : "ISPM-15, EU EUDR & PPWR 2026 Readiness"}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {locale === "id" ? "Koridor Industri Jawa Barat" : "West Java Industrial Corridors"}
            </div>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/kawasan/bandung-cimahi" className="hover:text-white">
                  Bandung Raya &amp; Cimahi (Zona 1)
                </Link>
              </li>
              <li>
                <Link href="/kawasan/padalarang-rancaekek" className="hover:text-white">
                  Padalarang &amp; Rancaekek (Zona 1)
                </Link>
              </li>
              <li>
                <Link href="/kawasan/purwakarta-subang-patimban" className="hover:text-white">
                  Purwakarta BIC, Indotaisei &amp; Subang Patimban (Zona 2)
                </Link>
              </li>
              <li>
                <Link href="/kawasan/karawang-cikarang-bekasi" className="hover:text-white">
                  Karawang KIIC, Suryacipta &amp; Cikarang (Zona 3)
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {locale === "id" ? "Tata Kelola & Kepatuhan" : "Governance & Compliance"}
            </div>
            <div className="space-y-2 text-xs text-slate-400">
              <div className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>
                  {locale === "id"
                    ? "Zero-Bribery Governance (Selaras ISO 37001 / SMAP) — Harga transparan langsung pabrik."
                    : "Zero-Bribery Governance (ISO 37001 / SMAP aligned) — Transparent factory-direct pricing."}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Factory className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                <span>
                  {locale === "id"
                    ? "Status Pajak Saat Ini: Non-PKP (Tanpa PPN) • Siap Coretax Kode 04 (PMK 131/2024)."
                    : "Current Tax Status: Non-PKP (No VAT) • Ready for Coretax Code 04 (PMK 131/2024)."}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  {locale === "id"
                    ? "Kepatuhan privasi data formulir B2B sesuai UU PDP No. 27/2022."
                    : "B2B lead form privacy compliant with Indonesia UU PDP Law No. 27/2022."}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <div>
            © 2026 {settings.legalName}.{" "}
            {locale === "id"
              ? "Hak cipta dilindungi. Tanpa testimoni atau sertifikat fiktif."
              : "All rights reserved. Zero fabricated testimonials or certificates."}
          </div>
          <div className="flex items-center gap-4">
            <span>
              {locale === "id"
                ? "Metodologi Karbon: GLEC v3.2 & UK DESNZ 2025 (Estimasi)"
                : "Carbon Methodology: GLEC v3.2 & UK DESNZ 2025 (Estimate)"}
            </span>
            <Link href="/admin/login" className="text-slate-400 underline-offset-2 hover:text-white hover:underline">
              CEO Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
