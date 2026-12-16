import { NextResponse } from "next/server";
import { z } from "zod";
import { persistTrialRequest } from "@/lib/db/runtime";

const trialRequestSchema = z.object({
  companyName: z.string().trim().min(2, "Nama perusahaan wajib diisi"),
  contactName: z.string().trim().min(2, "Nama PIC wajib diisi"),
  contactRole: z.string().trim().min(2, "Jabatan wajib diisi"),
  email: z.string().trim().email("Format email tidak valid"),
  whatsapp: z.string().trim().min(8, "Nomor WhatsApp aktif wajib diisi"),
  westJavaZone: z.enum([
    "ZONE_1_BANDUNG_RAYA",
    "ZONE_2_PURWAKARTA_SUBANG",
    "ZONE_3_KARAWANG_CIKARANG",
  ]),
  trialType: z.enum(["FREE_1_UNIT", "PAID_5_UNIT_CREDITED"]),
  skuCode: z.string().trim().min(2),
  customDimensions: z.string().trim().optional().default(""),
  cargoWeightKg: z.number().positive().max(5000),
  forkliftType: z.string().trim().min(2),
  notes: z.string().trim().optional().default(""),
  uupdpConsent: z.literal(true, {
    errorMap: () => ({
      message: "Persetujuan eksplisit UU PDP No. 27/2022 wajib dicentang.",
    }),
  }),
  consentTextVersion: z.string().trim().default("UUPDP-2026-v1"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = trialRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Validasi formulir gagal.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const nowIso = new Date().toISOString();
    const id = `trial-${crypto.randomUUID()}`;

    const saved = await persistTrialRequest({
      id,
      accountId: null,
      companyName: d.companyName,
      contactName: d.contactName,
      contactRole: d.contactRole,
      email: d.email,
      whatsapp: d.whatsapp,
      westJavaZone: d.westJavaZone,
      trialType: d.trialType,
      stage: "REQUESTED",
      skuCode: d.skuCode,
      customDimensions: d.customDimensions,
      cargoWeightKg: d.cargoWeightKg,
      forkliftType: d.forkliftType,
      notes: d.notes,
      uupdpConsent: true,
      consentTimestamp: nowIso,
      consentTextVersion: d.consentTextVersion,
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    return NextResponse.json({
      ok: true,
      id: saved.id,
      persistedTo: saved.persistedTo,
      consentTimestamp: nowIso,
    });
  } catch (err) {
    console.error("POST /api/leads/trial error:", err);
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan pengajuan uji beban." },
      { status: 500 }
    );
  }
}
