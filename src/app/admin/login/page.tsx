"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, Boxes, Lock, ShieldCheck } from "lucide-react";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin/proposals";

  const [email, setEmail] = useState("ceo@gunungmakmurabadi.id");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error ?? "Login gagal.");
        setLoading(false);
        return;
      }
      router.push(nextPath.startsWith("/admin") ? nextPath : "/admin/proposals");
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server autentikasi.");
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
            <h1 className="text-lg font-extrabold text-slate-900">
              CV Gunung Makmur Abadi
            </h1>
            <p className="text-xs font-medium text-slate-500">
              CEO Admin Login • Proposal PDF &amp; Multi-Threading CRM
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
          <div className="flex items-center gap-1.5 font-bold">
            <ShieldCheck className="h-4 w-4 text-blue-700" />
            Keamanan Sesi CEO (Web Crypto PBKDF2 + HttpOnly Cookie)
          </div>
          <p className="mt-1 text-[11px] text-blue-800">
            Data HPP internal, margin, peringatan Cashflow Guard, dan catatan CRM hanya dapat
            diakses setelah autentikasi.
          </p>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label className="block">
            <span className="text-xs font-bold text-slate-700">Email CEO</span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold text-slate-700">Password</span>
            <input
              required
              type="password"
              placeholder="Masukkan password CEO..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-800 disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading ? "Memverifikasi PBKDF2..." : "Masuk ke CEO Workspace"}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
          <Link href="/" className="font-medium text-blue-700 hover:underline">
            ← Kembali ke Website Publik
          </Link>
          <span>Single CEO Account v1</span>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
          Memuat halaman login CEO...
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
