import { desc, eq } from "drizzle-orm";
import type { AppDatabase } from "../client";
import {
  DEFAULT_COMPANY_SETTINGS,
  DEFAULT_PALLET_SKUS,
  toPublicCompanySettings,
  toPublicPalletSku,
  type PublicCompanySettings,
  type PublicPalletSku,
} from "../defaults";
import {
  accounts,
  adminUsers,
  buyingCommitteeContacts,
  companySettings,
  digitalSalesRooms,
  palletSkus,
  proposals,
  roiLeads,
  trials,
  type AccountRow,
  type BuyingCommitteeContactRow,
  type CompanySettingsRow,
  type DigitalSalesRoomRow,
  type PalletSkuRow,
  type ProposalRow,
  type RoiLeadRow,
  type TrialRow,
} from "../schema";

/**
 * Repository Pattern isolating all Drizzle/D1 queries from domain & UI code.
 * Public helpers ALWAYS strip private HPP/COGS, exact street address (when disabled),
 * internal CRM notes, and admin PIN codes.
 */
export function createRepositories(db: AppDatabase) {
  return {
    settings: {
      async getAdminSettings(): Promise<CompanySettingsRow> {
        const rows = await db
          .select()
          .from(companySettings)
          .where(eq(companySettings.id, 1))
          .limit(1);
        return rows[0] ?? DEFAULT_COMPANY_SETTINGS;
      },
      async getPublicSettings(): Promise<PublicCompanySettings> {
        const row = await this.getAdminSettings();
        return toPublicCompanySettings(row);
      },
      async upsertAdminSettings(patch: Partial<CompanySettingsRow>): Promise<CompanySettingsRow> {
        const current = await this.getAdminSettings();
        const merged: CompanySettingsRow = {
          ...current,
          ...patch,
          id: 1,
          updatedAt: new Date().toISOString(),
        };
        await db
          .insert(companySettings)
          .values(merged)
          .onConflictDoUpdate({
            target: companySettings.id,
            set: merged,
          });
        return merged;
      },
    },

    skus: {
      async listAdminSkus(): Promise<PalletSkuRow[]> {
        const rows = await db.select().from(palletSkus).orderBy(palletSkus.sortOrder);
        return rows.length > 0 ? rows : DEFAULT_PALLET_SKUS;
      },
      async listPublicSkus(): Promise<PublicPalletSku[]> {
        const rows = await this.listAdminSkus();
        return rows.filter((r) => r.isActive).map(toPublicPalletSku);
      },
      async updateSku(id: string, patch: Partial<PalletSkuRow>): Promise<void> {
        await db.update(palletSkus).set(patch).where(eq(palletSkus.id, id));
      },
    },

    accounts: {
      async listAll(): Promise<AccountRow[]> {
        return db.select().from(accounts).orderBy(desc(accounts.updatedAt));
      },
      async getById(id: string): Promise<AccountRow | null> {
        const rows = await db.select().from(accounts).where(eq(accounts.id, id)).limit(1);
        return rows[0] ?? null;
      },
      async getBySlug(slug: string): Promise<AccountRow | null> {
        const rows = await db.select().from(accounts).where(eq(accounts.slug, slug)).limit(1);
        return rows[0] ?? null;
      },
      async create(row: AccountRow): Promise<AccountRow> {
        await db.insert(accounts).values(row);
        return row;
      },
      async update(id: string, patch: Partial<AccountRow>): Promise<void> {
        await db
          .update(accounts)
          .set({ ...patch, updatedAt: new Date().toISOString() })
          .where(eq(accounts.id, id));
      },
      async listContacts(accountId: string): Promise<BuyingCommitteeContactRow[]> {
        return db
          .select()
          .from(buyingCommitteeContacts)
          .where(eq(buyingCommitteeContacts.accountId, accountId));
      },
      async listAllContacts(): Promise<BuyingCommitteeContactRow[]> {
        return db.select().from(buyingCommitteeContacts);
      },
      async upsertContact(row: BuyingCommitteeContactRow): Promise<void> {
        await db
          .insert(buyingCommitteeContacts)
          .values(row)
          .onConflictDoUpdate({
            target: buyingCommitteeContacts.id,
            set: { ...row, updatedAt: new Date().toISOString() },
          });
      },
    },

    trials: {
      async listAll(): Promise<TrialRow[]> {
        return db.select().from(trials).orderBy(desc(trials.createdAt));
      },
      async create(row: TrialRow): Promise<TrialRow> {
        await db.insert(trials).values(row);
        return row;
      },
      async updateStage(id: string, stage: string): Promise<void> {
        await db
          .update(trials)
          .set({ stage, updatedAt: new Date().toISOString() })
          .where(eq(trials.id, id));
      },
    },

    roiLeads: {
      async listAll(): Promise<RoiLeadRow[]> {
        return db.select().from(roiLeads).orderBy(desc(roiLeads.createdAt));
      },
      async create(row: RoiLeadRow): Promise<RoiLeadRow> {
        await db.insert(roiLeads).values(row);
        return row;
      },
    },

    proposals: {
      async listAllAdmin(): Promise<ProposalRow[]> {
        return db.select().from(proposals).orderBy(desc(proposals.createdAt));
      },
      async getAdminById(id: string): Promise<ProposalRow | null> {
        const rows = await db.select().from(proposals).where(eq(proposals.id, id)).limit(1);
        return rows[0] ?? null;
      },
      async getPublicById(id: string) {
        const row = await this.getAdminById(id);
        if (!row) return null;
        // Strip private internal costing & cashflow warning fields
        const {
          internalCostingJson: _privateCosting,
          cashflowExposureIdr: _privateExposure,
          cashflowWarningTriggered: _privateWarning,
          ...publicProposal
        } = row;
        return publicProposal;
      },
      async create(row: ProposalRow): Promise<ProposalRow> {
        await db.insert(proposals).values(row);
        return row;
      },
    },

    dsr: {
      async listAllAdmin(): Promise<DigitalSalesRoomRow[]> {
        return db.select().from(digitalSalesRooms).orderBy(desc(digitalSalesRooms.updatedAt));
      },
      async getAdminBySlug(slug: string): Promise<DigitalSalesRoomRow | null> {
        const rows = await db
          .select()
          .from(digitalSalesRooms)
          .where(eq(digitalSalesRooms.slug, slug))
          .limit(1);
        return rows[0] ?? null;
      },
      async getPublicMetaBySlug(slug: string) {
        const row = await this.getAdminBySlug(slug);
        if (!row || !row.isActive) return null;
        const { pinCodeAdmin: _privatePin, pinHash: _privateHash, ...publicMeta } = row;
        return publicMeta;
      },
      async upsert(row: DigitalSalesRoomRow): Promise<DigitalSalesRoomRow> {
        await db
          .insert(digitalSalesRooms)
          .values(row)
          .onConflictDoUpdate({
            target: digitalSalesRooms.id,
            set: { ...row, updatedAt: new Date().toISOString() },
          });
        return row;
      },
    },

    auth: {
      async findAdminByEmail(email: string) {
        const rows = await db
          .select()
          .from(adminUsers)
          .where(eq(adminUsers.email, email.toLowerCase().trim()))
          .limit(1);
        return rows[0] ?? null;
      },
    },
  };
}
