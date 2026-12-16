import { NextResponse } from "next/server";
import { z } from "zod";
import { createCrmAccountRuntime } from "@/lib/db/crmRuntime";
import { BUYING_COMMITTEE_ROLES } from "@/lib/crm/multiThreadingHealth";

const createAccountSchema = z.object({
  companyName: z.string().trim().min(2, "Nama perusahaan wajib diisi"),
  industry: z.string().trim().min(2).default("Manufacturing / Export"),
  westJavaZone: z.enum([
    "ZONE_1_BANDUNG_RAYA",
    "ZONE_2_PURWAKARTA_SUBANG",
    "ZONE_3_KARAWANG_CIKARANG",
  ]),
  industrialEstate: z.string().trim().default("Bandung Raya"),
  tier: z.enum(["TIER_1_AIR_FREIGHT", "TIER_2_SEA_EXPORT", "TIER_3_B2B2B_PARTNER"]),
  isFastTrackCashflow: z.boolean().default(false),
  eprocPortal: z
    .enum(["NONE", "PADI_UMKM", "BIO_FARMA", "KALBE", "ASTRA", "COUPA_ARIBA"])
    .default("NONE"),
  estimatedMonthlyVolume: z.number().int().positive().default(100),
  primaryRoute: z.string().trim().default("EU_ROTTERDAM"),
  internalNotes: z.string().trim().default(""),
  initialContact: z
    .object({
      seatRole: z.enum(BUYING_COMMITTEE_ROLES),
      contactName: z.string().trim().min(1),
      jobTitle: z.string().trim().default(""),
      email: z.string().trim().default(""),
      whatsapp: z.string().trim().default(""),
    })
    .optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createAccountSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Data akun tidak valid." },
        { status: 400 }
      );
    }

    const created = await createCrmAccountRuntime(parsed.data);
    return NextResponse.json({
      ok: true,
      account: created.account,
      persistedTo: created.persistedTo,
    });
  } catch (err) {
    console.error("POST /api/admin/crm/accounts error:", err);
    return NextResponse.json(
      { ok: false, error: "Gagal menambahkan akun target CRM." },
      { status: 500 }
    );
  }
}
