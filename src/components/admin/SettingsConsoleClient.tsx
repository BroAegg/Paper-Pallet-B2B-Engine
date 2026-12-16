"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, EyeOff, Save, ShieldCheck } from "lucide-react";
import type { CompanySettingsRow, PalletSkuRow } from "@/lib/db/schema";
import { DEFAULT_DOCUMENT_SLOTS, type DocumentProofSlot } from "@/lib/db/defaults";
import { PAYMENT_TERMS, type PaymentTermCode } from "@/lib/calculators/cashflowGuard";

export function SettingsConsoleClient({
  initialSettings,
  initialSkus,
}: {
  initialSettings: CompanySettingsRow;
  initialSkus: PalletSkuRow[];
}) {
  const [settings, setSettings] = useState<CompanySettingsRow>(initialSettings);
  const [skus, setSkus] = useState<PalletSkuRow[]>(initialSkus);
  const [docs, setDocs] = useState<DocumentProofSlot[]>(() => {
    try {
      return JSON.parse(initialSettings.documentsJson) as DocumentProofSlot[];
    } catch {
      return DEFAULT_DOCUMENT_SLOTS;
    }
  });

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    const updatedDocs = docs.map((d) => ({
      ...d,
      status: d.url && d.url.trim().length > 5 ? ("UPLOADED" as const) : ("PLACEHOLDER" as const),
      url: d.url && d.url.trim().length > 5 ? d.url.trim() : null,
    }));

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          legalName: settings.legalName,
          brandName: settings.brandName,
          ownerName: settings.ownerName,
          taxModeDefault: settings.taxModeDefault,
          factoryAddress: settings.factoryAddress,
          showExactAddress: settings.showExactAddress,
          publicLocationLabel: settings.publicLocationLabel,
          whatsappNumber: settings.whatsappNumber,
          corporateEmail: settings.corporateEmail,
          siteDomain: settings.siteDomain,
          workingCapitalLimitIdr: Number(settings.workingCapitalLimitIdr),
          defaultPaymentTerm: settings.defaultPaymentTerm,
          gradeBHppSurchargeIdr: Number(settings.gradeBHppSurchargeIdr),
          gradeBSellSurchargeIdr: Number(settings.gradeBSellSurchargeIdr),
          peCoatingHppSurchargeIdr: Number(settings.peCoatingHppSurchargeIdr),
          peCoatingSellSurchargeIdr: Number(settings.peCoatingSellSurchargeIdr),
          customCadHppPerM2Idr: Number(settings.customCadHppPerM2Idr),
          customCadSellPerM2Idr: Number(settings.customCadSellPerM2Idr),
          documentsJson: JSON.stringify(updatedDocs),
          skus: skus.map((s) => ({
            id: s.id,
            moq: Number(s.moq),
            hppGradeAIdr: Number(s.hppGradeAIdr),
            priceMoqIdr: Number(s.priceMoqIdr),
            priceTier100Idr: Number(s.priceTier100Idr),
            priceTier300Idr: Number(s.priceTier300Idr),
          })),
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        persistedTo?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setStatusMsg({ type: "err", text: json.error ?? "Gagal menyimpan pengaturan." });
        return;
      }
      setDocs(updatedDocs);
      setStatusMsg({
        type: "ok",
        text: `Pengaturan pabrik, HPP SKU, dan dokumen tersimpan (${json.persistedTo ?? "OK"}).`,
      });
    } catch {
      setStatusMsg({ type: "err", text: "Terjadi kesalahan jaringan saat menyimpan." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Pengaturan Pabrik, Pajak, Cashflow Guard &amp; HPP SKU
          </h1>
          <p className="text-sm text-slate-600">
            Semua angka di bawah ini 100% editable dan langsung dipakai oleh Website Publik &amp;
            Proposal PDF Generator.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-blue-800 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Menyimpan..." : "Simpan Semua Pengaturan"}
        </button>
      </div>

      {statusMsg && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-3.5 text-sm font-medium ${
            statusMsg.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {statusMsg.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* 1. Identity, Contacts & Location Privacy */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h2 className="text-base font-bold text-slate-900">
          1. Identitas Badan Usaha, Kontak Resmi &amp; Privasi Alamat
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="text-xs font-bold text-slate-700">Nama Resmi Badan Usaha</span>
            <input
              type="text"
              value={settings.legalName}
              onChange={(e) => setSettings({ ...settings, legalName: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-700">Penanggung Jawab / CEO</span>
            <input
              type="text"
              value={settings.ownerName}
              onChange={(e) => setSettings({ ...settings, ownerName: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-700">Domain Target</span>
            <input
              type="text"
              value={settings.siteDomain}
              onChange={(e) => setSettings({ ...settings, siteDomain: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-700">WhatsApp Business Resmi</span>
            <input
              type="text"
              value={settings.whatsappNumber}
              onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-xs font-bold text-slate-700">Email Korporat</span>
            <input
              type="text"
              value={settings.corporateEmail}
              onChange={(e) => setSettings({ ...settings, corporateEmail: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
        </div>

        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <label className="flex items-center gap-2.5 text-sm font-bold text-amber-950">
            <input
              type="checkbox"
              checked={settings.showExactAddress}
              onChange={(e) => setSettings({ ...settings, showExactAddress: e.target.checked })}
              className="h-4 w-4 rounded accent-blue-700"
            />
            <EyeOff className="h-4 w-4 text-amber-700" />
            Tampilkan Alamat Jalan Workshop Spesifik di Halaman Publik &amp; Proposal PDF
            (`show_exact_address`)
          </label>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold text-amber-950">
                Label Lokasi Publik (dipakai saat toggle OFF)
              </span>
              <input
                type="text"
                value={settings.publicLocationLabel}
                onChange={(e) => setSettings({ ...settings, publicLocationLabel: e.target.value })}
                className="mt-1 w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-amber-950">
                Alamat Jalan Workshop (Privat sampai toggle ON)
              </span>
              <input
                type="text"
                placeholder="Isi nanti setelah sewa workshop permanen..."
                value={settings.factoryAddress}
                onChange={(e) => setSettings({ ...settings, factoryAddress: e.target.value })}
                className="mt-1 w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs"
              />
            </label>
          </div>
        </div>
      </div>

      {/* 2. Tax Mode & Cashflow Guard */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h2 className="text-base font-bold text-slate-900">
          2. Mode Pajak (Non-PKP vs Coretax Kode 04), Cashflow Guard &amp; Surcharge Material
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="text-xs font-bold text-slate-700">Mode Pajak Default</span>
            <select
              value={settings.taxModeDefault}
              onChange={(e) => setSettings({ ...settings, taxModeDefault: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
            >
              <option value="NON_PKP">Non-PKP (Tanpa PPN — Default Saat Ini)</option>
              <option value="PKP_CORETAX_04">
                PKP Coretax Kode 04 (PMK 131/2024: DPP 11/12 × 12%)
              </option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-700">
              Batas Aman Modal Kerja / Bulan (Rp)
            </span>
            <input
              type="number"
              min={500_000}
              step={500_000}
              value={settings.workingCapitalLimitIdr}
              onChange={(e) =>
                setSettings({ ...settings, workingCapitalLimitIdr: Number(e.target.value) })
              }
              className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-amber-800"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-700">Termin Pembayaran Default</span>
            <select
              value={settings.defaultPaymentTerm}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  defaultPaymentTerm: e.target.value as PaymentTermCode,
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {Object.values(PAYMENT_TERMS).map((t) => (
                <option key={t.code} value={t.code}>
                  {t.labelId}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <label className="block">
            <span className="text-[11px] font-bold text-slate-600">Grade B +HPP (Rp)</span>
            <input
              type="number"
              value={settings.gradeBHppSurchargeIdr}
              onChange={(e) =>
                setSettings({ ...settings, gradeBHppSurchargeIdr: Number(e.target.value) })
              }
              className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-bold text-slate-600">Grade B +Jual (Rp)</span>
            <input
              type="number"
              value={settings.gradeBSellSurchargeIdr}
              onChange={(e) =>
                setSettings({ ...settings, gradeBSellSurchargeIdr: Number(e.target.value) })
              }
              className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-bold text-slate-600">PE Coating +HPP (Rp)</span>
            <input
              type="number"
              value={settings.peCoatingHppSurchargeIdr}
              onChange={(e) =>
                setSettings({ ...settings, peCoatingHppSurchargeIdr: Number(e.target.value) })
              }
              className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-bold text-slate-600">PE Coating +Jual (Rp)</span>
            <input
              type="number"
              value={settings.peCoatingSellSurchargeIdr}
              onChange={(e) =>
                setSettings({ ...settings, peCoatingSellSurchargeIdr: Number(e.target.value) })
              }
              className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-bold text-slate-600">CAD HPP/m² (Rp)</span>
            <input
              type="number"
              value={settings.customCadHppPerM2Idr}
              onChange={(e) =>
                setSettings({ ...settings, customCadHppPerM2Idr: Number(e.target.value) })
              }
              className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-bold text-slate-600">CAD Jual/m² (Rp)</span>
            <input
              type="number"
              value={settings.customCadSellPerM2Idr}
              onChange={(e) =>
                setSettings({ ...settings, customCadSellPerM2Idr: Number(e.target.value) })
              }
              className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
            />
          </label>
        </div>
      </div>

      {/* 3. SKU HPP (Private) & Selling Tiers */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            3. Katalog SKU, HPP Internal (Privat) &amp; Harga Jual Tier
          </h2>
          <span className="inline-flex items-center gap-1 rounded bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-800">
            <ShieldCheck className="h-3.5 w-3.5" /> Kolom HPP Tidak Pernah Bocor ke Publik
          </span>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 font-bold uppercase text-slate-600">
              <tr>
                <th className="px-3 py-2.5">SKU</th>
                <th className="px-3 py-2.5">MOQ</th>
                <th className="px-3 py-2.5 text-red-700">HPP Grade A (Privat)</th>
                <th className="px-3 py-2.5">Harga MOQ</th>
                <th className="px-3 py-2.5">Tier 100 pcs</th>
                <th className="px-3 py-2.5">Tier 300+ pcs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {skus.map((sku, idx) => (
                <tr key={sku.id}>
                  <td className="px-3 py-2.5 font-semibold text-slate-900">
                    <div>{sku.nameId}</div>
                    <div className="text-[11px] font-normal text-slate-500">{sku.code}</div>
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="number"
                      value={sku.moq}
                      onChange={(e) => {
                        const next = [...skus];
                        next[idx] = { ...sku, moq: Number(e.target.value) };
                        setSkus(next);
                      }}
                      className="tabular-nums w-20 rounded border border-slate-300 px-2 py-1"
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="number"
                      value={sku.hppGradeAIdr}
                      onChange={(e) => {
                        const next = [...skus];
                        next[idx] = { ...sku, hppGradeAIdr: Number(e.target.value) };
                        setSkus(next);
                      }}
                      className="tabular-nums w-28 rounded border border-red-300 bg-red-50/40 px-2 py-1 font-bold text-red-900"
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="number"
                      value={sku.priceMoqIdr}
                      onChange={(e) => {
                        const next = [...skus];
                        next[idx] = { ...sku, priceMoqIdr: Number(e.target.value) };
                        setSkus(next);
                      }}
                      className="tabular-nums w-28 rounded border border-slate-300 px-2 py-1 font-semibold"
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="number"
                      value={sku.priceTier100Idr}
                      onChange={(e) => {
                        const next = [...skus];
                        next[idx] = { ...sku, priceTier100Idr: Number(e.target.value) };
                        setSkus(next);
                      }}
                      className="tabular-nums w-28 rounded border border-slate-300 px-2 py-1 font-semibold"
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="number"
                      value={sku.priceTier300Idr}
                      onChange={(e) => {
                        const next = [...skus];
                        next[idx] = { ...sku, priceTier300Idr: Number(e.target.value) };
                        setSkus(next);
                      }}
                      className="tabular-nums w-28 rounded border border-slate-300 px-2 py-1 font-semibold text-emerald-700"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Lab Proof & Legal Vendor Pack URL Slots */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h2 className="text-base font-bold text-slate-900">
          4. Slot Dokumen Uji Lab BBSPJI, Video ISO 8611 &amp; Legal Vendor Pack
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Kosongkan URL untuk menampilkan status resmi `[PLACEHOLDER — UPLOAD REAL DOCUMENT IN
          ADMIN]`. Isi URL Google Drive/PDF asli untuk mengubah status otomatis menjadi
          `VERIFIED DOCUMENT`.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {docs.map((doc, idx) => (
            <label key={doc.key} className="block rounded-xl border border-slate-200 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800">{doc.labelId}</span>
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                    doc.url ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {doc.url ? "VERIFIED" : "PLACEHOLDER"}
                </span>
              </div>
              <input
                type="url"
                placeholder="https://... (kosongkan jika belum ada dokumen asli)"
                value={doc.url ?? ""}
                onChange={(e) => {
                  const next = [...docs];
                  next[idx] = { ...doc, url: e.target.value || null };
                  setDocs(next);
                }}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
            </label>
          ))}
        </div>
      </div>
    </form>
  );
}
