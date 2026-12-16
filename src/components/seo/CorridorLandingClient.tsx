"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useLocale } from "@/components/i18n/LanguageContext";
import { WEST_JAVA_CORRIDORS, type CorridorData } from "@/lib/seo/westJavaCorridors";
import type { PublicCompanySettings } from "@/lib/db/defaults";

export function CorridorLandingClient({
  corridor,
  settings,
}: {
  corridor: CorridorData;
  settings: PublicCompanySettings;
}) {
  const { locale } = useLocale();
  const isId = locale === "id";

  return (
    <div className="bg-white">
      {/* Corridor Hero */}
      <section className="bg-slate-950 py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/40 bg-blue-950/60 px-3 py-1 text-xs font-bold text-blue-200">
            <MapPin className="h-3.5 w-3.5 text-emerald-400" />
            {corridor.zoneBadge}
          </div>

          <h1 className="mt-4 max-w-4xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            {isId ? corridor.titleId : corridor.titleEn}
          </h1>

          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {isId ? corridor.logisticsAdvantageId : corridor.logisticsAdvantageEn}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {corridor.estates.map((estate) => (
              <span
                key={estate}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200"
              >
                {estate}
              </span>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/kalkulator-roi"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-500"
            >
              <Calculator className="h-4 w-4" />
              {isId ? "Simulasi ROI Ekspor Kawasan Ini" : "Simulate Export ROI for This Corridor"}
            </Link>
            <Link
              href={`/trial-gratis?zone=${corridor.zoneCode}`}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <PackageCheck className="h-4 w-4 text-emerald-400" />
              {isId ? "Ajukan Uji Beban Zero-Risk" : "Request Zero-Risk Load Trial"}
            </Link>
          </div>
        </div>
      </section>

      {/* Corridor Specs & Sector Matrix */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Building2 className="h-4 w-4 text-blue-700" />
              {isId ? "Sektor Prioritas Koridor" : "Priority Corridor Sectors"}
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
              {(isId ? corridor.industriesId : corridor.industriesEn).map((ind) => (
                <li key={ind} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{ind}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              {isId ? "Rekomendasi Grade & SKU" : "Recommended Grade & SKUs"}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              {isId ? corridor.recommendedGradeId : corridor.recommendedGradeEn}
            </p>
            <ul className="mt-3 space-y-2 text-xs font-semibold text-slate-900">
              {corridor.recommendedSkus.map((sku) => (
                <li
                  key={sku}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2"
                >
                  {sku}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Truck className="h-4 w-4 text-blue-700" />
              {isId ? "Operasional & Lead Time" : "Operations & Lead Time"}
            </div>
            <div className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-600">
              <p>
                <strong className="text-slate-900">
                  {isId ? "Basis Produksi:" : "Manufacturing Base:"}
                </strong>{" "}
                {settings.displayedLocation}
              </p>
              <p>
                <strong className="text-slate-900">Lead Time:</strong> 5–7{" "}
                {isId ? "hari kerja (standar)" : "workdays (standard)"} • 7–10{" "}
                {isId ? "hari kerja (custom oversized)" : "workdays (custom oversized)"}
              </p>
              <p>
                <strong className="text-slate-900">
                  {isId ? "Batas Beban Jujur:" : "Honest Load Limits:"}
                </strong>{" "}
                Static 2.000–3.000 kg / Dynamic 800–1.000 kg (floor &amp; container stacking only).
              </p>
            </div>
          </div>
        </div>

        {/* GEO / AI-Search FAQ Section */}
        <div className="mt-14">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {isId
              ? "Pertanyaan Teknis & Ekspor (FAQ Koridor)"
              : "Technical & Export FAQ for This Corridor"}
          </h2>
          <div className="mt-6 space-y-4">
            {corridor.faqs.map((faq) => (
              <div
                key={faq.qId}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                  {isId ? faq.qId : faq.qEn}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {isId ? faq.aId : faq.aEn}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Cross-Links to Other West Java Corridors */}
        <div className="mt-14 border-t border-slate-200 pt-10">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {isId ? "Koridor Industri Jawa Barat Lainnya" : "Other West Java Industrial Corridors"}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {WEST_JAVA_CORRIDORS.filter((c) => c.slug !== corridor.slug).map((other) => (
              <Link
                key={other.slug}
                href={`/kawasan/${other.slug}`}
                className="group flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-900 hover:border-blue-600 hover:bg-white hover:text-blue-700"
              >
                <span>{other.zoneBadge}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
