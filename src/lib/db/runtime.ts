/**
 * Runtime-safe DB helper supporting Cloudflare D1 in production/Wrangler
 * AND graceful fallback to CV Gunung Makmur Abadi defaults + in-memory preview storage
 * when running `next dev`, static generation, or Vercel preview without a D1 binding.
 */

import { getDb } from "./client";
import {
  DEFAULT_COMPANY_SETTINGS,
  DEFAULT_PALLET_SKUS,
  toPublicCompanySettings,
  toPublicPalletSku,
  type PublicCompanySettings,
  type PublicPalletSku,
} from "./defaults";
import { createRepositories } from "./repositories";
import type { RoiLeadRow, TrialRow } from "./schema";

interface PreviewMemoryStore {
  roiLeads: RoiLeadRow[];
  trials: TrialRow[];
}

const globalForPreview = globalThis as typeof globalThis & {
  __gmaPreviewStore?: PreviewMemoryStore;
};

function getPreviewStore(): PreviewMemoryStore {
  if (!globalForPreview.__gmaPreviewStore) {
    globalForPreview.__gmaPreviewStore = {
      roiLeads: [],
      trials: [],
    };
  }
  return globalForPreview.__gmaPreviewStore;
}

export async function getPublicRuntimeData(): Promise<{
  settings: PublicCompanySettings;
  skus: PublicPalletSku[];
}> {
  try {
    const db = await getDb();
    const repos = createRepositories(db);
    const [settings, skus] = await Promise.all([
      repos.settings.getPublicSettings(),
      repos.skus.listPublicSkus(),
    ]);
    return { settings, skus };
  } catch {
    return {
      settings: toPublicCompanySettings(DEFAULT_COMPANY_SETTINGS),
      skus: DEFAULT_PALLET_SKUS.filter((s) => s.isActive).map(toPublicPalletSku),
    };
  }
}

export async function persistRoiLead(
  row: RoiLeadRow
): Promise<{ ok: true; persistedTo: "D1" | "PREVIEW_MEMORY"; id: string }> {
  try {
    const db = await getDb();
    const repos = createRepositories(db);
    await repos.roiLeads.create(row);
    return { ok: true, persistedTo: "D1", id: row.id };
  } catch {
    getPreviewStore().roiLeads.unshift(row);
    return { ok: true, persistedTo: "PREVIEW_MEMORY", id: row.id };
  }
}

export async function persistTrialRequest(
  row: TrialRow
): Promise<{ ok: true; persistedTo: "D1" | "PREVIEW_MEMORY"; id: string }> {
  try {
    const db = await getDb();
    const repos = createRepositories(db);
    await repos.trials.create(row);
    return { ok: true, persistedTo: "D1", id: row.id };
  } catch {
    getPreviewStore().trials.unshift(row);
    return { ok: true, persistedTo: "PREVIEW_MEMORY", id: row.id };
  }
}

export function buildWhatsAppHref(rawNumber: string, message: string): string {
  const digits = rawNumber.replace(/[^\d]/g, "");
  const cleanPhone = digits.length >= 10 && !digits.startsWith("62800000") ? digits : "";
  const encoded = encodeURIComponent(message);
  if (!cleanPhone) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${cleanPhone}?text=${encoded}`;
}
