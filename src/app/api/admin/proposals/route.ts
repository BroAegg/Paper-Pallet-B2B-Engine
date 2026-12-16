import { NextResponse } from "next/server";
import { z } from "zod";
import {
  listAdminProposalsRuntime,
  saveAdminProposalRuntime,
} from "@/lib/db/adminRuntime";
import { calculateIndonesianTax } from "@/lib/calculators/taxCoretaxEngine";
import { evaluateCashflowGuard, type PaymentTermCode } from "@/lib/calculators/cashflowGuard";
import { getAdminSettingsRuntime } from "@/lib/db/adminRuntime";

const createProposalSchema = z.object({
  proposalNumber: z.string().trim().min(5),
  accountId: z.string().nullable().optional(),
  prospectCompany: z.string().trim().min(2, "Nama perusahaan prospek wajib diisi"),
  prospectContact: z.string().trim().min(2, "Nama PIC prospek wajib diisi"),
  prospectEmail: z.string().trim().optional().default(""),
  industry: z.string().trim().min(2),
  materialGrade: z.enum(["GRADE_A_ECO", "GRADE_B_NEW_MILL"]),
  coatingOption: z.enum(["STANDARD_KRAFT", "PE_WATER_SPLASH", "CORNER_PROTECTOR"]),
  taxMode: z.enum(["NON_PKP", "PKP_CORETAX_04"]),
  paymentTerm: z.enum([
    "DP50_COD50",
    "DP60_COD40",
    "NET_14",
    "DISCOUNT_2_10_NET_30",
    "NET_30",
    "NET_60",
    "PADI_UMKM",
  ]),
  existingOpenReceivablesIdr: z.number().min(0).optional().default(0),
  lines: z
    .array(
      z.object({
        skuCode: z.string().min(1),
        description: z.string().min(1),
        dimensionsMm: z.string().min(1),
        qty: z.number().int().positive(),
        unitPriceIdr: z.number().int().positive(),
        unitHppIdr: z.number().int().positive(),
        leadTimeWorkdays: z.string().default("5–7 hari kerja"),
      })
    )
    .min(1),
  roiSnapshotJson: z.string().nullable().optional(),
  validUntil: z.string().min(4),
});

export async function GET() {
  const proposals = await listAdminProposalsRuntime();
  return NextResponse.json({ ok: true, proposals });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createProposalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Data proposal tidak valid." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const settings = await getAdminSettingsRuntime();

    // Server-side authoritative tax & cashflow recalculation
    const tax = calculateIndonesianTax(
      d.lines.map((l) => ({ qty: l.qty, unitPriceIdr: l.unitPriceIdr })),
      d.taxMode
    );
    const totalHppIdr = d.lines.reduce((sum, l) => sum + l.qty * l.unitHppIdr, 0);
    const cashflow = evaluateCashflowGuard({
      subtotalSellIdr: tax.subtotalIdr,
      grandTotalIdr: tax.grandTotalIdr,
      totalHppIdr,
      paymentTerm: d.paymentTerm as PaymentTermCode,
      workingCapitalLimitIdr: settings.workingCapitalLimitIdr,
      existingOpenReceivablesIdr: d.existingOpenReceivablesIdr,
    });

    const publicLines = d.lines.map((l) => ({
      skuCode: l.skuCode,
      description: l.description,
      dimensionsMm: l.dimensionsMm,
      qty: l.qty,
      unitPriceIdr: l.unitPriceIdr,
      lineTotalIdr: l.qty * l.unitPriceIdr,
      leadTimeWorkdays: l.leadTimeWorkdays,
    }));

    const internalCosting = {
      totalHppIdr,
      linesHpp: d.lines.map((l) => ({
        skuCode: l.skuCode,
        qty: l.qty,
        unitHppIdr: l.unitHppIdr,
        totalHppIdr: l.qty * l.unitHppIdr,
      })),
      grossProfitIdr: cashflow.grossProfitIdr,
      netMarginPct: cashflow.netMarginPct,
      dpToCogsCoveragePct: cashflow.dpToCogsCoveragePct,
      legacyKickbackCostIdr: cashflow.legacyKickbackCostIdr,
      riskLevel: cashflow.riskLevel,
    };

    const nowIso = new Date().toISOString();
    const saved = await saveAdminProposalRuntime({
      id: `prop-${crypto.randomUUID()}`,
      proposalNumber: d.proposalNumber,
      accountId: d.accountId ?? null,
      prospectCompany: d.prospectCompany,
      prospectContact: d.prospectContact,
      prospectEmail: d.prospectEmail,
      industry: d.industry,
      materialGrade: d.materialGrade,
      coatingOption: d.coatingOption,
      lineItemsJson: JSON.stringify(publicLines),
      internalCostingJson: JSON.stringify(internalCosting),
      taxMode: d.taxMode,
      subtotalIdr: tax.subtotalIdr,
      dppNilaiLainIdr: tax.dppNilaiLainIdr,
      ppnIdr: tax.ppnIdr,
      grandTotalIdr: tax.grandTotalIdr,
      paymentTerm: d.paymentTerm,
      cashflowExposureIdr: cashflow.projectedTotalExposureIdr,
      cashflowWarningTriggered: cashflow.exceedsLimit,
      roiSnapshotJson: d.roiSnapshotJson ?? null,
      status: "DRAFT",
      validUntil: d.validUntil,
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    return NextResponse.json({
      ok: true,
      proposal: saved.proposal,
      persistedTo: saved.persistedTo,
      tax,
      cashflow,
    });
  } catch (err) {
    console.error("POST /api/admin/proposals error:", err);
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan proposal." },
      { status: 500 }
    );
  }
}
