/**
 * Runtime-safe Multi-Threading CRM & Digital Sales Room Data Layer.
 * Tries Cloudflare D1 first and falls back smoothly to seeded in-memory state in local dev / Vercel preview.
 * STRICTLY isolates public Digital Sales Room projections from private HPP, Margin, Cashflow Guard, and CRM notes.
 */

import { getDb } from "./client";
import {
  DEFAULT_COMPANY_SETTINGS,
  DEFAULT_DOCUMENT_SLOTS,
  toPublicCompanySettings,
  type DocumentProofSlot,
  type PublicCompanySettings,
} from "./defaults";
import { createRepositories } from "./repositories";
import { WEST_JAVA_SEED_ACCOUNTS } from "./seedData";
import {
  getAdminSettingsRuntime,
  listAdminProposalsRuntime,
} from "./adminRuntime";
import type {
  AccountRow,
  BuyingCommitteeContactRow,
  DigitalSalesRoomRow,
  ProposalRow,
  RoiLeadRow,
  TrialRow,
} from "./schema";
import {
  BUYING_COMMITTEE_ROLES,
  evaluateMultiThreadingHealth,
  type BuyingCommitteeRole,
  type EngagementStatus,
  type MultiThreadingHealthResult,
} from "@/lib/crm/multiThreadingHealth";
import { generateSixDigitPin, hashDsrPin } from "@/lib/auth/dsrSession";
import {
  calculateAirFreightTco,
  calculateSeaFcl40ftTco,
  EXPORT_ROUTES,
  type ExportRouteCode,
} from "@/lib/calculators/tcoEngine";
import { calculateScope3Carbon } from "@/lib/calculators/carbonEngine";
import { calculateIndonesianTax, type TaxMode } from "@/lib/calculators/taxCoretaxEngine";
import type {
  Proposal10PagePayload,
  ProposalCommercialLine,
  ProposalRoiAttachment,
} from "@/lib/pdf/proposal10PagePdf";
import type { CoatingOption, PaymentTermCode } from "@/lib/calculators/cashflowGuard";
import type { PaperMaterialGrade } from "@/lib/calculators/carbonEngine";

interface CrmPreviewStore {
  accounts: AccountRow[];
  contacts: BuyingCommitteeContactRow[];
  trials: TrialRow[];
  dsrs: DigitalSalesRoomRow[];
  roiLeads: RoiLeadRow[];
}

const globalForCrm = globalThis as typeof globalThis & {
  __gmaCrmPreviewStore?: CrmPreviewStore;
  __gmaPreviewStore?: { roiLeads: RoiLeadRow[]; trials: TrialRow[] };
};

function daysAgoIso(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString();
}

function buildInitialCrmPreviewStore(): CrmPreviewStore {
  const accounts: AccountRow[] = [];
  const contacts: BuyingCommitteeContactRow[] = [];
  const trials: TrialRow[] = [];
  const dsrs: DigitalSalesRoomRow[] = [];

  for (const acc of WEST_JAVA_SEED_ACCOUNTS) {
    accounts.push({
      id: acc.id,
      companyName: acc.companyName,
      slug: acc.slug,
      industry: acc.industry,
      westJavaZone: acc.westJavaZone,
      industrialEstate: acc.industrialEstate,
      tier: acc.tier,
      isFastTrackCashflow: acc.isFastTrackCashflow,
      eprocPortal: acc.eprocPortal,
      eprocStatus: acc.eprocStatus,
      estimatedMonthlyVolume: acc.estimatedMonthlyVolume,
      primaryRoute: acc.primaryRoute,
      internalNotes: acc.internalNotes,
      createdAt: daysAgoIso(30),
      updatedAt: daysAgoIso(1),
    });

    for (const role of BUYING_COMMITTEE_ROLES) {
      const seat = acc.engagedSeats.find((s) => s.role === role);
      contacts.push({
        id: `${acc.id}-seat-${role.toLowerCase()}`,
        accountId: acc.id,
        seatRole: role,
        contactName: seat?.name ?? "",
        jobTitle: seat?.title ?? "",
        email: seat ? `${role.toLowerCase()}@${acc.slug}.example.id` : "",
        whatsapp: seat ? "+62 811-0000-0000" : "",
        isPrimaryContact: Boolean(seat?.isPrimary),
        engagementStatus: seat?.status ?? "UNIDENTIFIED",
        lastTouchAt:
          seat?.lastTouchDaysAgo !== undefined ? daysAgoIso(seat.lastTouchDaysAgo) : null,
        notes: "",
        createdAt: daysAgoIso(30),
        updatedAt: daysAgoIso(1),
      });
    }

    if (acc.trial) {
      const primary = acc.engagedSeats.find((s) => s.isPrimary) ?? acc.engagedSeats[0];
      trials.push({
        id: `trial-${acc.id}`,
        accountId: acc.id,
        companyName: acc.companyName,
        contactName: primary?.name ?? "Kontak QA [Sample]",
        contactRole: primary?.title ?? "QA/Warehouse",
        email: `qa@${acc.slug}.example.id`,
        whatsapp: "+62 811-0000-0000",
        westJavaZone: acc.westJavaZone,
        trialType: acc.trial.type,
        stage: acc.trial.stage,
        skuCode: acc.trial.skuCode,
        customDimensions: "",
        cargoWeightKg: 450,
        forkliftType: "4-Way Forklift & Hand Pallet Jack",
        notes: "Seeded sample trial record",
        uupdpConsent: true,
        consentTimestamp: daysAgoIso(10),
        consentTextVersion: "UUPDP-2026-v1",
        createdAt: daysAgoIso(10),
        updatedAt: daysAgoIso(2),
      });
    }

    if (acc.id === "acc-01" || acc.id === "acc-02" || acc.id === "acc-04") {
      const pinCode = acc.id === "acc-01" ? "260101" : acc.id === "acc-02" ? "260102" : "260104";
      dsrs.push({
        id: `dsr-${acc.id}`,
        accountId: acc.id,
        proposalId: null,
        slug: acc.slug,
        isActive: true,
        pinRequired: true,
        pinHash: null, // Computed dynamically via hashDsrPin on verification if null in preview
        pinCodeAdmin: pinCode,
        customRoiJson: null,
        welcomeMessageId: `Ruang Penawaran & Analisis Cost-Down Khusus untuk ${acc.companyName}.`,
        welcomeMessageEn: `Dedicated Cost-Down & Engineering Proposal Room for ${acc.companyName}.`,
        viewCount: 0,
        lastViewedAt: null,
        createdAt: daysAgoIso(5),
        updatedAt: daysAgoIso(1),
      });
    }
  }

  return { accounts, contacts, trials, dsrs, roiLeads: [] };
}

function getCrmPreviewStore(): CrmPreviewStore {
  if (!globalForCrm.__gmaCrmPreviewStore) {
    globalForCrm.__gmaCrmPreviewStore = buildInitialCrmPreviewStore();
  }
  return globalForCrm.__gmaCrmPreviewStore;
}

export interface EnrichedCrmAccount {
  account: AccountRow;
  contacts: BuyingCommitteeContactRow[];
  health: MultiThreadingHealthResult;
  trial: TrialRow | null;
  dsr: DigitalSalesRoomRow | null;
  proposalsCount: number;
}

export async function getCrmDashboardRuntime(): Promise<{
  accounts: EnrichedCrmAccount[];
  roiLeads: RoiLeadRow[];
  unlinkedTrials: TrialRow[];
  proposals: ProposalRow[];
}> {
  let accountRows: AccountRow[] = [];
  let contactRows: BuyingCommitteeContactRow[] = [];
  let trialRows: TrialRow[] = [];
  let dsrRows: DigitalSalesRoomRow[] = [];
  let roiLeadRows: RoiLeadRow[] = [];
  const proposalRows = await listAdminProposalsRuntime();

  try {
    const db = await getDb();
    const repos = createRepositories(db);
    [accountRows, contactRows, trialRows, dsrRows, roiLeadRows] = await Promise.all([
      repos.accounts.listAll(),
      repos.accounts.listAllContacts(),
      repos.trials.listAll(),
      repos.dsr.listAllAdmin(),
      repos.roiLeads.listAll(),
    ]);
  } catch {
    const store = getCrmPreviewStore();
    accountRows = store.accounts;
    contactRows = store.contacts;
    const publicPreview = globalForCrm.__gmaPreviewStore;
    trialRows = [...(publicPreview?.trials ?? []), ...store.trials];
    dsrRows = store.dsrs;
    roiLeadRows = [...(publicPreview?.roiLeads ?? []), ...store.roiLeads];
  }

  const enriched: EnrichedCrmAccount[] = accountRows.map((acc) => {
    const accContacts = contactRows.filter((c) => c.accountId === acc.id);
    const health = evaluateMultiThreadingHealth(
      accContacts.map((c) => ({
        seatRole: c.seatRole as BuyingCommitteeRole,
        engagementStatus: c.engagementStatus as EngagementStatus,
        isPrimaryContact: c.isPrimaryContact,
        lastTouchAt: c.lastTouchAt,
      }))
    );
    const trial = trialRows.find((t) => t.accountId === acc.id) ?? null;
    const dsr = dsrRows.find((d) => d.accountId === acc.id) ?? null;
    const proposalsCount = proposalRows.filter(
      (p) => p.accountId === acc.id || p.prospectCompany === acc.companyName
    ).length;

    return {
      account: acc,
      contacts: accContacts,
      health,
      trial,
      dsr,
      proposalsCount,
    };
  });

  const unlinkedTrials = trialRows.filter((t) => !t.accountId);
  return {
    accounts: enriched,
    roiLeads: roiLeadRows,
    unlinkedTrials,
    proposals: proposalRows,
  };
}

export function slugifyCompanyName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\[sample\]/gi, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

export async function createCrmAccountRuntime(input: {
  companyName: string;
  industry: string;
  westJavaZone: string;
  industrialEstate: string;
  tier: string;
  isFastTrackCashflow: boolean;
  eprocPortal: string;
  estimatedMonthlyVolume: number;
  primaryRoute: string;
  internalNotes: string;
  initialContact?: {
    seatRole: BuyingCommitteeRole;
    contactName: string;
    jobTitle: string;
    email: string;
    whatsapp: string;
  };
}): Promise<{ account: AccountRow; persistedTo: "D1" | "PREVIEW_MEMORY" }> {
  const nowIso = new Date().toISOString();
  const id = `acc-${crypto.randomUUID().slice(0, 8)}`;
  const slug = `${slugifyCompanyName(input.companyName)}-${id.slice(-4)}`;
  const row: AccountRow = {
    id,
    companyName: input.companyName,
    slug,
    industry: input.industry,
    westJavaZone: input.westJavaZone,
    industrialEstate: input.industrialEstate,
    tier: input.tier,
    isFastTrackCashflow: input.isFastTrackCashflow,
    eprocPortal: input.eprocPortal,
    eprocStatus: "NOT_REGISTERED_YET",
    estimatedMonthlyVolume: input.estimatedMonthlyVolume,
    primaryRoute: input.primaryRoute,
    internalNotes: input.internalNotes,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const seats: BuyingCommitteeContactRow[] = BUYING_COMMITTEE_ROLES.map((role) => {
    const matchesInitial = input.initialContact && input.initialContact.seatRole === role;
    return {
      id: `${id}-seat-${role.toLowerCase()}`,
      accountId: id,
      seatRole: role,
      contactName: matchesInitial ? input.initialContact!.contactName : "",
      jobTitle: matchesInitial ? input.initialContact!.jobTitle : "",
      email: matchesInitial ? input.initialContact!.email : "",
      whatsapp: matchesInitial ? input.initialContact!.whatsapp : "",
      isPrimaryContact: Boolean(matchesInitial),
      engagementStatus: matchesInitial ? "ENGAGED" : "UNIDENTIFIED",
      lastTouchAt: matchesInitial ? nowIso : null,
      notes: "",
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  });

  try {
    const db = await getDb();
    const repos = createRepositories(db);
    await repos.accounts.create(row);
    for (const s of seats) {
      await repos.accounts.upsertContact(s);
    }
    return { account: row, persistedTo: "D1" };
  } catch {
    const store = getCrmPreviewStore();
    store.accounts.unshift(row);
    store.contacts.push(...seats);
    return { account: row, persistedTo: "PREVIEW_MEMORY" };
  }
}

export async function updateCrmAccountRuntime(
  accountId: string,
  patch: Partial<AccountRow>
): Promise<void> {
  const nowIso = new Date().toISOString();
  try {
    const db = await getDb();
    const repos = createRepositories(db);
    await repos.accounts.update(accountId, patch);
  } catch {
    const store = getCrmPreviewStore();
    store.accounts = store.accounts.map((a) =>
      a.id === accountId ? { ...a, ...patch, updatedAt: nowIso } : a
    );
  }
}

export async function upsertCommitteeContactRuntime(
  contact: BuyingCommitteeContactRow
): Promise<void> {
  const nowIso = new Date().toISOString();
  const updated = { ...contact, updatedAt: nowIso };
  try {
    const db = await getDb();
    const repos = createRepositories(db);
    await repos.accounts.upsertContact(updated);
  } catch {
    const store = getCrmPreviewStore();
    const idx = store.contacts.findIndex((c) => c.id === contact.id);
    if (idx >= 0) {
      store.contacts[idx] = updated;
    } else {
      store.contacts.push(updated);
    }
  }
}

export async function updateTrialStageRuntime(
  trialId: string,
  stage: string
): Promise<void> {
  const nowIso = new Date().toISOString();
  try {
    const db = await getDb();
    const repos = createRepositories(db);
    await repos.trials.updateStage(trialId, stage);
  } catch {
    const store = getCrmPreviewStore();
    store.trials = store.trials.map((t) =>
      t.id === trialId ? { ...t, stage, updatedAt: nowIso } : t
    );
    if (globalForCrm.__gmaPreviewStore) {
      globalForCrm.__gmaPreviewStore.trials = globalForCrm.__gmaPreviewStore.trials.map((t) =>
        t.id === trialId ? { ...t, stage, updatedAt: nowIso } : t
      );
    }
  }
}

export async function generateOrUpdateDsrRuntime(input: {
  accountId: string;
  proposalId?: string | null;
  pinRequired: boolean;
  regeneratePin?: boolean;
  isActive?: boolean;
}): Promise<{ dsr: DigitalSalesRoomRow; persistedTo: "D1" | "PREVIEW_MEMORY" }> {
  const dashboard = await getCrmDashboardRuntime();
  const entry = dashboard.accounts.find((e) => e.account.id === input.accountId);
  if (!entry) {
    throw new Error("CRM Account tidak ditemukan.");
  }

  const acc = entry.account;
  const existing = entry.dsr;
  const nowIso = new Date().toISOString();

  const pinCode =
    !existing?.pinCodeAdmin || input.regeneratePin
      ? generateSixDigitPin()
      : existing.pinCodeAdmin;
  const pinHash = await hashDsrPin(acc.slug, pinCode);

  const dsrRow: DigitalSalesRoomRow = {
    id: existing?.id ?? `dsr-${acc.id}`,
    accountId: acc.id,
    proposalId: input.proposalId !== undefined ? input.proposalId : (existing?.proposalId ?? null),
    slug: existing?.slug ?? acc.slug,
    isActive: input.isActive ?? true,
    pinRequired: input.pinRequired,
    pinHash,
    pinCodeAdmin: pinCode,
    customRoiJson: existing?.customRoiJson ?? null,
    welcomeMessageId:
      existing?.welcomeMessageId ||
      `Ruang Penawaran & Analisis Cost-Down Khusus untuk ${acc.companyName}.`,
    welcomeMessageEn:
      existing?.welcomeMessageEn ||
      `Dedicated Cost-Down & Engineering Proposal Room for ${acc.companyName}.`,
    viewCount: existing?.viewCount ?? 0,
    lastViewedAt: existing?.lastViewedAt ?? null,
    createdAt: existing?.createdAt ?? nowIso,
    updatedAt: nowIso,
  };

  try {
    const db = await getDb();
    const repos = createRepositories(db);
    await repos.dsr.upsert(dsrRow);
    return { dsr: dsrRow, persistedTo: "D1" };
  } catch {
    const store = getCrmPreviewStore();
    const idx = store.dsrs.findIndex((d) => d.id === dsrRow.id);
    if (idx >= 0) {
      store.dsrs[idx] = dsrRow;
    } else {
      store.dsrs.unshift(dsrRow);
    }
    return { dsr: dsrRow, persistedTo: "PREVIEW_MEMORY" };
  }
}

// ==================== STRICT PUBLIC DIGITAL SALES ROOM PROJECTION ====================
export interface PublicDsrBundle {
  slug: string;
  pinRequired: boolean;
  companyName: string;
  industry: string;
  westJavaZone: string;
  welcomeMessageId: string;
  welcomeMessageEn: string;
  settings: PublicCompanySettings;
  documents: DocumentProofSlot[];
  roi: ProposalRoiAttachment;
  proposalPdfPayload: Proposal10PagePayload;
}

export async function getDsrRoomRecordBySlug(slug: string): Promise<{
  dsr: DigitalSalesRoomRow;
  account: AccountRow;
  proposal: ProposalRow | null;
} | null> {
  const cleanSlug = slug.toLowerCase().trim();
  const dashboard = await getCrmDashboardRuntime();
  const entry = dashboard.accounts.find(
    (e) => e.dsr?.slug.toLowerCase() === cleanSlug && e.dsr.isActive
  );
  if (!entry || !entry.dsr) return null;

  let proposal: ProposalRow | null = null;
  if (entry.dsr.proposalId) {
    proposal = dashboard.proposals.find((p) => p.id === entry.dsr!.proposalId) ?? null;
  }
  if (!proposal) {
    proposal =
      dashboard.proposals.find(
        (p) => p.accountId === entry.account.id || p.prospectCompany === entry.account.companyName
      ) ?? null;
  }

  return {
    dsr: entry.dsr,
    account: entry.account,
    proposal,
  };
}

/**
 * Pure sanitization boundary for Digital Sales Room (/room/[slug]).
 * STRICTLY excludes: internal HPP, margin, cashflowWarning, internalNotes, pinCodeAdmin,
 * pinHash, buyingCommitteeContacts emails/notes, and factoryAddress (when showExactAddress=false).
 */
export async function buildPublicDsrBundle(slug: string): Promise<PublicDsrBundle | null> {
  const found = await getDsrRoomRecordBySlug(slug);
  if (!found) return null;

  const adminSettings = await getAdminSettingsRuntime().catch(() => DEFAULT_COMPANY_SETTINGS);
  const publicSettings = toPublicCompanySettings(adminSettings);

  const documents: DocumentProofSlot[] = (() => {
    try {
      return JSON.parse(publicSettings.documentsJson) as DocumentProofSlot[];
    } catch {
      return DEFAULT_DOCUMENT_SLOTS;
    }
  })();

  const routeCode: ExportRouteCode =
    found.account.primaryRoute in EXPORT_ROUTES
      ? (found.account.primaryRoute as ExportRouteCode)
      : "EU_ROTTERDAM";
  const transportMode =
    found.account.tier === "TIER_1_AIR_FREIGHT" ? "AIR_FREIGHT" : "SEA_FCL_40FT";
  const vol = Math.max(50, found.account.estimatedMonthlyVolume || 100);

  // Compute default live ROI for this factory if no saved proposal ROI snapshot exists
  let roi: ProposalRoiAttachment;
  if (found.proposal?.roiSnapshotJson) {
    try {
      roi = JSON.parse(found.proposal.roiSnapshotJson) as ProposalRoiAttachment;
    } catch {
      roi = computeDefaultRoiForAccount(transportMode, routeCode, vol);
    }
  } else {
    roi = computeDefaultRoiForAccount(transportMode, routeCode, vol);
  }

  // Build sanitized commercial 10-page proposal payload (ZERO HPP/margin!)
  const taxMode: TaxMode =
    found.proposal?.taxMode === "PKP_CORETAX_04"
      ? "PKP_CORETAX_04"
      : publicSettings.taxModeDefault === "PKP_CORETAX_04"
        ? "PKP_CORETAX_04"
        : "NON_PKP";

  let lines: ProposalCommercialLine[] = [];
  if (found.proposal?.lineItemsJson) {
    try {
      lines = JSON.parse(found.proposal.lineItemsJson) as ProposalCommercialLine[];
    } catch {
      lines = [];
    }
  }
  if (lines.length === 0) {
    lines = [
      {
        skuCode: "GMA-1210-120",
        description: "ISO Standard 1200 × 1000 × 120 mm (Grade A Eco-Recycled)",
        dimensionsMm: "1200×1000×120",
        qty: Math.min(300, vol),
        unitPriceIdr: vol >= 300 ? 115_000 : vol >= 100 ? 120_000 : 125_000,
        lineTotalIdr:
          Math.min(300, vol) * (vol >= 300 ? 115_000 : vol >= 100 ? 120_000 : 125_000),
        leadTimeWorkdays: "5–7 hari kerja",
      },
    ];
  }

  const tax = calculateIndonesianTax(
    lines.map((l) => ({ qty: l.qty, unitPriceIdr: l.unitPriceIdr })),
    taxMode
  );

  const now = new Date();
  const validDate = found.proposal?.validUntil
    ? new Date(found.proposal.validUntil)
    : new Date(now.getTime() + 14 * 86400 * 1000);

  const proposalPdfPayload: Proposal10PagePayload = {
    proposalNumber:
      found.proposal?.proposalNumber ?? `GMA/DSR/2026/${found.account.id.toUpperCase()}`,
    issueDateStr: now.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    validUntilStr: validDate.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    legalName: publicSettings.legalName,
    ownerName: publicSettings.ownerName,
    displayedLocation: publicSettings.displayedLocation,
    whatsappNumber: publicSettings.whatsappNumber,
    corporateEmail: publicSettings.corporateEmail,
    siteDomain: publicSettings.siteDomain,
    prospectCompany: found.account.companyName,
    prospectContact: found.proposal?.prospectContact || "Tim Purchasing, Export & QA/QC",
    prospectEmail: "",
    industry: found.account.industry,
    materialGrade:
      (found.proposal?.materialGrade as PaperMaterialGrade) || "GRADE_A_ECO",
    coatingOption:
      (found.proposal?.coatingOption as CoatingOption) || "STANDARD_KRAFT",
    lines,
    tax,
    paymentTerm:
      (found.proposal?.paymentTerm as PaymentTermCode) ||
      (publicSettings.defaultPaymentTerm as PaymentTermCode) ||
      "DP50_COD50",
    roi,
    documents,
  };

  return {
    slug: found.dsr.slug,
    pinRequired: found.dsr.pinRequired,
    companyName: found.account.companyName,
    industry: found.account.industry,
    westJavaZone: found.account.westJavaZone,
    welcomeMessageId: found.dsr.welcomeMessageId,
    welcomeMessageEn: found.dsr.welcomeMessageEn,
    settings: publicSettings,
    documents,
    roi,
    proposalPdfPayload,
  };
}

function computeDefaultRoiForAccount(
  transportMode: "AIR_FREIGHT" | "SEA_FCL_40FT",
  routeCode: ExportRouteCode,
  monthlyVolume: number
): ProposalRoiAttachment {
  const air = calculateAirFreightTco({
    lengthCm: 120,
    widthCm: 100,
    cargoHeightCm: 100,
    cargoNetWeightKg: 450,
    monthlyVolume,
    routeCode,
    baselinePallet: "WOOD_NEW_ISPM15",
    paperPalletHeightCm: 12,
    includeDestinationDisposal: true,
  });
  const sea = calculateSeaFcl40ftTco({
    monthlyVolume,
    baselinePallet: "WOOD_USED_HT",
    useContainerFumigation: true,
    includeDestinationDisposal: true,
  });
  const carbon = calculateScope3Carbon({
    transportMode,
    routeCode,
    baselinePallet: transportMode === "AIR_FREIGHT" ? "WOOD_NEW_ISPM15" : "WOOD_USED_HT",
    paperMaterialGrade: "GRADE_A_ECO",
    monthlyVolume,
  });

  return {
    transportMode,
    routeLabel: EXPORT_ROUTES[routeCode].labelId,
    baselineLabel:
      transportMode === "AIR_FREIGHT" ? "Kayu Baru ISPM-15 (22 kg)" : "Kayu Bekas + HT (23 kg)",
    monthlyVolume,
    savingsPerPalletIdr:
      transportMode === "AIR_FREIGHT"
        ? air.totalTcoSavingsPerPalletIdr
        : sea.totalTcoSavingsPerPalletIdr,
    annualSavingsIdr:
      transportMode === "AIR_FREIGHT" ? air.annualSavingsIdr : sea.annualSavingsIdr,
    chargeableWeightSavedKg: air.chargeableWeightSavedKg,
    annualCo2SavedTonnes: carbon.annualCo2SavedTonnes,
  };
}
