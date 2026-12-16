/**
 * Runtime-safe Admin DB helper (PRIVATE — ONLY call from authenticated /admin/* or /api/admin/*).
 * Tries Cloudflare D1 first and falls back seamlessly to seeded in-memory state in local dev / Vercel preview.
 */

import { getDb } from "./client";
import { DEFAULT_COMPANY_SETTINGS, DEFAULT_PALLET_SKUS } from "./defaults";
import { createRepositories } from "./repositories";
import { WEST_JAVA_SEED_ACCOUNTS } from "./seedData";
import type {
  AccountRow,
  AdminUserRow,
  CompanySettingsRow,
  PalletSkuRow,
  ProposalRow,
} from "./schema";
import { hashPasswordPbkdf2 } from "@/lib/auth/crypto";

interface AdminPreviewStore {
  settings: CompanySettingsRow;
  skus: PalletSkuRow[];
  proposals: ProposalRow[];
  accounts: AccountRow[];
}

const globalForAdmin = globalThis as typeof globalThis & {
  __gmaAdminPreviewStore?: AdminPreviewStore;
};

function getAdminPreviewStore(): AdminPreviewStore {
  if (!globalForAdmin.__gmaAdminPreviewStore) {
    const nowIso = "2026-12-16T10:00:00.000Z";
    globalForAdmin.__gmaAdminPreviewStore = {
      settings: { ...DEFAULT_COMPANY_SETTINGS },
      skus: DEFAULT_PALLET_SKUS.map((s) => ({ ...s })),
      proposals: [],
      accounts: WEST_JAVA_SEED_ACCOUNTS.map((a) => ({
        id: a.id,
        companyName: a.companyName,
        slug: a.slug,
        industry: a.industry,
        westJavaZone: a.westJavaZone,
        industrialEstate: a.industrialEstate,
        tier: a.tier,
        isFastTrackCashflow: a.isFastTrackCashflow,
        eprocPortal: a.eprocPortal,
        eprocStatus: a.eprocStatus,
        estimatedMonthlyVolume: a.estimatedMonthlyVolume,
        primaryRoute: a.primaryRoute,
        internalNotes: a.internalNotes,
        createdAt: nowIso,
        updatedAt: nowIso,
      })),
    };
  }
  return globalForAdmin.__gmaAdminPreviewStore;
}

const DEFAULT_ADMIN_SALT = "a1b2c3d4e5f60718293a4b5c6d7e8f90";

async function getDefaultFallbackAdminUser(): Promise<AdminUserRow> {
  const email = (process.env.ADMIN_SEED_EMAIL ?? "ceo@gunungmakmurabadi.id").toLowerCase().trim();
  const password = process.env.ADMIN_SEED_PASSWORD ?? "GMA-Bandung-2026!";
  const passwordHash = await hashPasswordPbkdf2(password, DEFAULT_ADMIN_SALT);
  const nowIso = "2026-12-16T10:00:00.000Z";
  return {
    id: "admin-ceo-1",
    email,
    displayName: "Ishak Billik (CEO)",
    passwordHash,
    passwordSalt: DEFAULT_ADMIN_SALT,
    role: "CEO",
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export async function findAdminUserForLogin(email: string): Promise<AdminUserRow | null> {
  const normalized = email.toLowerCase().trim();
  try {
    const db = await getDb();
    const repos = createRepositories(db);
    const found = await repos.auth.findAdminByEmail(normalized);
    if (found) return found;
  } catch {
    // Fallback to preview / env CEO account when D1 is not bound
  }

  const fallback = await getDefaultFallbackAdminUser();
  return fallback.email === normalized ? fallback : null;
}

export async function getAdminSettingsRuntime(): Promise<CompanySettingsRow> {
  try {
    const db = await getDb();
    const repos = createRepositories(db);
    return await repos.settings.getAdminSettings();
  } catch {
    return getAdminPreviewStore().settings;
  }
}

export async function saveAdminSettingsRuntime(
  patch: Partial<CompanySettingsRow>
): Promise<{ settings: CompanySettingsRow; persistedTo: "D1" | "PREVIEW_MEMORY" }> {
  try {
    const db = await getDb();
    const repos = createRepositories(db);
    const updated = await repos.settings.upsertAdminSettings(patch);
    return { settings: updated, persistedTo: "D1" };
  } catch {
    const store = getAdminPreviewStore();
    store.settings = {
      ...store.settings,
      ...patch,
      id: 1,
      updatedAt: new Date().toISOString(),
    };
    return { settings: store.settings, persistedTo: "PREVIEW_MEMORY" };
  }
}

export async function listAdminSkusRuntime(): Promise<PalletSkuRow[]> {
  try {
    const db = await getDb();
    const repos = createRepositories(db);
    return await repos.skus.listAdminSkus();
  } catch {
    return getAdminPreviewStore().skus;
  }
}

export async function updateAdminSkuRuntime(
  id: string,
  patch: Partial<PalletSkuRow>
): Promise<{ persistedTo: "D1" | "PREVIEW_MEMORY" }> {
  try {
    const db = await getDb();
    const repos = createRepositories(db);
    await repos.skus.updateSku(id, patch);
    return { persistedTo: "D1" };
  } catch {
    const store = getAdminPreviewStore();
    store.skus = store.skus.map((s) => (s.id === id ? { ...s, ...patch } : s));
    return { persistedTo: "PREVIEW_MEMORY" };
  }
}

export async function listAdminAccountsRuntime(): Promise<AccountRow[]> {
  try {
    const db = await getDb();
    const repos = createRepositories(db);
    const rows = await repos.accounts.listAll();
    if (rows.length > 0) return rows;
  } catch {
    // Fallback
  }
  return getAdminPreviewStore().accounts;
}

export async function listAdminProposalsRuntime(): Promise<ProposalRow[]> {
  try {
    const db = await getDb();
    const repos = createRepositories(db);
    return await repos.proposals.listAllAdmin();
  } catch {
    return getAdminPreviewStore().proposals;
  }
}

export async function saveAdminProposalRuntime(
  row: ProposalRow
): Promise<{ proposal: ProposalRow; persistedTo: "D1" | "PREVIEW_MEMORY" }> {
  try {
    const db = await getDb();
    const repos = createRepositories(db);
    const created = await repos.proposals.create(row);
    return { proposal: created, persistedTo: "D1" };
  } catch {
    const store = getAdminPreviewStore();
    store.proposals.unshift(row);
    return { proposal: row, persistedTo: "PREVIEW_MEMORY" };
  }
}
