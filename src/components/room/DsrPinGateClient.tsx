"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Boxes, KeyRound, Lock, ShieldCheck } from "lucide-react";

export function DsrPinGateClient({
  slug,
  companyName,
  legalName,
  displayedLocation,
}: {
  slug: string;
  companyName: string;
  legalName: string;
  displayedLocation: string;
}) {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/room/${slug}/verify-pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error ?? "PIN tidak valid.");
        setLoading(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-white p-7 shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white">
            <Boxes className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm font-extrabold text-slate-900">{legalName}</div>
            <div className="text-[11px] font-medium text-slate-500">
              Private B2B Digital Sales Room
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
            Ruang Penawaran Privat Untuk:
          </div>
          <div className="mt-1 text-base font-extrabold text-slate-900">{companyName}</div>
          <p className="mt-1 text-xs text-slate-600">
            Masukkan <strong>PIN 6 digit</strong> yang dikirimkan oleh {legalName} untuk mengakses
            Proposal PDF 10 Halaman, Simulasi Export ROI, Dokumen Lab &amp; Legal Vendor Pack.
          </p>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleUnlock} className="mt-5 space-y-4">
          <label className="block">
            <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <KeyRound className="h-3.5 w-3.5 text-blue-700" /> PIN Akses (6 Digit)
            </span>
            <input
              required
              type="password"
              inputMode="numeric"
              maxLength={12}
              placeholder="••••••"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="tabular-nums mt-1.5 w-full rounded-lg border border-slate-300 px-4 py-3 text-center font-mono text-xl font-extrabold tracking-[0.4em] text-slate-900 focus:border-blue-700 focus:outline-none"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading ? "Memverifikasi PIN..." : "Buka Digital Sales Room"}
          </button>
        </form>

        <div className="mt-5 border-t border-slate-100 pt-4 text-center text-[11px] text-slate-500">
          <div className="inline-flex items-center gap-1 font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" /> Dokumen Dilindungi • Tidak Terindeks Mesin Pencari
          </div>
          <div className="mt-1">{displayedLocation}</div>
        </div>
      </div>
    </div>
  );
}
