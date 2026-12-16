description: "Core architecture, Indonesian 2026 B2B packaging math, tax/UU PDP compliance, Cloudflare compatibility, and Definition of Done for the Paper Pallet B2B Revenue Engine."
AGENTS.md — Paper Pallet B2B Revenue Engine (Indonesia)
1. Mission & Product Identity
We are building a production-grade B2B Digital Marketing, Engineering Proposal Generator, Digital Sales Room (DSR), and Anti-Turnover Multi-Threading CRM platform for an Indonesian direct manufacturer of Honeycomb & Corrugated Paper Pallets based in Bandung, West Java.
Primary audience: Indonesian & multinational (PMA) Export Managers, Purchasing/Procurement Managers, QA/QC Engineers, Warehouse Heads, and ESG Leads across West Java industrial estates (Bandung Raya, Cimahi, Padalarang, Rancaekek, Purwakarta BIC/Indotaisei, Subang Smartpolitan, Karawang KIIC/Suryacipta, Cikarang Jababeka/EJIP/MM2100/GIIC).
Brand positioning: Factory-direct, zero-bribery corporate governance (ISO 37001 / SMAP aligned), lab-verified strength (BBSPJI Selulosa KAN & ISO 8611), 100% ISPM-15 exempt, 2026 EU PPWR/EUDR documentation-ready.
Language: Default Bahasa Indonesia (professional B2B manufacturing register) with clean English (EN) toggle on all public customer-facing pages and Digital Sales Rooms.
2. Tech Stack & Commercial-Safe Hosting Rules (Strict)
Framework: Next.js (App Router), TypeScript (strict: true), Tailwind CSS, Zod for schema validation.
Hosting target: Cloudflare Workers with Static Assets / Cloudflare Pages via @opennextjs/cloudflare (100% commercial-safe free tier, zero DB auto-pause).
DO NOT use the deprecated @cloudflare/next-on-pages adapter.
DO NOT rely on Vercel-only features (no PPR / Partial Pre-rendering, no Vercel KV, no proprietary image optimizer assumptions).
Database layer: Drizzle ORM targeting Cloudflare D1 (SQLite) for zero-pause production reliability, with a clean repository pattern in src/lib/db/ so Postgres/Supabase Pro can be swapped later without rewriting business logic.
PDF Generation: Deterministic, print-grade A4 PDF generation using @react-pdf/renderer (or clean browser-verified A4 print template compatible with edge/client rendering) producing crisp 10-page Indonesian B2B Proposals and Quotations with zero broken page breaks.
Charts/Visuals: Recharts or lightweight SVG charts with clean tabular numerals (tabular-nums).
Security & Auth: Protect /admin/* routes (Proposal Generator & Multi-Threading CRM) with signed HttpOnly session cookies and strong password hashing (Web Crypto PBKDF2/scrypt compatible with Cloudflare Workers runtime). Never expose internal COGS/HPP or CRM notes to public APIs or Digital Sales Rooms.
3. Immutable Domain Formulas & Indonesian 2026 Regulatory Logic
All calculator engines (src/lib/calculators/) MUST be pure TypeScript functions with 100% unit test coverage (Vitest) using these exact verified rules:
A. Air Freight Chargeable Weight & Export TCO Engine
Volumetric Weight (IATA standard): volWeightKg = (lengthCm * widthCm * (cargoHeightCm + palletHeightCm)) / 6000
Default pallet heights: Paper Pallet = 10 cm, Wood Pallet = 15 cm, Plastic One-Way = 12 cm.
Default unit weights (120x100 cm): Paper Pallet = 6.5 kg (range 5–9 kg), New Wood ISPM-15 = 22.0 kg, Used Wood + HT = 23.0 kg, Plastic One-Way = 8.5 kg.
Chargeable Weight: Math.max(cargoNetWeightKg + palletWeightKg, volWeightKg)
Default 2026 Reference Rates (fully editable by user/admin, default exchange rate Rp 18.400 / USD):
Air Freight CGK -> Europe/Rotterdam: Rp 145.470 / kg
Air Freight CGK -> USA: Rp 147.200 / kg (~USD 8/kg midpoint estimate)
Air Freight CGK -> Japan (indicative East Asia corridor proxy): Rp 82.800 / kg (~USD 4.50/kg reference)
Air Freight CGK -> Australia: Rp 82.800 / kg (~USD 4.50/kg midpoint estimate)
Sea Freight FCL 40ft comparison:
Must account for unit price, ISPM-15 HT/fumigation cost (Rp 0 for paper; Rp 20.000–35.000/unit separate HT or Rp 3.500.000–5.000.000 per 40ft container fumigation for untreated wood), inbound storage density (up to 1.500 empty paper pallets per 40ft container vs ~500 wood), and optional destination disposal fee (Rp 0 paper cardboard recycling stream vs Rp 35.000 wood / Rp 25.000 plastic).
B. Scope 3 Carbon Footprint Engine (GLEC v3.2 + UK DESNZ 2025)
Long-haul Air Freight (>1,500 km): 0.608 kg CO2e / tonne-km (CGK-EU 11.350 km, CGK-US 15.000 km, CGK-JP 5.800 km, CGK-AU 5.500 km).
Road Trucking (Articulated HGV diesel): 0.107 kg CO2e / tonne-km.
Cradle-to-Gate Material Factors (UK DESNZ 2025): Recycled Cardboard/Paper = 1.10 kg CO2e/kg, Virgin Board = 1.20 kg CO2e/kg, Virgin HDPE Plastic = 3.10 kg CO2e/kg.
Always display a transparent methodology & anti-greenwashing note ("Estimasi berbasis GLEC Framework v3.2 & UK DESNZ 2025; keunggulan karbon maksimal tercapai pada kargo udara dan daur ulang kertas tertutup di negara tujuan; bukan sertifikat audit LCA resmi").
C. Indonesian Tax Engine (PMK 131/2024 & Coretax DJP — Kode Faktur 04)
Paper pallets are non-luxury B2B taxable goods (BKP non-mewah).
Quotation & Invoice calculation MUST explicitly display:
Harga Jual / Subtotal = sum(qty * unitPrice)
DPP Nilai Lain (11/12) = Math.round(subtotal * 11 / 12)
PPN 12% (Kode Faktur 04) = Math.round(dppNilaiLain * 0.12) (effectively 11% of Subtotal)
Grand Total = subtotal + ppn
Never silently bill 12% flat on full selling price for standard B2B packaging.
D. Legal & Compliance Guardrails (UU PDP No. 27/2022 & EU EUDR/PPWR Accuracy)
Every public lead form (ROI PDF download, Free 5-Unit Load Trial, RFQ) MUST include an unchecked-by-default explicit consent checkbox compliant with UU PDP No. 27/2022 (stating data purpose, retention, and right to withdraw/delete) and store consent_timestamp and consent_text_version in the database.
Never claim that "all wooden pallets carrying goods into the EU are banned by EUDR". State accurately: under Delegated Regulation (EU) 2026/2102, pallets used exclusively to carry goods are out of EUDR scope, whereas standalone empty pallets are in scope unless made of 100% recycled paper fiber; meanwhile PPWR (live 12 August 2026) mandates technical dossiers (10-day retrieval), Declaration of Conformity, and rewards Grade-A mono-material recyclability.
4. UI/UX & Engineering Quality Standards
Aesthetic: Industrial-Grade Precision B2B (clean white #FFFFFF, crisp slate #0F172A, industrial royal blue #1D4ED8, eco-emerald #059669 for savings/carbon, warm amber #D97706 for warnings). Zero cheesy stock-photo clutter.
Mobile-responsive: Purchasing and Warehouse Managers frequently open Digital Sales Rooms and Trial Forms on smartphones inside factories (test at 375px and 1280px).
All Indonesian currency formatted strictly as Rp 1.234.567 (id-ID locale).
5. Negative Constraints (DO NOT VIOLATE)
Do NOT install bloated UI libraries, Node-only native binary packages that break Cloudflare Workers, or paid third-party SaaS dependencies without approval.
Do NOT fabricate fake client logos, fake BBSPJI certificate numbers, or fake ISO certificates—use clearly labeled [PLACEHOLDER — UPLOAD REAL DOCUMENT IN ADMIN] slots until the CEO uploads real files.
Do NOT skip unit tests for financial/tax/carbon calculators.
6. Definition of Done (Mandatory Verification Loop)
Before declaring any phase complete, you MUST run and pass all of the following without errors:
npm run typecheck (zero TypeScript errors)
npm test (all Vitest unit tests passing for TCO, Volumetric, Carbon, Tax PMK 131/2024, and Multi-Threading CRM rules)
npm run build (clean production build verified compatible with Cloudflare Workers / OpenNext deployment)
/browser visual verification on desktop (1280px) and mobile (375px), checking zero console errors, zero horizontal overflow, working interactive calculator, and clean PDF preview rendering.
