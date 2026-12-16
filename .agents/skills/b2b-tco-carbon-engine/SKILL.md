---
name: b2b-tco-carbon-engine
description: Immutable B2B export TCO, IATA air freight volumetric weight, Sea FCL 40ft comparison, GLEC v3.2 + UK DESNZ 2025 Scope 3 carbon, and Indonesian tax (Non-PKP & PMK 131/2024 Coretax Kode 04) calculation rules.
---

# B2B Export TCO, Scope 3 Carbon & Indonesian Tax Engine

Use this skill whenever adding, modifying, or debugging calculation logic in `src/lib/calculators/` or connecting UI/PDF views to financial or environmental metrics.

## 1. Architectural Invariants
- All calculators live in `src/lib/calculators/` as **pure, deterministic TypeScript functions** (zero DB, zero network, zero `Date.now()` side effects).
- Every formula change MUST include Vitest unit tests in `tests/` and pass `npm test` + `npm run typecheck`.
- Format all Indonesian currency strictly as `Rp 1.234.567` (`id-ID` locale via `src/lib/format/currency.ts`).

## 2. Air Freight Chargeable Weight & Export TCO (`tcoEngine.ts`)
- **IATA Volumetric Weight**:
  `volWeightKg = (lengthCm * widthCm * (cargoHeightCm + palletHeightCm)) / 6000`
- **Chargeable Weight**:
  `Math.max(cargoNetWeightKg + palletWeightKg, volWeightKg)`
- **Reference Defaults (fully editable by user/admin)**:
  - Reference heights: Paper Pallet = `10 cm` (IATA benchmark constant; CV Gunung Makmur Abadi factory UI allows `10–15 cm`, default `12 cm`), Wood Pallet = `15 cm`, Plastic One-Way = `12 cm`.
  - Reference unit weights (`120 × 100 cm`): Paper = `6.5 kg` (range `5–9 kg`), New Wood ISPM-15 = `22.0 kg`, Used Wood + HT = `23.0 kg`, Plastic One-Way = `8.5 kg`.
  - Default 2026 rates (at `Rp 18.400 / USD`):
    - `CGK -> Europe/Rotterdam`: `Rp 145.470 / kg`
    - `CGK -> USA`: `Rp 147.200 / kg`
    - `CGK -> Japan (East Asia proxy)`: `Rp 82.800 / kg`
    - `CGK -> Australia`: `Rp 82.800 / kg`
- **Sea Freight FCL 40ft Comparison**:
  - Accounts for unit price, ISPM-15 HT/fumigation (`Rp 0` paper vs `Rp 20.000–35.000/unit` HT or `Rp 3.500.000–5.000.000` per 40ft fumigation), inbound empty-pallet density (`1.500` paper vs `500` wood per 40ft), and optional destination disposal (`Rp 0` paper cardboard stream vs `Rp 35.000` wood / `Rp 25.000` plastic).

## 3. Scope 3 Carbon Engine (`carbonEngine.ts`)
- **GLEC Framework v3.2**:
  - Long-haul Air Freight (`>1,500 km`): `0.608 kg CO2e / tonne-km`
  - Corridors: `CGK-EU 11,350 km`, `CGK-US 15,000 km`, `CGK-JP 5,800 km`, `CGK-AU 5,500 km`
  - Articulated HGV Diesel Trucking: `0.107 kg CO2e / tonne-km`
- **UK DESNZ 2025 Cradle-to-Gate Material Factors**:
  - Recycled Cardboard/Paper = `1.10 kg CO2e/kg`
  - Virgin Board = `1.20 kg CO2e/kg`
  - Virgin HDPE Plastic = `3.10 kg CO2e/kg`
- **Mandatory Anti-Greenwashing Disclosure**: Always render the methodology note stating estimates follow GLEC v3.2 & UK DESNZ 2025, maximum savings occur in air cargo and closed-loop recycling, and output is not a formal audited LCA certificate.

## 4. Indonesian Tax Engine (`taxCoretaxEngine.ts`)
- **Default Bootstrapping Mode (`NON_PKP`)**:
  - `CV Gunung Makmur Abadi` currently operates as Non-PKP: `dppNilaiLain = 0`, `ppn = 0`, `grandTotal = subtotal`, with explicit `Non-PKP (Tanpa PPN)` disclosure.
- **Enterprise PKP Mode (`PKP_CORETAX_04` — PMK 131/2024)**:
  - Paper pallets are non-luxury B2B taxable goods (`BKP non-mewah`).
  - `dppNilaiLain = Math.round(subtotal * 11 / 12)`
  - `ppn = Math.round(dppNilaiLain * 0.12)` (effective `11%` of subtotal, Kode Faktur `04`)
  - `grandTotal = subtotal + ppn`
  - NEVER silently apply flat `12%` on full subtotal for standard B2B packaging.
