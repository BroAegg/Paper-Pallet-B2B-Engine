import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

/**
 * 1. Company Settings (Singleton id = 1)
 * Holds CV Gunung Makmur Abadi configuration, tax mode toggle, location privacy toggle,
 * working-capital guard threshold, Grade B / PE coating surcharges, and real doc slots.
 */
export const companySettings = sqliteTable("company_settings", {
  id: integer("id").primaryKey(),
  legalName: text("legal_name").notNull(),
  brandName: text("brand_name").notNull(),
  ownerName: text("owner_name").notNull(),
  taxModeDefault: text("tax_mode_default").notNull().default("NON_PKP"), // NON_PKP | PKP_CORETAX_04
  factoryAddress: text("factory_address").notNull().default(""),
  showExactAddress: integer("show_exact_address", { mode: "boolean" }).notNull().default(false),
  publicLocationLabel: text("public_location_label").notNull(),
  whatsappNumber: text("whatsapp_number").notNull(),
  corporateEmail: text("corporate_email").notNull(),
  siteDomain: text("site_domain").notNull(),
  workingCapitalLimitIdr: integer("working_capital_limit_idr").notNull().default(5_000_000),
  defaultPaymentTerm: text("default_payment_term").notNull().default("DP50_COD50"),
  gradeBHppSurchargeIdr: integer("grade_b_hpp_surcharge_idr").notNull().default(30_000),
  gradeBSellSurchargeIdr: integer("grade_b_sell_surcharge_idr").notNull().default(45_000),
  peCoatingHppSurchargeIdr: integer("pe_coating_hpp_surcharge_idr").notNull().default(15_000),
  peCoatingSellSurchargeIdr: integer("pe_coating_sell_surcharge_idr").notNull().default(20_000),
  customCadHppPerM2Idr: integer("custom_cad_hpp_per_m2_idr").notNull().default(48_000),
  customCadSellPerM2Idr: integer("custom_cad_sell_per_m2_idr").notNull().default(84_000),
  trialOfferConfigJson: text("trial_offer_config_json").notNull(),
  documentsJson: text("documents_json").notNull(),
  updatedAt: text("updated_at").notNull(),
});

/**
 * 2. Pallet SKUs (Editable CV GMA Standard & Custom Oversized Catalog)
 */
export const palletSkus = sqliteTable("pallet_skus", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  nameId: text("name_id").notNull(),
  nameEn: text("name_en").notNull(),
  category: text("category").notNull(), // STANDARD | CUSTOM_OVERSIZED
  lengthMm: integer("length_mm").notNull(),
  widthMm: integer("width_mm").notNull(),
  heightMm: integer("height_mm").notNull(),
  unitWeightKg: real("unit_weight_kg").notNull(),
  staticLoadKg: integer("static_load_kg").notNull(),
  dynamicLoadKg: integer("dynamic_load_kg").notNull(),
  forkliftEntry: text("forklift_entry").notNull(),
  leadTimeWorkdays: text("lead_time_workdays").notNull(),
  moq: integer("moq").notNull(),
  hppGradeAIdr: integer("hpp_grade_a_idr").notNull(), // PRIVATE — NEVER EXPOSE PUBLICLY
  priceMoqIdr: integer("price_moq_idr").notNull(),
  priceTier100Idr: integer("price_tier_100_idr").notNull(),
  priceTier300Idr: integer("price_tier_300_idr").notNull(),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

/**
 * 3. Admin Users (Single CEO account for v1, Web Crypto PBKDF2-SHA256)
 */
export const adminUsers = sqliteTable("admin_users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  displayName: text("display_name").notNull(),
  passwordHash: text("password_hash").notNull(),
  passwordSalt: text("password_salt").notNull(),
  role: text("role").notNull().default("CEO"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

/**
 * 4. CRM Target Factory Accounts (West Java Zone 1–3, Tier 1–3, Fast-Track Cashflow)
 */
export const accounts = sqliteTable("accounts", {
  id: text("id").primaryKey(),
  companyName: text("company_name").notNull(),
  slug: text("slug").notNull().unique(),
  industry: text("industry").notNull(),
  westJavaZone: text("west_java_zone").notNull(), // ZONE_1_BANDUNG_RAYA | ZONE_2_PURWAKARTA_SUBANG | ZONE_3_KARAWANG_CIKARANG
  industrialEstate: text("industrial_estate").notNull(),
  tier: text("tier").notNull(), // TIER_1_AIR_FREIGHT | TIER_2_SEA_EXPORT | TIER_3_B2B2B_PARTNER
  isFastTrackCashflow: integer("is_fast_track_cashflow", { mode: "boolean" })
    .notNull()
    .default(false),
  eprocPortal: text("eproc_portal").notNull().default("NONE"), // NONE | PADI_UMKM | BIO_FARMA | KALBE | ASTRA | COUPA_ARIBA
  eprocStatus: text("eproc_status").notNull().default("NOT_REGISTERED_YET"), // NOT_REGISTERED_YET | IN_PROGRESS | REGISTERED | APPROVED_VENDOR
  estimatedMonthlyVolume: integer("estimated_monthly_volume").notNull().default(100),
  primaryRoute: text("primary_route").notNull().default("EU_ROTTERDAM"),
  internalNotes: text("internal_notes").notNull().default(""), // PRIVATE — NEVER EXPOSE PUBLICLY
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

/**
 * 5. Buying Committee Contacts (5 Roles per Factory Account for Anti-Turnover Multi-Threading)
 */
export const buyingCommitteeContacts = sqliteTable("buying_committee_contacts", {
  id: text("id").primaryKey(),
  accountId: text("account_id")
    .notNull()
    .references(() => accounts.id, { onDelete: "cascade" }),
  seatRole: text("seat_role").notNull(), // EXPORT_LOGISTICS | PURCHASING | QA_QC_ENGINEER | WAREHOUSE_HEAD | ESG_DIRECTOR
  contactName: text("contact_name").notNull().default(""),
  jobTitle: text("job_title").notNull().default(""),
  email: text("email").notNull().default(""),
  whatsapp: text("whatsapp").notNull().default(""),
  isPrimaryContact: integer("is_primary_contact", { mode: "boolean" }).notNull().default(false),
  engagementStatus: text("engagement_status").notNull().default("UNIDENTIFIED"), // UNIDENTIFIED | IDENTIFIED | ENGAGED | CHAMPION
  lastTouchAt: text("last_touch_at"),
  notes: text("notes").notNull().default(""), // PRIVATE
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

/**
 * 6. Zero-Risk Load Trials (1-Unit Qualified Sample or 5-Unit Credited Test Pack)
 */
export const trials = sqliteTable("trials", {
  id: text("id").primaryKey(),
  accountId: text("account_id").references(() => accounts.id, { onDelete: "set null" }),
  companyName: text("company_name").notNull(),
  contactName: text("contact_name").notNull(),
  contactRole: text("contact_role").notNull(),
  email: text("email").notNull(),
  whatsapp: text("whatsapp").notNull(),
  westJavaZone: text("west_java_zone").notNull().default("ZONE_1_BANDUNG_RAYA"),
  trialType: text("trial_type").notNull().default("FREE_1_UNIT"), // FREE_1_UNIT | PAID_5_UNIT_CREDITED
  stage: text("stage").notNull().default("REQUESTED"), // REQUESTED | DELIVERED | TESTED | SIGNED_OFF | BOM_LOCKED | REPEAT_PO
  skuCode: text("sku_code").notNull(),
  customDimensions: text("custom_dimensions").notNull().default(""),
  cargoWeightKg: real("cargo_weight_kg").notNull().default(500),
  forkliftType: text("forklift_type").notNull().default("4-way Forklift / Hand Pallet"),
  notes: text("notes").notNull().default(""),
  uupdpConsent: integer("uupdp_consent", { mode: "boolean" }).notNull().default(true),
  consentTimestamp: text("consent_timestamp").notNull(),
  consentTextVersion: text("consent_text_version").notNull().default("UUPDP-2026-v1"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

/**
 * 7. ROI Calculator Leads (UU PDP No. 27/2022 Consent-Tracked)
 */
export const roiLeads = sqliteTable("roi_leads", {
  id: text("id").primaryKey(),
  accountId: text("account_id").references(() => accounts.id, { onDelete: "set null" }),
  companyName: text("company_name").notNull(),
  contactName: text("contact_name").notNull(),
  contactRole: text("contact_role").notNull(),
  email: text("email").notNull(),
  whatsapp: text("whatsapp").notNull().default(""),
  industry: text("industry").notNull().default("Manufacturing"),
  transportMode: text("transport_mode").notNull(), // AIR_FREIGHT | SEA_FCL_40FT
  routeCode: text("route_code").notNull(),
  monthlyVolume: integer("monthly_volume").notNull(),
  annualSavingsIdr: integer("annual_savings_idr").notNull(),
  annualCo2SavedKg: real("annual_co2_saved_kg").notNull(),
  roiSnapshotJson: text("roi_snapshot_json").notNull(),
  uupdpConsent: integer("uupdp_consent", { mode: "boolean" }).notNull().default(true),
  consentTimestamp: text("consent_timestamp").notNull(),
  consentTextVersion: text("consent_text_version").notNull().default("UUPDP-2026-v1"),
  createdAt: text("created_at").notNull(),
});

/**
 * 8. Automated 10-Page B2B Proposals & Commercial Quotations
 */
export const proposals = sqliteTable("proposals", {
  id: text("id").primaryKey(),
  proposalNumber: text("proposal_number").notNull().unique(),
  accountId: text("account_id").references(() => accounts.id, { onDelete: "set null" }),
  prospectCompany: text("prospect_company").notNull(),
  prospectContact: text("prospect_contact").notNull(),
  prospectEmail: text("prospect_email").notNull().default(""),
  industry: text("industry").notNull(),
  materialGrade: text("material_grade").notNull().default("GRADE_A_ECO"), // GRADE_A_ECO | GRADE_B_NEW_MILL
  coatingOption: text("coating_option").notNull().default("STANDARD_KRAFT"), // STANDARD_KRAFT | PE_WATER_SPLASH | CORNER_PROTECTOR
  lineItemsJson: text("line_items_json").notNull(), // Public commercial lines
  internalCostingJson: text("internal_costing_json").notNull(), // PRIVATE — NEVER EXPOSE PUBLICLY
  taxMode: text("tax_mode").notNull().default("NON_PKP"), // NON_PKP | PKP_CORETAX_04
  subtotalIdr: integer("subtotal_idr").notNull(),
  dppNilaiLainIdr: integer("dpp_nilai_lain_idr").notNull().default(0),
  ppnIdr: integer("ppn_idr").notNull().default(0),
  grandTotalIdr: integer("grand_total_idr").notNull(),
  paymentTerm: text("payment_term").notNull().default("DP50_COD50"),
  cashflowExposureIdr: integer("cashflow_exposure_idr").notNull().default(0),
  cashflowWarningTriggered: integer("cashflow_warning_triggered", { mode: "boolean" })
    .notNull()
    .default(false),
  roiSnapshotJson: text("roi_snapshot_json"),
  status: text("status").notNull().default("DRAFT"), // DRAFT | SENT | ACCEPTED | EXPIRED
  validUntil: text("valid_until").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

/**
 * 9. Shareable Client Digital Sales Rooms (/room/[slug])
 */
export const digitalSalesRooms = sqliteTable("digital_sales_rooms", {
  id: text("id").primaryKey(),
  accountId: text("account_id")
    .notNull()
    .references(() => accounts.id, { onDelete: "cascade" }),
  proposalId: text("proposal_id").references(() => proposals.id, { onDelete: "set null" }),
  slug: text("slug").notNull().unique(),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  pinRequired: integer("pin_required", { mode: "boolean" }).notNull().default(true),
  pinHash: text("pin_hash"),
  pinCodeAdmin: text("pin_code_admin"), // PRIVATE — ONLY READABLE BY AUTHENTICATED CEO ADMIN
  customRoiJson: text("custom_roi_json"),
  welcomeMessageId: text("welcome_message_id").notNull().default(""),
  welcomeMessageEn: text("welcome_message_en").notNull().default(""),
  viewCount: integer("view_count").notNull().default(0),
  lastViewedAt: text("last_viewed_at"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export type CompanySettingsRow = typeof companySettings.$inferSelect;
export type PalletSkuRow = typeof palletSkus.$inferSelect;
export type AdminUserRow = typeof adminUsers.$inferSelect;
export type AccountRow = typeof accounts.$inferSelect;
export type BuyingCommitteeContactRow = typeof buyingCommitteeContacts.$inferSelect;
export type TrialRow = typeof trials.$inferSelect;
export type RoiLeadRow = typeof roiLeads.$inferSelect;
export type ProposalRow = typeof proposals.$inferSelect;
export type DigitalSalesRoomRow = typeof digitalSalesRooms.$inferSelect;
