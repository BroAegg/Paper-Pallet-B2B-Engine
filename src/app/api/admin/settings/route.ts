import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getAdminSettingsRuntime,
  listAdminSkusRuntime,
  saveAdminSettingsRuntime,
  updateAdminSkuRuntime,
} from "@/lib/db/adminRuntime";

const settingsPatchSchema = z.object({
  legalName: z.string().trim().min(2).optional(),
  brandName: z.string().trim().min(2).optional(),
  ownerName: z.string().trim().min(2).optional(),
  taxModeDefault: z.enum(["NON_PKP", "PKP_CORETAX_04"]).optional(),
  factoryAddress: z.string().trim().optional(),
  showExactAddress: z.boolean().optional(),
  publicLocationLabel: z.string().trim().min(5).optional(),
  whatsappNumber: z.string().trim().min(5).optional(),
  corporateEmail: z.string().trim().min(5).optional(),
  siteDomain: z.string().trim().min(3).optional(),
  workingCapitalLimitIdr: z.number().int().min(500_000).optional(),
  defaultPaymentTerm: z
    .enum([
      "DP50_COD50",
      "DP60_COD40",
      "NET_14",
      "DISCOUNT_2_10_NET_30",
      "NET_30",
      "NET_60",
      "PADI_UMKM",
    ])
    .optional(),
  gradeBHppSurchargeIdr: z.number().int().min(0).optional(),
  gradeBSellSurchargeIdr: z.number().int().min(0).optional(),
  peCoatingHppSurchargeIdr: z.number().int().min(0).optional(),
  peCoatingSellSurchargeIdr: z.number().int().min(0).optional(),
  customCadHppPerM2Idr: z.number().int().min(10_000).optional(),
  customCadSellPerM2Idr: z.number().int().min(10_000).optional(),
  documentsJson: z.string().optional(),
  skus: z
    .array(
      z.object({
        id: z.string().min(1),
        moq: z.number().int().positive(),
        hppGradeAIdr: z.number().int().positive(),
        priceMoqIdr: z.number().int().positive(),
        priceTier100Idr: z.number().int().positive(),
        priceTier300Idr: z.number().int().positive(),
      })
    )
    .optional(),
});

export async function GET() {
  const [settings, skus] = await Promise.all([
    getAdminSettingsRuntime(),
    listAdminSkusRuntime(),
  ]);
  return NextResponse.json({ ok: true, settings, skus });
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const parsed = settingsPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Input settings tidak valid." },
        { status: 400 }
      );
    }

    const { skus: skuUpdates, ...settingsPatch } = parsed.data;
    const saved = await saveAdminSettingsRuntime(settingsPatch);

    if (skuUpdates && skuUpdates.length > 0) {
      for (const s of skuUpdates) {
        await updateAdminSkuRuntime(s.id, {
          moq: s.moq,
          hppGradeAIdr: s.hppGradeAIdr,
          priceMoqIdr: s.priceMoqIdr,
          priceTier100Idr: s.priceTier100Idr,
          priceTier300Idr: s.priceTier300Idr,
        });
      }
    }

    const updatedSkus = await listAdminSkusRuntime();
    return NextResponse.json({
      ok: true,
      settings: saved.settings,
      skus: updatedSkus,
      persistedTo: saved.persistedTo,
    });
  } catch (err) {
    console.error("PUT /api/admin/settings error:", err);
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan pengaturan pabrik." },
      { status: 500 }
    );
  }
}
