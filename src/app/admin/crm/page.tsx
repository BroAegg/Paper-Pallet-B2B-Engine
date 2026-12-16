import React from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { Users, ArrowRight } from "lucide-react";

export default function AdminCrmPlaceholderPage() {
  return (
    <AdminShell>
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
        <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
          <Users className="h-3.5 w-3.5" /> Siap Dibangun di Fase D
        </div>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
          Anti-Turnover Multi-Threading B2B CRM &amp; Digital Sales Room
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Database 10 akun target Jawa Barat (Zona 1–3), 50 kursi Buying Committee, serta mesin
          skor kesehatan Anti-Turnover sudah aktif di lapisan backend. Antarmuka penuh CRM &amp;
          generator Digital Sales Room (`/room/[slug]`) akan aktif di <strong>Fase D</strong>.
        </p>
        <div className="mt-6">
          <Link
            href="/admin/proposals"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
          >
            Lanjut ke Generator Proposal PDF 10 Halaman <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </AdminShell>
  );
}
