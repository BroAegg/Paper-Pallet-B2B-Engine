/**
 * Realistic West Java B2B Seed Generator (10 Anonymized Sample Target Accounts across Zones 1–3)
 * Generates `scripts/seed.sql` which can be executed directly against local or remote Cloudflare D1:
 *   npm run db:seed:local
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DEFAULT_COMPANY_SETTINGS, DEFAULT_PALLET_SKUS } from "./defaults";
import { BUYING_COMMITTEE_ROLES } from "../crm/multiThreadingHealth";
import { WEST_JAVA_SEED_ACCOUNTS } from "./seedData";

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

async function buildSeedSql(): Promise<string> {
  const lines: string[] = [
    "-- Auto-generated Cloudflare D1 seed for CV Gunung Makmur Abadi (Paper Pallet B2B OS)",
    "-- Safe to re-run via INSERT OR REPLACE",
    "",
  ];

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

if (process.argv[1] && process.argv[1].endsWith("seed.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
