"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Boxes, Calculator, Globe, Menu, ShieldCheck, X } from "lucide-react";
import { useLocale } from "@/components/i18n/LanguageContext";

const NAV_ITEMS = [
  { href: "/", labelId: "Beranda", labelEn: "Home" },
  { href: "/#spesifikasi", labelId: "Spesifikasi", labelEn: "Specs" },
  { href: "/kalkulator-roi", labelId: "Kalkulator ROI", labelEn: "ROI Calculator" },
  { href: "/kawasan/bandung-cimahi", labelId: "Kawasan Industri", labelEn: "Industrial Zones" },
  { href: "/trial-gratis", labelId: "Uji Beban Zero-Risk", labelEn: "Zero-Risk Trial" },
];

export function SiteHeader() {
  const { locale, setLocale } = useLocale();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white shadow-sm">
            <Boxes className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold tracking-tight text-slate-900 sm:text-base">
              CV Gunung Makmur Abadi
            </div>
            <div className="truncate text-[11px] font-medium text-slate-500">
              {locale === "id"
                ? "Spesialis Paper Pallet Ekspor • Bandung Raya"
                : "Export Paper Pallet Specialist • Greater Bandung"}
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.href.startsWith("/#")
                  ? false
                  : pathname.startsWith(item.href.split("/").slice(0, 2).join("/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {locale === "id" ? item.labelId : item.labelEn}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <div
            className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold"
            role="group"
            aria-label="Language toggle"
          >
            <button
              type="button"
              onClick={() => setLocale("id")}
              className={`rounded-md px-2 py-1 transition-colors ${
                locale === "id" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`rounded-md px-2 py-1 transition-colors ${
                locale === "en" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              EN
            </button>
          </div>

          <Link
            href="/kalkulator-roi"
            className="hidden items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-800 sm:inline-flex"
          >
            <Calculator className="h-3.5 w-3.5" />
            {locale === "id" ? "Hitung ROI Ekspor" : "Calculate Export ROI"}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
              >
                {locale === "id" ? item.labelId : item.labelEn}
              </Link>
            ))}
            <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                100% ISPM-15 Exempt
              </span>
              <span className="inline-flex items-center gap-1">
                <Globe className="h-3.5 w-3.5 text-blue-700" />
                Made-to-Order Bandung
              </span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
