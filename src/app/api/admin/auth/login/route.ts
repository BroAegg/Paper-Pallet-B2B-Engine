import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyPasswordPbkdf2 } from "@/lib/auth/crypto";
import { buildAdminCookieOptions, createAdminSessionToken } from "@/lib/auth/session";
import { findAdminUserForLogin } from "@/lib/db/adminRuntime";

const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Input login tidak valid." },
        { status: 400 }
      );
    }

    const user = await findAdminUserForLogin(parsed.data.email);
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Email atau password CEO tidak valid." },
        { status: 401 }
      );
    }

    const valid = await verifyPasswordPbkdf2(
      parsed.data.password,
      user.passwordSalt,
      user.passwordHash
    );
    if (!valid) {
      return NextResponse.json(
        { ok: false, error: "Email atau password CEO tidak valid." },
        { status: 401 }
      );
    }

    const token = await createAdminSessionToken({
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    });

    const isSecure = request.url.startsWith("https://") || process.env.NODE_ENV === "production";
    const response = NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
      },
    });
    response.cookies.set({
      ...buildAdminCookieOptions(isSecure),
      value: token,
    });
    return response;
  } catch (err) {
    console.error("POST /api/admin/auth/login error:", err);
    return NextResponse.json(
      { ok: false, error: "Gagal memproses autentikasi." },
      { status: 500 }
    );
  }
}
