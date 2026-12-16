/**
 * Realistic West Java B2B Seed Generator (10 Anonymized Sample Target Accounts across Zones 1–3)
 * Generates `drizzle/seed.sql` which can be executed directly against local or remote Cloudflare D1:
 *   npm run db:seed:local
 *
 * Uses Web Crypto PBKDF2-SHA256 for the CEO Admin User password so authentication is 100% Workers-compatible.
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DEFAULT_COMPANY_SETTINGS, DEFAULT_PALLET_SKUS } from "./defaults";
import { BUYING_COMMITTEE_ROLES } from "../crm/multiThreadingHealth";

function sqlEscape(value: string | number | boolean | null): string {
  if (value === null) return "NULL";
  if (typeof value === "boolean") return value ? "1" : "0";
  if (typeof value === "number") return String(value);
  return `'${value.replaceAll("'", "''")}'`;
}

async function hashPasswordPbkdf2(password: string, saltHex: string): Promise<string> {
  const key = crypto.pbkdf2Sync(password, Buffer.from(saltHex, "hex"), 100_000, 32, "sha256");
  return key.toString("hex");
}

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function daysAgoIso(days: number): string {
  const d = new Date("2026-12-16T10:00:00.000Z");
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString();
}

export interface SeedAccountDef {
  id: string;
  companyName: string;
  slug: string;
  industry: string;
  westJavaZone: "ZONE_1_BANDUNG_RAYA" | "ZONE_2_PURWAKARTA_SUBANG" | "ZONE_3_KARAWANG_CIKARANG";
  industrialEstate: string;
  tier: "TIER_1_AIR_FREIGHT" | "TIER_2_SEA_EXPORT" | "TIER_3_B2B2B_PARTNER";
  isFastTrackCashflow: boolean;
  eprocPortal: "NONE" | "PADI_UMKM" | "BIO_FARMA" | "KALBE" | "ASTRA" | "COUPA_ARIBA";
  eprocStatus: "NOT_REGISTERED_YET" | "IN_PROGRESS" | "REGISTERED" | "APPROVED_VENDOR";
  estimatedMonthlyVolume: number;
  primaryRoute: string;
  internalNotes: string;
  engagedSeats: Array<{
    role: (typeof BUYING_COMMITTEE_ROLES)[number];
    name: string;
    title: string;
    status: "UNIDENTIFIED" | "IDENTIFIED" | "ENGAGED" | "CHAMPION";
    isPrimary?: boolean;
    lastTouchDaysAgo?: number;
  }>;
  trial?: {
    type: "FREE_1_UNIT" | "PAID_5_UNIT_CREDITED";
    stage: "REQUESTED" | "DELIVERED" | "TESTED" | "SIGNED_OFF" | "BOM_LOCKED" | "REPEAT_PO";
    skuCode: string;
  };
}

export const WEST_JAVA_SEED_ACCOUNTS: SeedAccountDef[] = [
  // ZONE 1 — BANDUNG RAYA / CIMAHI / PADALARANG / RANCAEKEK (4 Accounts)
  {
    id: "acc-01",
    companyName: "PT Tekstil Ekspor Cimahi [Sample]",
    slug: "pt-tekstil-ekspor-cimahi",
    industry: "Textile & Garment Export",
    westJavaZone: "ZONE_1_BANDUNG_RAYA",
    industrialEstate: "Cimahi Selatan / Leuwigajah",
    tier: "TIER_1_AIR_FREIGHT",
    isFastTrackCashflow: true,
    eprocPortal: "NONE",
    eprocStatus: "NOT_REGISTERED_YET",
    estimatedMonthlyVolume: 180,
    primaryRoute: "EU_ROTTERDAM",
    internalNotes:
      "Fast-track: butuh Grade A Eco-Recycled + Custom Oversized 970x1630 untuk gulungan kain ekspor udara ke Jerman. Tidak butuh audit pabrik awal.",
    engagedSeats: [
      { role: "EXPORT_LOGISTICS", name: "Bpk. Hendra [Sample]", title: "Export Manager", status: "CHAMPION", isPrimary: true, lastTouchDaysAgo: 2 },
      { role: "PURCHASING", name: "Ibu Ratna [Sample]", title: "Purchasing Head", status: "ENGAGED", lastTouchDaysAgo: 4 },
      { role: "WAREHOUSE_HEAD", name: "Bpk. Dedi [Sample]", title: "Kepala Gudang", status: "ENGAGED", lastTouchDaysAgo: 5 },
      { role: "QA_QC_ENGINEER", name: "Ibu Sari [Sample]", title: "QA Lead", status: "IDENTIFIED", lastTouchDaysAgo: 10 },
    ],
    trial: { type: "PAID_5_UNIT_CREDITED", stage: "TESTED", skuCode: "GMA-CUST-9716" },
  },
  {
    id: "acc-02",
    companyName: "PT Farmasi Pasteur Bandung [Sample]",
    slug: "pt-farmasi-pasteur-bandung",
    industry: "Pharmaceutical & Medical Devices",
    westJavaZone: "ZONE_1_BANDUNG_RAYA",
    industrialEstate: "Bandung Kota / Pasteur",
    tier: "TIER_1_AIR_FREIGHT",
    isFastTrackCashflow: false,
    eprocPortal: "BIO_FARMA",
    eprocStatus: "NOT_REGISTERED_YET",
    estimatedMonthlyVolume: 250,
    primaryRoute: "EU_ROTTERDAM",
    internalNotes:
      "Butuh Grade B New Mill Export + PE Water-Splash Coating. Wajib siapkan uji BBSPJI & dokumen PPWR.",
    engagedSeats: [
      { role: "QA_QC_ENGINEER", name: "Apt. Dimas [Sample]", title: "Packaging QA Engineer", status: "ENGAGED", isPrimary: true, lastTouchDaysAgo: 6 },
      { role: "PURCHASING", name: "Ibu Nia [Sample]", title: "Procurement Specialist", status: "IDENTIFIED", lastTouchDaysAgo: 9 },
    ],
    trial: { type: "FREE_1_UNIT", stage: "REQUESTED", skuCode: "GMA-1210-120" },
  },
  {
    id: "acc-03",
    companyName: "PT Karpet & Furnitur Padalarang [Sample]",
    slug: "pt-karpet-furnitur-padalarang",
    industry: "Carpet & Furniture Export",
    westJavaZone: "ZONE_1_BANDUNG_RAYA",
    industrialEstate: "Padalarang / KBB",
    tier: "TIER_2_SEA_EXPORT",
    isFastTrackCashflow: true,
    eprocPortal: "NONE",
    eprocStatus: "NOT_REGISTERED_YET",
    estimatedMonthlyVolume: 120,
    primaryRoute: "USA",
    internalNotes:
      "Fast-track: butuh Custom Oversized Jumbo 1290x1630x150 mm MOQ 20 pcs untuk ekspor karpet FCL 40ft bebas ISPM-15.",
    engagedSeats: [
      { role: "WAREHOUSE_HEAD", name: "Bpk. Agus [Sample]", title: "Warehouse Supervisor", status: "ENGAGED", isPrimary: true, lastTouchDaysAgo: 19 },
    ],
    trial: { type: "FREE_1_UNIT", stage: "DELIVERED", skuCode: "GMA-CUST-1216" },
  },
  {
    id: "acc-04",
    companyName: "CV Karton Box & Forwarder Rancaekek [Sample]",
    slug: "cv-karton-box-rancaekek",
    industry: "Corrugated Box & Freight Forwarding (B2B2B)",
    westJavaZone: "ZONE_1_BANDUNG_RAYA",
    industrialEstate: "Rancaekek / Kahatex Corridor",
    tier: "TIER_3_B2B2B_PARTNER",
    isFastTrackCashflow: true,
    eprocPortal: "NONE",
    eprocStatus: "NOT_REGISTERED_YET",
    estimatedMonthlyVolume: 300,
    primaryRoute: "JAPAN",
    internalNotes:
      "Fast-track B2B2B partner: pabrik karton box sering ditanya klien soal paper pallet 1100x1100 tapi tidak produksi sendiri. Siap sistem 50% DP + 50% COD.",
    engagedSeats: [
      { role: "ESG_DIRECTOR", name: "Bpk. Yanto [Sample]", title: "Pemilik / Direktur", status: "CHAMPION", isPrimary: true, lastTouchDaysAgo: 1 },
      { role: "PURCHASING", name: "Ibu Melani [Sample]", title: "Purchasing Admin", status: "ENGAGED", lastTouchDaysAgo: 3 },
      { role: "EXPORT_LOGISTICS", name: "Bpk. Rian [Sample]", title: "Ops & Delivery", status: "ENGAGED", lastTouchDaysAgo: 2 },
    ],
    trial: { type: "PAID_5_UNIT_CREDITED", stage: "SIGNED_OFF", skuCode: "GMA-1111-120" },
  },

  // ZONE 2 — PURWAKARTA (BIC / INDOTAISEI) & SUBANG SMARTPOLITAN / PATIMBAN (3 Accounts)
  {
    id: "acc-05",
    companyName: "PT Komponen Presisi BIC Purwakarta [Sample]",
    slug: "pt-komponen-presisi-bic-purwakarta",
    industry: "Automotive & Precision Parts",
    westJavaZone: "ZONE_2_PURWAKARTA_SUBANG",
    industrialEstate: "Bukit Indah City (BIC) Purwakarta",
    tier: "TIER_1_AIR_FREIGHT",
    isFastTrackCashflow: false,
    eprocPortal: "ASTRA",
    eprocStatus: "NOT_REGISTERED_YET",
    estimatedMonthlyVolume: 220,
    primaryRoute: "JAPAN",
    internalNotes:
      "Sering kirim urgent air freight ke Jepang pakai pallet kayu 1100x1100. Single-thread risk tinggi karena baru kenal 1 orang Gudang.",
    engagedSeats: [
      { role: "WAREHOUSE_HEAD", name: "Bpk. Wahyu [Sample]", title: "PPIC & Warehouse Head", status: "ENGAGED", isPrimary: true, lastTouchDaysAgo: 16 },
    ],
  },
  {
    id: "acc-06",
    companyName: "PT Garmen Ekspor Indotaisei [Sample]",
    slug: "pt-garmen-ekspor-indotaisei",
    industry: "Apparel & Garment Export",
    westJavaZone: "ZONE_2_PURWAKARTA_SUBANG",
    industrialEstate: "Kota Bukit Indah / Indotaisei Cikampek",
    tier: "TIER_1_AIR_FREIGHT",
    isFastTrackCashflow: true,
    eprocPortal: "NONE",
    eprocStatus: "NOT_REGISTERED_YET",
    estimatedMonthlyVolume: 160,
    primaryRoute: "USA",
    internalNotes:
      "Fast-track: kargo ringan/bulky ke AS (hemat volumetric 10 kg/pallet). Grade A Eco-Recycled sudah cukup.",
    engagedSeats: [
      { role: "EXPORT_LOGISTICS", name: "Ibu Fina [Sample]", title: "EXIM Manager", status: "ENGAGED", isPrimary: true, lastTouchDaysAgo: 3 },
      { role: "PURCHASING", name: "Bpk. Taufik [Sample]", title: "Senior Buyer", status: "ENGAGED", lastTouchDaysAgo: 7 },
      { role: "ESG_DIRECTOR", name: "Ibu Clara [Sample]", title: "Sustainability Lead", status: "ENGAGED", lastTouchDaysAgo: 5 },
    ],
    trial: { type: "PAID_5_UNIT_CREDITED", stage: "BOM_LOCKED", skuCode: "GMA-1210-120" },
  },
  {
    id: "acc-07",
    companyName: "PT Logistik Koridor Patimban Subang [Sample]",
    slug: "pt-logistik-patimban-subang",
    industry: "Export Logistics & Consolidation (B2B2B)",
    westJavaZone: "ZONE_2_PURWAKARTA_SUBANG",
    industrialEstate: "Subang Smartpolitan / Koridor Patimban",
    tier: "TIER_3_B2B2B_PARTNER",
    isFastTrackCashflow: true,
    eprocPortal: "PADI_UMKM",
    eprocStatus: "NOT_REGISTERED_YET",
    estimatedMonthlyVolume: 200,
    primaryRoute: "AUSTRALIA",
    internalNotes:
      "Fast-track: konsolidator kargo ekspor ke Australia & Jepang yang sering terkendala sertifikat fumigasi kayu dadakan.",
    engagedSeats: [
      { role: "EXPORT_LOGISTICS", name: "Bpk. Irfan [Sample]", title: "Branch Ops Manager", status: "ENGAGED", isPrimary: true, lastTouchDaysAgo: 4 },
      { role: "PURCHASING", name: "Ibu Dewi [Sample]", title: "Procurement", status: "ENGAGED", lastTouchDaysAgo: 6 },
    ],
  },

  // ZONE 3 — KARAWANG (KIIC / SURYACIPTA) & CIKARANG / BEKASI (JABABEKA / EJIP / MM2100 / GIIC) (3 Accounts)
  {
    id: "acc-08",
    companyName: "PT Elektronik Ekspor KIIC Karawang [Sample]",
    slug: "pt-elektronik-ekspor-kiic",
    industry: "Electronics & Semiconductor Packaging",
    westJavaZone: "ZONE_3_KARAWANG_CIKARANG",
    industrialEstate: "KIIC Karawang",
    tier: "TIER_1_AIR_FREIGHT",
    isFastTrackCashflow: false,
    eprocPortal: "COUPA_ARIBA",
    eprocStatus: "NOT_REGISTERED_YET",
    estimatedMonthlyVolume: 350,
    primaryRoute: "JAPAN",
    internalNotes:
      "PMA Jepang, butuh 1100x1100 + uji beban konsisten. Masih baru kenal 2 kursi (Export & QA).",
    engagedSeats: [
      { role: "EXPORT_LOGISTICS", name: "Bpk. Kenji [Sample]", title: "Logistics Dept Head", status: "ENGAGED", isPrimary: true, lastTouchDaysAgo: 5 },
      { role: "QA_QC_ENGINEER", name: "Bpk. Reza [Sample]", title: "Packaging Engineer", status: "ENGAGED", lastTouchDaysAgo: 8 },
    ],
  },
  {
    id: "acc-09",
    companyName: "PT Nutrisi & F&B Jababeka Cikarang [Sample]",
    slug: "pt-nutrisi-fb-jababeka",
    industry: "Food, Beverage & Nutraceuticals",
    westJavaZone: "ZONE_3_KARAWANG_CIKARANG",
    industrialEstate: "Jababeka / Cikarang",
    tier: "TIER_2_SEA_EXPORT",
    isFastTrackCashflow: false,
    eprocPortal: "KALBE",
    eprocStatus: "NOT_REGISTERED_YET",
    estimatedMonthlyVolume: 400,
    primaryRoute: "AUSTRALIA",
    internalNotes:
      "Wajib Grade B New Mill Export + PE Water-Splash Coating untuk menghindari jamur & serangga karantina Australia.",
    engagedSeats: [
      { role: "PURCHASING", name: "Ibu Linda [Sample]", title: "Indirect Procurement", status: "ENGAGED", isPrimary: true, lastTouchDaysAgo: 21 },
      { role: "QA_QC_ENGINEER", name: "Bpk. Arif [Sample]", title: "Food Safety QA", status: "IDENTIFIED", lastTouchDaysAgo: 25 },
    ],
  },
  {
    id: "acc-10",
    companyName: "PT Manufaktur Otomotif MM2100 Cikarang [Sample]",
    slug: "pt-manufaktur-mm2100-cikarang",
    industry: "Automotive Tier-1 Export",
    westJavaZone: "ZONE_3_KARAWANG_CIKARANG",
    industrialEstate: "MM2100 / GIIC Cikarang",
    tier: "TIER_2_SEA_EXPORT",
    isFastTrackCashflow: true,
    eprocPortal: "NONE",
    eprocStatus: "NOT_REGISTERED_YET",
    estimatedMonthlyVolume: 280,
    primaryRoute: "EU_ROTTERDAM",
    internalNotes:
      "Fast-track: butuh Grade A Eco-Recycled 1200x800 Euro Pallet untuk komponen aftermarket Eropa, siap DP 50% untuk batch perdana.",
    engagedSeats: [
      { role: "EXPORT_LOGISTICS", name: "Bpk. Bima [Sample]", title: "Export Supervisor", status: "CHAMPION", isPrimary: true, lastTouchDaysAgo: 1 },
      { role: "PURCHASING", name: "Ibu Gita [Sample]", title: "Purchasing Manager", status: "ENGAGED", lastTouchDaysAgo: 3 },
      { role: "QA_QC_ENGINEER", name: "Bpk. Adi [Sample]", title: "Packaging QC", status: "ENGAGED", lastTouchDaysAgo: 2 },
      { role: "WAREHOUSE_HEAD", name: "Bpk. Rudi [Sample]", title: "Warehouse Head", status: "ENGAGED", lastTouchDaysAgo: 4 },
    ],
    trial: { type: "PAID_5_UNIT_CREDITED", stage: "REPEAT_PO", skuCode: "GMA-1208-120" },
  },
];

async function buildSeedSql(): Promise<string> {
  const lines: string[] = [
    "-- Auto-generated Cloudflare D1 seed for CV Gunung Makmur Abadi (Paper Pallet B2B OS)",
    "-- Safe to re-run via INSERT OR REPLACE",
    "",
  ];

  // 1. Company Settings
  const s = DEFAULT_COMPANY_SETTINGS;
  lines.push(
    `INSERT OR REPLACE INTO company_settings (id, legal_name, brand_name, owner_name, tax_mode_default, factory_address, show_exact_address, public_location_label, whatsapp_number, corporate_email, site_domain, working_capital_limit_idr, default_payment_term, grade_b_hpp_surcharge_idr, grade_b_sell_surcharge_idr, pe_coating_hpp_surcharge_idr, pe_coating_sell_surcharge_idr, custom_cad_hpp_per_m2_idr, custom_cad_sell_per_m2_idr, trial_offer_config_json, documents_json, updated_at) VALUES (${[
      s.id,
      s.legalName,
      s.brandName,
      s.ownerName,
      s.taxModeDefault,
      s.factoryAddress,
      s.showExactAddress,
      s.publicLocationLabel,
      s.whatsappNumber,
      s.corporateEmail,
      s.siteDomain,
      s.workingCapitalLimitIdr,
      s.defaultPaymentTerm,
      s.gradeBHppSurchargeIdr,
      s.gradeBSellSurchargeIdr,
      s.peCoatingHppSurchargeIdr,
      s.peCoatingSellSurchargeIdr,
      s.customCadHppPerM2Idr,
      s.customCadSellPerM2Idr,
      s.trialOfferConfigJson,
      s.documentsJson,
      s.updatedAt,
    ]
      .map(sqlEscape)
      .join(", ")});`
  );

  // 2. Pallet SKUs
  for (const sku of DEFAULT_PALLET_SKUS) {
    lines.push(
      `INSERT OR REPLACE INTO pallet_skus (id, code, name_id, name_en, category, length_mm, width_mm, height_mm, unit_weight_kg, static_load_kg, dynamic_load_kg, forklift_entry, lead_time_workdays, moq, hpp_grade_a_idr, price_moq_idr, price_tier_100_idr, price_tier_300_idr, is_active, sort_order) VALUES (${[
        sku.id,
        sku.code,
        sku.nameId,
        sku.nameEn,
        sku.category,
        sku.lengthMm,
        sku.widthMm,
        sku.heightMm,
        sku.unitWeightKg,
        sku.staticLoadKg,
        sku.dynamicLoadKg,
        sku.forkliftEntry,
        sku.leadTimeWorkdays,
        sku.moq,
        sku.hppGradeAIdr,
        sku.priceMoqIdr,
        sku.priceTier100Idr,
        sku.priceTier300Idr,
        sku.isActive,
        sku.sortOrder,
      ]
        .map(sqlEscape)
        .join(", ")});`
    );
  }

  // 3. Single CEO Admin User (PBKDF2-SHA256)
  const adminEmail = (process.env.ADMIN_SEED_EMAIL ?? "ceo@gunungmakmurabadi.id").toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD ?? "GMA-Bandung-2026!";
  const saltHex = "a1b2c3d4e5f60718293a4b5c6d7e8f90";
  const passwordHash = await hashPasswordPbkdf2(adminPassword, saltHex);
  const nowIso = "2026-12-16T10:00:00.000Z";

  lines.push(
    `INSERT OR REPLACE INTO admin_users (id, email, display_name, password_hash, password_salt, role, created_at, updated_at) VALUES (${[
      "admin-ceo-1",
      adminEmail,
      "Ishak Billik (CEO)",
      passwordHash,
      saltHex,
      "CEO",
      nowIso,
      nowIso,
    ]
      .map(sqlEscape)
      .join(", ")});`
  );

  // 4. 10 Anonymized West Java Target Accounts + 5 Buying Committee Seats + Trials + Sample DSRs
  for (const acc of WEST_JAVA_SEED_ACCOUNTS) {
    lines.push(
      `INSERT OR REPLACE INTO accounts (id, company_name, slug, industry, west_java_zone, industrial_estate, tier, is_fast_track_cashflow, eproc_portal, eproc_status, estimated_monthly_volume, primary_route, internal_notes, created_at, updated_at) VALUES (${[
        acc.id,
        acc.companyName,
        acc.slug,
        acc.industry,
        acc.westJavaZone,
        acc.industrialEstate,
        acc.tier,
        acc.isFastTrackCashflow,
        acc.eprocPortal,
        acc.eprocStatus,
        acc.estimatedMonthlyVolume,
        acc.primaryRoute,
        acc.internalNotes,
        daysAgoIso(30),
        daysAgoIso(1),
      ]
        .map(sqlEscape)
        .join(", ")});`
    );

    for (const role of BUYING_COMMITTEE_ROLES) {
      const seat = acc.engagedSeats.find((s) => s.role === role);
      const seatId = `${acc.id}-seat-${role.toLowerCase()}`;
      const lastTouch = seat?.lastTouchDaysAgo !== undefined ? daysAgoIso(seat.lastTouchDaysAgo) : null;
      lines.push(
        `INSERT OR REPLACE INTO buying_committee_contacts (id, account_id, seat_role, contact_name, job_title, email, whatsapp, is_primary_contact, engagement_status, last_touch_at, notes, created_at, updated_at) VALUES (${[
          seatId,
          acc.id,
          role,
          seat?.name ?? "",
          seat?.title ?? "",
          seat ? `${role.toLowerCase()}@${acc.slug}.example.id` : "",
          seat ? "+62 811-0000-0000" : "",
          Boolean(seat?.isPrimary),
          seat?.status ?? "UNIDENTIFIED",
          lastTouch,
          "",
          daysAgoIso(30),
          daysAgoIso(1),
        ]
          .map(sqlEscape)
          .join(", ")});`
      );
    }

    if (acc.trial) {
      const primary = acc.engagedSeats.find((s) => s.isPrimary) ?? acc.engagedSeats[0];
      lines.push(
        `INSERT OR REPLACE INTO trials (id, account_id, company_name, contact_name, contact_role, email, whatsapp, west_java_zone, trial_type, stage, sku_code, custom_dimensions, cargo_weight_kg, forklift_type, notes, uupdp_consent, consent_timestamp, consent_text_version, created_at, updated_at) VALUES (${[
          `trial-${acc.id}`,
          acc.id,
          acc.companyName,
          primary?.name ?? "Kontak QA [Sample]",
          primary?.title ?? "QA/Warehouse",
          `qa@${acc.slug}.example.id`,
          "+62 811-0000-0000",
          acc.westJavaZone,
          acc.trial.type,
          acc.trial.stage,
          acc.trial.skuCode,
          "",
          450,
          "4-Way Forklift & Hand Pallet Jack",
          "Sample seeded trial record for CRM verification",
          true,
          daysAgoIso(10),
          "UUPDP-2026-v1",
          daysAgoIso(10),
          daysAgoIso(2),
        ]
          .map(sqlEscape)
          .join(", ")});`
      );
    }

    // Create sample PIN-protected Digital Sales Room for first 3 accounts
    if (acc.id === "acc-01" || acc.id === "acc-02" || acc.id === "acc-04") {
      const pinCode = acc.id === "acc-01" ? "260101" : acc.id === "acc-02" ? "260102" : "260104";
      lines.push(
        `INSERT OR REPLACE INTO digital_sales_rooms (id, account_id, proposal_id, slug, is_active, pin_required, pin_hash, pin_code_admin, custom_roi_json, welcome_message_id, welcome_message_en, view_count, last_viewed_at, created_at, updated_at) VALUES (${[
          `dsr-${acc.id}`,
          acc.id,
          null,
          acc.slug,
          true,
          true,
          sha256Hex(`${acc.slug}:${pinCode}`),
          pinCode,
          null,
          `Ruang Penawaran & Analisis Cost-Down Khusus untuk ${acc.companyName}.`,
          `Dedicated Cost-Down & Engineering Proposal Room for ${acc.companyName}.`,
          0,
          null,
          daysAgoIso(5),
          daysAgoIso(1),
        ]
          .map(sqlEscape)
          .join(", ")});`
      );
    }
  }

  return lines.join("\n") + "\n";
}

async function main() {
  const scriptsDir = path.resolve(process.cwd(), "scripts");
  fs.mkdirSync(scriptsDir, { recursive: true });
  const sql = await buildSeedSql();
  const outPath = path.join(scriptsDir, "seed.sql");
  fs.writeFileSync(outPath, sql, "utf8");
  console.log(`Generated ${outPath} with ${WEST_JAVA_SEED_ACCOUNTS.length} West Java target accounts.`);
}

// Run when invoked directly via tsx
if (process.argv[1] && process.argv[1].endsWith("seed.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
