import { NextResponse } from "next/server";
import { z } from "zod";
import { generateOrUpdateDsrRuntime } from "@/lib/db/crmRuntime";

const dsrRequestSchema = z.object({
  accountId: z.string().min(1),
  proposalId: z.string().nullable().optional(),
  pinRequired: z.boolean().default(true),
  regeneratePin: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = dsrRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Input DSR tidak valid." },
        { status: 400 }
      );
    }

    const result = await generateOrUpdateDsrRuntime(parsed.data);
    return NextResponse.json({
      ok: true,
      dsr: result.dsr,
      persistedTo: result.persistedTo,
      publicUrlPath: `/room/${result.dsr.slug}`,
    });
  } catch (err) {
    console.error("POST /api/admin/crm/dsr error:", err);
    return NextResponse.json(
      { ok: false, error: "Gagal menerbitkan Digital Sales Room." },
      { status: 500 }
    );
  }
}
