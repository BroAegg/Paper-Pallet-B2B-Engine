import { NextResponse } from "next/server";
import { z } from "zod";
import { persistRoiLead } from "@/lib/db/runtime";

const roiLeadSchema = z.object({
  companyName: z.string().trim().min(2, "Nama perusahaan wajib diisi"),
  contactName: z.string().trim().min(2, "Nama kontak wajib diisi"),
  contactRole: z.string().trim().min(2, "Jabatan wajib diisi"),
  email: z.string().trim().email("Format email korporat tidak valid"),
  whatsapp: z.string().trim().optional().default(""),
  industry: z.string().trim().optional().default("Manufacturing / Export"),
  transportMode: z.enum(["AIR_FREIGHT", "SEA_FCL_40FT"]),
  routeCode: z.string().trim().min(2),
  monthlyVolume: z.number().int().positive(),
  annualSavingsIdr: z.number(),
  annualCo2SavedKg: z.number(),
  roiSnapshotJson: z.string().min(2),
  uupdpConsent: z.literal(true, {
    errorMap: () => ({
      message: "Persetujuan eksplisit UU PDP No. 27/2022 wajib dicentang sebelum mengunduh PDF.",
    }),
  }),
  consentTextVersion: z.string().trim().default("UUPDP-2026-v1"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = roiLeadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Validasi formulir gagal.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const nowIso = new Date().toISOString();
    const id = `roi-${crypto.randomUUID()}`;

    const saved = await persistRoiLead({
      id,
      accountId: null,
      companyName: data.companyName,
      contactName: data.contactName,
      contactRole: data.contactRole,
      email: data.email,
      whatsapp: data.whatsapp,
      industry: data.industry,
      transportMode: data.transportMode,
      routeCode: data.routeCode,
      monthlyVolume: data.monthlyVolume,
      annualSavingsIdr: Math.round(data.annualSavingsIdr),
      annualCo2SavedKg: Number(data.annualCo2SavedKg.toFixed(2)),
      roiSnapshotJson: data.roiSnapshotJson,
      uupdpConsent: true,
      consentTimestamp: nowIso,
      consentTextVersion: data.consentTextVersion,
      createdAt: nowIso,
    });

    return NextResponse.json({
      ok: true,
      id: saved.id,
      persistedTo: saved.persistedTo,
      consentTimestamp: nowIso,
      consentTextVersion: data.consentTextVersion,
    });
  } catch (err) {
    console.error("POST /api/leads/roi-brief error:", err);
    return NextResponse.json(
      { ok: false, error: "Terjadi kesalahan saat menyimpan data ROI." },
      { status: 500 }
    );
  }
}
