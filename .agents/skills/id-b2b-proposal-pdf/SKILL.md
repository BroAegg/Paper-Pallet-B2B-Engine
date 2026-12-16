---
name: id-b2b-proposal-pdf
description: Standards for the CV Gunung Makmur Abadi 10-page Indonesian B2B Proposal & Quotation PDF, lean bootstrapping cashflow guard, location privacy, and zero-fabrication governance rules.
---

# Indonesian B2B Proposal PDF & Cashflow Guard Standard

Use this skill whenever building or updating `/admin/proposals`, `/admin/settings`, or `@react-pdf/renderer` templates for the 10-page Engineering & Commercial Proposal and 2-page ROI Brief.

## 1. Entity, Privacy & Zero-Fabrication Rules
- **Legal Entity**: `CV Gunung Makmur Abadi` (Penanggung Jawab: `Ishak Billik`), 100% Paper Pallet specialist.
- **Address Privacy (`show_exact_address`)**: Default `false`. When `false`, NEVER print a street address in cover letters, footers, quotations, or JSON-LD. Render:
  `"Bandung Raya, Jawa Barat (Operasional Made-to-Order | Kunjungan Workshop Berdasarkan Janji Temu)"`.
- **No Fabricated Proof**: Never invent client logos, BBSPJI certificate numbers, or ISO numbers. Render clearly labeled `[PLACEHOLDER — UPLOAD REAL DOCUMENT IN ADMIN]` blocks until real files/URLs are saved in `company_settings`.
- **EU EUDR / PPWR Accuracy**: Never claim all wooden pallets carrying goods into the EU are banned by EUDR. State accurately: under `Delegated Regulation (EU) 2026/2102`, pallets used exclusively to carry goods are out of EUDR scope whereas standalone empty pallets are in scope unless made of 100% recycled paper fiber; **PPWR (12 Aug 2026)** mandates 10-day technical dossiers, Declaration of Conformity, and rewards Grade-A mono-material recyclability.

## 2. Two Material Grades & Honest Load Specs
- **Grade A — Eco-Recycled Industrial Grade (Default)**: 100% upcycled/reclaimed corrugated board (`1100×1100`, `1200×1000`, `1200×800`, and low-MOQ Custom Oversized `970×1630×150`, `1290×1630×150`, plus Custom CAD `P × L × T`).
- **Grade B — New Mill Export Grade**: New paper mill sheets for Pharma/F&B hygiene audits (editable HPP/sell surcharge).
- **Load Spec Honesty**: Static `2.000–3.000 kg`, Dynamic `800–1.000 kg`, **floor stacking & container stacking only** (explicitly note: not for high-rack beam without supporting deck board).

## 3. Private CEO Commercial Cockpit & Cashflow Guard (`cashflowGuard.ts`)
- NEVER leak `hpp`, `netMarginPct`, `cogsCoveragePct`, `kickbackBaseline`, or `cashflowWarning` into generated PDFs, public APIs, or Digital Sales Rooms.
- Default working-capital safety threshold: **`Rp 5.000.000 / bulan`** (editable in Admin Settings).
- Trigger a loud RED **Cashflow Guard Alert** whenever selecting credit terms (`NET_14`, `DISCOUNT_2_10_NET_30`, `NET_30`, `NET_60`, `PADI_UMKM`) causes receivable/HPP exposure to exceed the threshold.
- Default payment term: **`50% DP saat PO + 50% COD saat pengiriman`**, with **`60% DP + 40% COD`** prominently offered to cover ~98%+ of raw material COGS upfront.

## 4. Mandatory 10-Page A4 Proposal Structure
1. **Cover & Identity** (`CV Gunung Makmur Abadi`, Proposal No., Validity, Bandung Raya Made-to-Order badge)
2. **Executive Summary & Factory-Direct Cost-Down** (Zero broker markup, low MOQ Custom Oversized)
3. **Attached Export TCO, Air/Sea ROI & Scope 3 Carbon Brief** (with GLEC v3.2 + DESNZ 2025 disclaimer)
4. **Engineering Specifications & Safe Handling Guide** (Grade A/B, static/dynamic floor/container ratings, 2/4-way forklift, PE water-splash option)
5. **Commercial Quotation & Payment Schedule** (Explicit `Non-PKP / Tanpa PPN` OR `PMK 131/2024 Coretax Kode 04` breakdown)
6. **Zero-Risk Load Trial Program & QA Checklist** (1-Unit Qualified Free Sample or 5-Unit Test Pack 100% Credited to 1st PO)
7. **Lab Verification & ISO 8611 Proof Slot** (`[PLACEHOLDER]` or live uploaded proof)
8. **Export Regulatory Readiness** (100% ISPM-15 Exemption, accurate EUDR `2026/2102` & PPWR 2026 compliance)
9. **Pakta Integritas Anti-Suap (ISO 37001 / SMAP Aligned)** (Signed by Ishak Billik)
10. **Legal Vendor Pack Summary & Onboarding Workflow** (CV Akta, NIB KBLI 17022, NPWP, Lead Time 5–10 workdays)
