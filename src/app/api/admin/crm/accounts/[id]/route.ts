import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getCrmDashboardRuntime,
  updateCrmAccountRuntime,
  updateTrialStageRuntime,
  upsertCommitteeContactRuntime,
} from "@/lib/db/crmRuntime";
import { BUYING_COMMITTEE_ROLES } from "@/lib/crm/multiThreadingHealth";

const patchAccountSchema = z.object({
  accountPatch: z
    .object({
      westJavaZone: z
        .enum([
          "ZONE_1_BANDUNG_RAYA",
          "ZONE_2_PURWAKARTA_SUBANG",
          "ZONE_3_KARAWANG_CIKARANG",
        ])
        .optional(),
      tier: z
        .enum(["TIER_1_AIR_FREIGHT", "TIER_2_SEA_EXPORT", "TIER_3_B2B2B_PARTNER"])
        .optional(),
      isFastTrackCashflow: z.boolean().optional(),
      eprocPortal: z
        .enum(["NONE", "PADI_UMKM", "BIO_FARMA", "KALBE", "ASTRA", "COUPA_ARIBA"])
        .optional(),
      eprocStatus: z
        .enum(["NOT_REGISTERED_YET", "IN_PROGRESS", "REGISTERED", "APPROVED_VENDOR"])
        .optional(),
      internalNotes: z.string().optional(),
    })
    .optional(),
  contactUpdate: z
    .object({
      id: z.string().min(1),
      seatRole: z.enum(BUYING_COMMITTEE_ROLES),
      contactName: z.string(),
      jobTitle: z.string(),
      email: z.string(),
      whatsapp: z.string(),
      isPrimaryContact: z.boolean(),
      engagementStatus: z.enum(["UNIDENTIFIED", "IDENTIFIED", "ENGAGED", "CHAMPION"]),
      touchNow: z.boolean().optional(),
    })
    .optional(),
  trialUpdate: z
    .object({
      trialId: z.string().min(1),
      stage: z.enum([
        "REQUESTED",
        "DELIVERED",
        "TESTED",
        "SIGNED_OFF",
        "BOM_LOCKED",
        "REPEAT_PO",
      ]),
    })
    .optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = patchAccountSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Patch CRM tidak valid." },
        { status: 400 }
      );
    }

    const { accountPatch, contactUpdate, trialUpdate } = parsed.data;

    if (accountPatch && Object.keys(accountPatch).length > 0) {
      await updateCrmAccountRuntime(id, accountPatch);
    }

    if (contactUpdate) {
      const nowIso = new Date().toISOString();
      const dash = await getCrmDashboardRuntime();
      const existingAcc = dash.accounts.find((a) => a.account.id === id);
      const existingSeat = existingAcc?.contacts.find((c) => c.id === contactUpdate.id);

      await upsertCommitteeContactRuntime({
        id: contactUpdate.id,
        accountId: id,
        seatRole: contactUpdate.seatRole,
        contactName: contactUpdate.contactName,
        jobTitle: contactUpdate.jobTitle,
        email: contactUpdate.email,
        whatsapp: contactUpdate.whatsapp,
        isPrimaryContact: contactUpdate.isPrimaryContact,
        engagementStatus: contactUpdate.engagementStatus,
        lastTouchAt: contactUpdate.touchNow
          ? nowIso
          : (existingSeat?.lastTouchAt ??
            (contactUpdate.engagementStatus === "ENGAGED" ||
            contactUpdate.engagementStatus === "CHAMPION"
              ? nowIso
              : null)),
        notes: existingSeat?.notes ?? "",
        createdAt: existingSeat?.createdAt ?? nowIso,
        updatedAt: nowIso,
      });
    }

    if (trialUpdate) {
      await updateTrialStageRuntime(trialUpdate.trialId, trialUpdate.stage);
    }

    const updatedDash = await getCrmDashboardRuntime();
    const updatedAccount = updatedDash.accounts.find((a) => a.account.id === id);

    return NextResponse.json({
      ok: true,
      account: updatedAccount ?? null,
    });
  } catch (err) {
    console.error("PATCH /api/admin/crm/accounts/[id] error:", err);
    return NextResponse.json(
      { ok: false, error: "Gagal memperbarui data akun CRM." },
      { status: 500 }
    );
  }
}
