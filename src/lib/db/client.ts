import { drizzle, type DrizzleD1Database } from "drizzle-orm/d1";
import * as schema from "./schema";

export type AppDatabase = DrizzleD1Database<typeof schema>;

/**
 * Returns a Drizzle client bound to the Cloudflare D1 `DB` binding.
 * Kept isolated behind `src/lib/db/repositories/` so Postgres/Supabase Pro
 * can replace D1 in the future without touching domain or UI code.
 */
export function getDbFromBinding(d1: D1Database): AppDatabase {
  return drizzle(d1, { schema });
}

export async function getDb(): Promise<AppDatabase> {
  if (process.env.NEXT_PHASE === "phase-production-build") {
    throw new Error("Skipping Cloudflare D1 binding during static production build.");
  }

  const { getCloudflareContext } = await import("@opennextjs/cloudflare");
  const { env } = await getCloudflareContext({ async: true });
  const typedEnv = env as unknown as CloudflareEnv;
  if (!typedEnv?.DB) {
    throw new Error(
      "Cloudflare D1 binding `DB` is not configured. Check wrangler.jsonc and run via OpenNext / Wrangler."
    );
  }
  return getDbFromBinding(typedEnv.DB);
}
