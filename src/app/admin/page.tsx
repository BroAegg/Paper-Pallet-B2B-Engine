import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  FileText,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  getAdminSettingsRuntime,
  listAdminAccountsRuntime,
  listAdminProposalsRuntime,
  listAdminSkusRuntime,
} from "@/lib/db/adminRuntime";
import { formatIdr } from "@/lib/format/currency";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [settings, skus, proposals, accounts] = await Promise.all([
    getAdminSettingsRuntime(),
    listAdminSkusRuntime(),
    listAdminProposalsRuntime(),
    listAdminAccountsRuntime(),
  ]);

  const fastTrackCount = accounts.filter((a) => a.isFastTrackCashflow).length;

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              CEO Command Overview — {settings.legalName}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Penanggung Jawab: <strong>{settings.ownerName}</strong> • Lokasi Publik:{" "}
              <span>{settings.showExactAddress ? settings.factoryAddress : settings.publicLocationLabel}</span>
            </p>
          </div>
          <Link
            href="/admin/proposals"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-blue-800"
          >
            <FileText className="h-4 w-4" />
            Buat Proposal PDF 10 Halaman
          </Link>
        </div>

        {/* CEO KPI Strip */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="text-xs font-semibold text-slate-500">Batas Aman Modal Kerja</div>
            <div className="tabular-nums mt-1 text-2xl font-extrabold text-amber-700">
              {formatIdr(settings.workingCapitalLimitIdr)}
            </div>
            <div className="mt-1 text-xs text-slate-500">Cashflow Guard aktif / bulan</div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="text-xs font-semibold text-slate-500">Mode Pajak Default</div>
            <div className="mt-1 text-xl font-extrabold text-slate-900">
              {settings.taxModeDefault === "NON_PKP"
                ? "Non-PKP (Tanpa PPN)"
                : "PKP Coretax Kode 04"}
            </div>
            <div className="mt-1 text-xs text-slate-500">Bisa diubah 1-klik per quotation</div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="text-xs font-semibold text-slate-500">Proposal Tersimpan</div>
            <div className="tabular-nums mt-1 text-2xl font-extrabold text-blue-700">
              {proposals.length}
            </div>
            <div className="mt-1 text-xs text-slate-500">{skus.length} SKU aktif di katalog</div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="text-xs font-semibold text-slate-500">Akun Target Jawa Barat</div>
            <div className="tabular-nums mt-1 text-2xl font-extrabold text-emerald-700">
              {accounts.length}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {fastTrackCount} akun bertanda Fast-Track Cashflow
            </div>
          </div>
        </div>

        {/* Privacy Status Banner */}
        {!settings.showExactAddress && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            <div>
              <strong>Privasi Lokasi Aktif (`show_exact_address = false`):</strong> Alamat jalan
              spesifik tidak ditampilkan di website publik, kop surat Proposal PDF, maupun JSON-LD.
              Ubah kapan saja di menu Pengaturan saat workshop permanen sudah siap.
            </div>
          </div>
        )}

        {/* Quick Module Cards */}
        <div className="grid gap-5 md:grid-cols-3">
          <Link
            href="/admin/proposals"
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition-all hover:border-blue-600 hover:shadow-md"
          >
            <FileText className="h-6 w-6 text-blue-700" />
            <h2 className="mt-3 text-base font-bold text-slate-900 group-hover:text-blue-700">
              Generator Proposal &amp; Quotation PDF 10 Halaman
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Hitung margin internal, DP vs HPP coverage %, peringatan Cashflow Guard Rp 5 Juta,
              toggle Non-PKP vs PMK 131/2024 Kode 04, dan ekspor PDF A4 10 halaman siap kirim.
            </p>
            <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-blue-700">
              Buka Generator Proposal <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>

          <Link
            href="/admin/settings"
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition-all hover:border-blue-600 hover:shadow-md"
          >
            <Settings className="h-6 w-6 text-slate-800" />
            <h2 className="mt-3 text-base font-bold text-slate-900 group-hover:text-blue-700">
              Pengaturan Pabrik, HPP SKU &amp; Dokumen Lab
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Edit nomor WhatsApp Business, email korporat, toggle alamat workshop, HPP &amp; tier
              harga 5 SKU, surcharge Grade B / PE coating, serta tautan uji lab BBSPJI/ISO 8611.
            </p>
            <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-blue-700">
              Kelola Pengaturan <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>

          <Link
            href="/admin/crm"
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition-all hover:border-blue-600 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <Users className="h-6 w-6 text-emerald-700" />
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                <ShieldCheck className="h-3 w-3" /> Live
              </span>
            </div>
            <h2 className="mt-3 text-base font-bold text-slate-900 group-hover:text-blue-700">
              Anti-Turnover Multi-Threading CRM &amp; Digital Sales Room
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Pelacakan 5 kursi Buying Committee, peringatan merah Single-Thread Risk, filter
              Fast-Track Cashflow Zona 1–3, dan publikasi Digital Sales Room ber-PIN 6 digit.
            </p>
            <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-blue-700">
              Buka Multi-Threading CRM <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>
        </div>
      </div>
    </AdminShell>
  );
}
