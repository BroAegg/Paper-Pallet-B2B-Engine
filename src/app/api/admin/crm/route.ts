import { NextResponse } from "next/server";
import { getCrmDashboardRuntime } from "@/lib/db/crmRuntime";

export async function GET() {
  try {
    const data = await getCrmDashboardRuntime();
    return NextResponse.json({ ok: true, ...data });
  } catch (err) {
    console.error("GET /api/admin/crm error:", err);
    return NextResponse.json(
      { ok: false, error: "Gagal memuat data CRM." },
      { status: 500 }
    );
  }
}
