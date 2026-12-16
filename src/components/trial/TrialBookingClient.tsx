"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";
import { useLocale } from "@/components/i18n/LanguageContext";
import {
  DEFAULT_TRIAL_OFFER_CONFIG,
  type PublicCompanySettings,
  type PublicPalletSku,
  type TrialOfferConfig,
} from "@/lib/db/defaults";
import { buildWhatsAppHref } from "@/lib/db/runtime";
import { formatIdr } from "@/lib/format/currency";

export function TrialBookingClient({
  settings,
  skus,
  initialZone,
  initialCustomDims,
}: {
  settings: PublicCompanySettings;
  skus: PublicPalletSku[];
  initialZone?: string;
  initialCustomDims?: string;
}) {
  const { locale } = useLocale();
  const isId = locale === "id";

  const offer: TrialOfferConfig = (() => {
    try {
      return JSON.parse(settings.trialOfferConfigJson) as TrialOfferConfig;
    } catch {
      return DEFAULT_TRIAL_OFFER_CONFIG;
    }
  })();

  const [trialType, setTrialType] = useState<"FREE_1_UNIT" | "PAID_5_UNIT_CREDITED">("FREE_1_UNIT");
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactRole, setContactRole] = useState("QA / QC / Packaging Engineer");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [westJavaZone, setWestJavaZone] = useState<
    "ZONE_1_BANDUNG_RAYA" | "ZONE_2_PURWAKARTA_SUBANG" | "ZONE_3_KARAWANG_CIKARANG"
  >(
    initialZone === "ZONE_2_PURWAKARTA_SUBANG" || initialZone === "ZONE_3_KARAWANG_CIKARANG"
      ? initialZone
      : "ZONE_1_BANDUNG_RAYA"
  );
  const [skuCode, setSkuCode] = useState(
    initialCustomDims ? "CUSTOM_CAD" : (skus[1]?.code ?? "GMA-1210-120")
  );
  const [customDimensions, setCustomDimensions] = useState(initialCustomDims ?? "");
  const [cargoWeightKg, setCargoWeightKg] = useState(450);
  const [forkliftType, setForkliftType] = useState("4-Way Forklift & Hand Pallet Jack");
  const [notes, setNotes] = useState("");
  const [uupdpConsent, setUupdpConsent] = useState(false); // STRICTLY UNCHECKED BY DEFAULT
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!uupdpConsent) {
      setError(
        isId
          ? "Persetujuan privasi data UU PDP No. 27/2022 wajib dicentang sebelum mengirim pengajuan."
          : "Explicit UU PDP Law No. 27/2022 data privacy consent must be checked before submitting."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/leads/trial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName,
          contactName,
          contactRole,
          email,
          whatsapp,
          westJavaZone,
          trialType,
          skuCode,
          customDimensions,
          cargoWeightKg: Number(cargoWeightKg),
          forkliftType,
          notes,
          uupdpConsent: true,
          consentTextVersion: "UUPDP-2026-v1",
        }),
      });

      const json = (await res.json()) as { ok: boolean; id?: string; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error ?? "Gagal mengirim pengajuan.");
        return;
      }
      setSuccessId(json.id ?? "submitted");
    } catch {
      setError(isId ? "Gagal terhubung ke server." : "Network error submitting request.");
    } finally {
      setSubmitting(false);
    }
  };

  const waMessage = isId
    ? `Halo CV Gunung Makmur Abadi, saya ${contactName} (${contactRole}) dari ${companyName}. Saya baru saja mengajukan ${
        trialType === "FREE_1_UNIT" ? offer.option1TitleId : offer.option2TitleId
      } untuk SKU ${skuCode}${customDimensions ? ` (${customDimensions} mm)` : ""}, beban muatan ${cargoWeightKg} kg.`
    : `Hello CV Gunung Makmur Abadi, I am ${contactName} (${contactRole}) at ${companyName}. I just requested ${
        trialType === "FREE_1_UNIT" ? offer.option1TitleEn : offer.option2TitleEn
      } for SKU ${skuCode}, cargo load ${cargoWeightKg} kg.`;

  return (
    <div className="bg-slate-50 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <PackageCheck className="h-3.5 w-3.5" />
            {isId ? offer.programTitleId : offer.programTitleEn}
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {isId
              ? "Validasi Kekuatan Paper Pallet di Gudang & QA/QC Anda Tanpa Risiko"
              : "Validate Paper Pallet Strength at Your Warehouse & QA/QC with Zero Risk"}
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            {isId
              ? "Dirancang agar Tim Purchasing, Export, QA/QC, dan Kepala Gudang dapat memverifikasi kecocokan garpu forklift, hand pallet jack, dan beban aktual sebelum mengunci BOM produksi."
              : "Designed so Purchasing, Export, QA/QC, and Warehouse teams can verify forklift/hand-pallet fit and actual load capacity before locking your production BOM."}
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* LEFT: 2 CASHFLOW-SAFE TRIAL OPTIONS + QA CHECKLIST */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {isId ? "Pilih Skema Uji Beban" : "Choose Validation Path"}
              </div>
              <div className="mt-3 space-y-3">
                <button
                  type="button"
                  onClick={() => setTrialType("FREE_1_UNIT")}
                  className={`w-full rounded-xl border p-4 text-left transition-all ${
                    trialType === "FREE_1_UNIT"
                      ? "border-blue-700 bg-blue-50/70 ring-1 ring-blue-700"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {isId ? offer.option1TitleId : offer.option1TitleEn}
                    </span>
                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      Rp 0
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {isId ? offer.option1DescId : offer.option1DescEn}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setTrialType("PAID_5_UNIT_CREDITED")}
                  className={`w-full rounded-xl border p-4 text-left transition-all ${
                    trialType === "PAID_5_UNIT_CREDITED"
                      ? "border-blue-700 bg-blue-50/70 ring-1 ring-blue-700"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {isId ? offer.option2TitleId : offer.option2TitleEn}
                    </span>
                    <span className="tabular-nums rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                      {formatIdr(offer.option2PackPriceIdr)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {isId ? offer.option2DescId : offer.option2DescEn}
                  </p>
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <ClipboardCheck className="h-4 w-4 text-blue-700" />
                {isId ? "Alur Validasi QA & Gudang (6 Tahap)" : "6-Step QA & Warehouse Trial Lifecycle"}
              </div>
              <ol className="mt-3 space-y-2 text-xs text-slate-600">
                <li>1. <strong>Requested:</strong> Konfirmasi spesifikasi beban, ukuran &amp; jenis forklift.</li>
                <li>2. <strong>Delivered:</strong> Pengiriman sampel langsung dari Bandung Raya.</li>
                <li>3. <strong>Forklift / QA Tested:</strong> Uji entri garpu, hand pallet &amp; beban aktual di lantai gudang.</li>
                <li>4. <strong>Signed Off:</strong> Berita acara kelayakan ditandatangani QA &amp; Kepala Gudang.</li>
                <li>5. <strong>BOM Locked → Repeat PO:</strong> Penguncian spesifikasi &amp; jadwal produksi made-to-order.</li>
              </ol>
            </div>

            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <strong>{isId ? "Catatan Beban Konservatif:" : "Conservative Load Note:"}</strong>{" "}
                  {isId
                    ? "Static 2.000–3.000 kg, Dynamic 800–1.000 kg, khusus floor & container stacking (bukan high-rack beam tanpa alas papan bantu)."
                    : "Static 2,000–3,000 kg, Dynamic 800–1,000 kg, floor & container stacking only (not unsupported selective high-rack beams)."}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: TRIAL BOOKING FORM (UU PDP COMPLIANT) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
            {successId ? (
              <div className="space-y-5 py-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {isId ? "Pengajuan Uji Beban Zero-Risk Diterima!" : "Zero-Risk Load Trial Request Received!"}
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    {isId
                      ? `ID Pengajuan: ${successId}. Tim CV Gunung Makmur Abadi akan memverifikasi spesifikasi Anda dan menghubungi via WhatsApp / Email.`
                      : `Request ID: ${successId}. CV Gunung Makmur Abadi will review your specs and follow up via WhatsApp / Email.`}
                  </p>
                </div>
                <div className="flex flex-col justify-center gap-3 sm:flex-row">
                  <a
                    href={buildWhatsAppHref(settings.whatsappNumber, waMessage)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {isId ? "Konfirmasi Cepat via WhatsApp" : "Fast-Track via WhatsApp"}
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="text-base font-bold text-slate-900">
                    {isId ? "Formulir Pengajuan Sampel / Uji Beban" : "Load Trial Booking Form"}
                  </h2>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <ShieldCheck className="h-3.5 w-3.5" /> UU PDP Ready
                  </span>
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">
                      {isId ? "Nama Pabrik / Perusahaan *" : "Factory / Company Name *"}
                    </span>
                    <input
                      required
                      type="text"
                      placeholder="PT ..."
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">
                      {isId ? "Nama PIC *" : "Contact Name *"}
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

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">
                      {isId ? "Jabatan / Divisi *" : "Role / Department *"}
                    </span>
                    <select
                      value={contactRole}
                      onChange={(e) => setContactRole(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    >
                      <option value="QA / QC / Packaging Engineer">QA / QC / Packaging Engineer</option>
                      <option value="Warehouse / PPIC Head">Warehouse / PPIC Head</option>
                      <option value="Purchasing / Procurement">Purchasing / Procurement</option>
                      <option value="Export / Logistics Manager">Export / Logistics Manager</option>
                      <option value="Plant Director / ESG">Plant Director / ESG</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">
                      {isId ? "Zona Kawasan Industri Jawa Barat *" : "West Java Industrial Zone *"}
                    </span>
                    <select
                      value={westJavaZone}
                      onChange={(e) =>
                        setWestJavaZone(
                          e.target.value as
                            | "ZONE_1_BANDUNG_RAYA"
                            | "ZONE_2_PURWAKARTA_SUBANG"
                            | "ZONE_3_KARAWANG_CIKARANG"
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    >
                      <option value="ZONE_1_BANDUNG_RAYA">
                        Zone 1: Bandung Raya / Cimahi / Padalarang / Rancaekek
                      </option>
                      <option value="ZONE_2_PURWAKARTA_SUBANG">
                        Zone 2: Purwakarta (BIC/Indotaisei) / Subang Patimban
                      </option>
                      <option value="ZONE_3_KARAWANG_CIKARANG">
                        Zone 3: Karawang (KIIC/Suryacipta) / Cikarang / Bekasi
                      </option>
                    </select>
                  </label>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">
                      {isId ? "Email Korporat *" : "Corporate Email *"}
                    </span>
                    <input
                      required
                      type="email"
                      placeholder="qa@perusahaan.co.id"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">
                      {isId ? "Nomor WhatsApp Aktif *" : "Active WhatsApp Number *"}
                    </span>
                    <input
                      required
                      type="tel"
                      placeholder="+62 812-xxxx-xxxx"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                    />
                  </label>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">
                      {isId ? "Ukuran / SKU yang Diuji *" : "Target SKU / Dimension *"}
                    </span>
                    <select
                      value={skuCode}
                      onChange={(e) => setSkuCode(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    >
                      {skus.map((s) => (
                        <option key={s.code} value={s.code}>
                          {s.nameId}
                        </option>
                      ))}
                      <option value="CUSTOM_CAD">Custom CAD / Oversized Lainnya</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">
                      {isId ? "Berat Muatan Aktual (kg/pallet) *" : "Actual Cargo Load (kg/pallet) *"}
                    </span>
                    <input
                      required
                      type="number"
                      min={10}
                      max={3000}
                      value={cargoWeightKg}
                      onChange={(e) => setCargoWeightKg(Number(e.target.value))}
                      className="tabular-nums mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                    />
                  </label>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">
                      {isId ? "Dimensi Custom (opsional, mm)" : "Custom Dimensions (optional, mm)"}
                    </span>
                    <input
                      type="text"
                      placeholder="contoh: 970 x 1630 x 150"
                      value={customDimensions}
                      onChange={(e) => setCustomDimensions(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">
                      {isId ? "Alat Angkut Gudang *" : "Warehouse Handling Equipment *"}
                    </span>
                    <select
                      value={forkliftType}
                      onChange={(e) => setForkliftType(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    >
                      <option value="4-Way Forklift & Hand Pallet Jack">
                        4-Way Forklift &amp; Hand Pallet Jack
                      </option>
                      <option value="2-Way Forklift Only">2-Way Forklift Only</option>
                      <option value="Hand Pallet Jack Only">Hand Pallet Jack Only</option>
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs font-semibold text-slate-700">
                    {isId ? "Catatan Tambahan (Grade B / PE Coating / Jadwal)" : "Additional Notes (Grade B / PE Coating / Schedule)"}
                  </span>
                  <textarea
                    rows={2}
                    placeholder={
                      isId
                        ? "Contoh: butuh lapisan PE Water-Splash atau Grade B New Mill untuk audit farmasi."
                        : "E.g., need PE Water-Splash coating or Grade B New Mill for pharma audit."
                    }
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </label>

                {/* Mandatory Unchecked UU PDP Consent */}
                <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                  <input
                    type="checkbox"
                    checked={uupdpConsent}
                    onChange={(e) => setUupdpConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-blue-700"
                  />
                  <span>
                    <strong className="text-slate-900">
                      {isId
                        ? "Persetujuan Privasi Data (UU PDP No. 27/2022): "
                        : "Data Privacy Consent (UU PDP Law No. 27/2022): "}
                    </strong>
                    {isId
                      ? "Saya menyetujui CV Gunung Makmur Abadi memproses data ini untuk koordinasi pengiriman sampel Uji Beban Zero-Risk dan evaluasi teknis B2B. Data disimpan maksimal 24 bulan dan dapat ditarik/dihapus kapan saja."
                      : "I consent to CV Gunung Makmur Abadi processing these details to coordinate Zero-Risk Load Trial dispatch and B2B technical evaluation. Retained up to 24 months; withdrawable/deletable anytime."}
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-800 disabled:opacity-60"
                >
                  <PackageCheck className="h-4 w-4" />
                  {submitting
                    ? isId
                      ? "Mengirim Pengajuan..."
                      : "Submitting Request..."
                    : trialType === "FREE_1_UNIT"
                      ? isId
                        ? "Ajukan Gratis 1 Unit Sampel (Terkualifikasi)"
                        : "Request Free 1-Unit Qualified Sample"
                      : isId
                        ? "Ajukan Paket Uji 5 Unit (100% Kredit di PO Pertama)"
                        : "Request 5-Unit Test Pack (100% Credited on 1st PO)"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
