---
name: multithreading-crm-rules
description: Anti-turnover 5-seat Buying Committee health scoring, West Java Zone 1-3 & Fast-Track Cashflow segmentation, Zero-Risk Trial lifecycle, and PIN-protected Digital Sales Room isolation rules.
---

# Anti-Turnover Multi-Threading CRM & Digital Sales Room Rules

Use this skill whenever modifying `src/lib/crm/`, `/admin/crm`, `/room/[slug]`, or CRM database repositories.

## 1. Multi-Threading Health Engine (`src/lib/crm/multiThreadingHealth.ts`)
- Every factory account tracks **5 distinct Buying Committee seats**:
  1. `EXPORT_LOGISTICS` (Export / Logistics Manager)
  2. `PURCHASING` (Purchasing / Procurement Manager)
  3. `QA_QC_ENGINEER` (QA / QC / Packaging Engineer)
  4. `WAREHOUSE_HEAD` (Warehouse / PPIC Head)
  5. `ESG_DIRECTOR` (ESG Lead / Plant Director)
- Active engaged statuses: `ENGAGED` or `CHAMPION` (`UNIDENTIFIED` and `IDENTIFIED` do NOT count as engaged).
- **Hardcoded Risk Rules**:
  - Return `HIGH_RISK` (`HIGH TURNOVER RISK (SINGLE-THREAD)`) if:
    - Fewer than **3** distinct Buying Committee roles are engaged (`engagedRoleCount < 3`), **OR**
    - The primary contact (or most recent account touchpoint) has been inactive for **more than 14 days** (`daysSinceLastTouch > 14`).
  - Return `HEALTHY` (`MULTI-THREADED`) only when `engagedRoleCount >= 3` AND `daysSinceLastTouch <= 14`.

## 2. West Java ICP Segmentation & Bootstrapping Prioritization
- **Zones**:
  - `ZONE_1_BANDUNG_RAYA`: Bandung Raya, Cimahi, Padalarang, Rancaekek
  - `ZONE_2_PURWAKARTA_SUBANG`: Purwakarta (BIC, Indotaisei), Subang Smartpolitan / Patimban Corridor
  - `ZONE_3_KARAWANG_CIKARANG`: Karawang (KIIC, Suryacipta), Cikarang / Bekasi (Jababeka, EJIP, MM2100, GIIC)
- **Tiers**: `TIER_1_AIR_FREIGHT`, `TIER_2_SEA_EXPORT`, `TIER_3_B2B2B_PARTNER` (forwarders, carton box plants).
- **Fast-Track Cashflow Flag (`isFastTrackCashflow`)**: Highlights accounts suited for rapid cash conversion during bootstrapping (Low MOQ Custom Oversized, B2B2B forwarder/box partners, or factories without lengthy upfront facility audits).
- **e-Procurement Portals**: Track `PADI_UMKM`, `BIO_FARMA`, `KALBE`, `ASTRA`, `COUPA_ARIBA`, `NONE` — default status `NOT_REGISTERED_YET`.

## 3. Zero-Risk Load Trial Lifecycle
- Trial types: `FREE_1_UNIT` (1 unit sampel terkualifikasi) or `PAID_5_UNIT_CREDITED` (paket uji 5 unit, biaya 100% dipotong di PO pertama).
- Ordered stages: `REQUESTED -> DELIVERED -> TESTED -> SIGNED_OFF -> BOM_LOCKED -> REPEAT_PO`.

## 4. Digital Sales Room (`/room/[slug]`) Security & Data Isolation
- Every DSR MUST set `robots: noindex, nofollow`.
- Default **6-digit PIN protection ON** per prospect (`pinRequired = true`); verify PIN with constant-time comparison and set a signed `HttpOnly` unlock cookie scoped to that slug.
- **Strict Public Projection**: NEVER query or serialize `hpp`, `internalCostingJson`, `netMarginPct`, `cashflowWarning`, `internalNotes`, `buyingCommitteeContacts` emails/notes, or `factoryAddress` (when `showExactAddress = false`) into DSR responses.
