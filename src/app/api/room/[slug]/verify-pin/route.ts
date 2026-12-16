import { NextResponse } from "next/server";
import { z } from "zod";
import { getDsrRoomRecordBySlug } from "@/lib/db/crmRuntime";
import {
  createDsrUnlockToken,
  dsrCookieName,
  DSR_UNLOCK_TTL_SECONDS,
  hashDsrPin,
  verifyDsrPinHash,
} from "@/lib/auth/dsrSession";

const verifyPinSchema = z.object({
  pin: z.string().trim().min(4, "Masukkan PIN 6 digit yang diberikan").max(12),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body = await request.json();
    const parsed = verifyPinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Format PIN tidak valid." },
        { status: 400 }
      );
    }

    const found = await getDsrRoomRecordBySlug(slug);
    if (!found || !found.dsr.isActive) {
      return NextResponse.json(
        { ok: false, error: "Digital Sales Room tidak ditemukan atau sudah dinonaktifkan." },
        { status: 404 }
      );
    }

    // Compute expected hash from stored pinHash OR preview seed pinCodeAdmin
    const expectedHash =
      found.dsr.pinHash ??
      (found.dsr.pinCodeAdmin ? await hashDsrPin(found.dsr.slug, found.dsr.pinCodeAdmin) : null);

    const valid = await verifyDsrPinHash(found.dsr.slug, parsed.data.pin, expectedHash);
    if (!valid) {
      return NextResponse.json(
        { ok: false, error: "PIN akses tidak cocok. Silakan periksa kembali PIN dari CV Gunung Makmur Abadi." },
        { status: 401 }
      );
    }

    const token = await createDsrUnlockToken(found.dsr.slug);
    const isSecure = request.url.startsWith("https://") || process.env.NODE_ENV === "production";

    const response = NextResponse.json({ ok: true });
    response.cookies.set({
      name: dsrCookieName(found.dsr.slug),
      value: token,
      httpOnly: true,
      sameSite: "lax",
      secure: isSecure,
      path: "/",
      maxAge: DSR_UNLOCK_TTL_SECONDS,
    });
    return response;
  } catch (err) {
    console.error("POST /api/room/[slug]/verify-pin error:", err);
    return NextResponse.json(
      { ok: false, error: "Gagal memverifikasi PIN." },
      { status: 500 }
    );
  }
}
