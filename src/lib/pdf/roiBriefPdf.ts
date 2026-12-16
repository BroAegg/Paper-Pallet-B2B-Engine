/**
 * Deterministic 2-Page A4 Cost-Down Business Case PDF Generator (Client-Side via jsPDF)
 * Strictly enforces:
 * - Zero leaked street address (uses displayedLocation from public settings)
 * - Zero leaked internal HPP/COGS
 * - Exact GLEC v3.2 + UK DESNZ 2025 anti-greenwashing methodology note
 * - Accurate EU EUDR (Delegated Reg (EU) 2026/2102) & PPWR (12 Aug 2026) facts
 */

import { jsPDF } from "jspdf";
import { formatIdr, formatNumberId } from "@/lib/format/currency";
import type { AirFreightResult, SeaFcl40ftResult, TransportMode } from "@/lib/calculators/tcoEngine";
import type { CarbonEngineResult } from "@/lib/calculators/carbonEngine";

export interface RoiBriefPdfPayload {
  locale: "id" | "en";
  companyName: string;
  contactName: string;
  contactRole: string;
  corporateEmail: string;
  displayedLocation: string;
  legalName: string;
  ownerName: string;
  transportMode: TransportMode;
  routeLabel: string;
  baselineLabel: string;
  materialGradeLabel: string;
  monthlyVolume: number;
  paperPalletHeightCm: number;
  cargoNetWeightKg: number;
  cargoHeightCm: number;
  airResult: AirFreightResult;
  seaResult: SeaFcl40ftResult;
  carbonResult: CarbonEngineResult;
}

export function downloadRoiBriefPdf(payload: RoiBriefPdfPayload): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const isId = payload.locale === "id";
  const todayStr = new Date().toLocaleDateString(isId ? "id-ID" : "en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const isAir = payload.transportMode === "AIR_FREIGHT";
  const savingsPerPallet = isAir
    ? payload.airResult.totalTcoSavingsPerPalletIdr
    : payload.seaResult.totalTcoSavingsPerPalletIdr;
  const monthlySavings = isAir
    ? payload.airResult.monthlySavingsIdr
    : payload.seaResult.monthlySavingsIdr;
  const annualSavings = isAir
    ? payload.airResult.annualSavingsIdr
    : payload.seaResult.annualSavingsIdr;

  // ==================== PAGE 1: EXECUTIVE COST-DOWN BUSINESS CASE ====================
  // Top Navy Header Band
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 34, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text(payload.legalName.toUpperCase(), 15, 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text(payload.displayedLocation, 15, 20.5);
  doc.text(
    isId
      ? "Dokumen Analisis Export Cost-Down & Karbon Scope 3 (2 Halaman)"
      : "Export Cost-Down & Scope 3 Carbon Business Case (2 Pages)",
    15,
    27
  );

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(todayStr, 195, 14, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setTextColor(52, 211, 153);
  doc.text("100% ISPM-15 EXEMPT", 195, 20.5, { align: "right" });

  // Prepared For Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(15, 42, 180, 24, 2, 2, "FD");
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text(isId ? "DISIAPKAN KHUSUS UNTUK:" : "PREPARED EXCLUSIVELY FOR:", 20, 49);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.text(payload.companyName, 20, 56);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    `${payload.contactName} (${payload.contactRole}) • ${payload.corporateEmail}`,
    20,
    62
  );

  // Executive KPI Strip (3 cards)
  const kpiY = 74;
  const kpiW = 57;
  const kpis = [
    {
      label: isId ? "ESTIMASI HEMAT / TAHUN" : "EST. ANNUAL SAVINGS",
      value: formatIdr(annualSavings),
      sub: `${formatIdr(monthlySavings)} / ${isId ? "bulan" : "month"}`,
      bg: [5, 150, 105] as [number, number, number],
    },
    {
      label: isId ? "HEMAT TCO / PALLET" : "TCO SAVINGS / PALLET",
      value: formatIdr(savingsPerPallet),
      sub: `${payload.monthlyVolume} pallets / ${isId ? "bln" : "mo"}`,
      bg: [29, 78, 216] as [number, number, number],
    },
    {
      label: isId ? "REDUKSI KARBON SCOPE 3" : "SCOPE 3 CARBON SAVED",
      value: `${formatNumberId(payload.carbonResult.annualCo2SavedTonnes, 2)} t CO2e`,
      sub: `${formatNumberId(payload.carbonResult.totalCo2SavedKgPerPallet, 1)} kg / pallet`,
      bg: [15, 23, 42] as [number, number, number],
    },
  ];

  kpis.forEach((k, idx) => {
    const x = 15 + idx * (kpiW + 4.5);
    doc.setFillColor(k.bg[0], k.bg[1], k.bg[2]);
    doc.roundedRect(x, kpiY, kpiW, 28, 2, 2, "F");
    doc.setTextColor(226, 232, 240);
    doc.setFontSize(7.5);
    doc.setFont("helvetica", "bold");
    doc.text(k.label, x + 4, kpiY + 7);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.text(k.value, x + 4, kpiY + 16);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(k.sub, x + 4, kpiY + 23);
  });

  // Simulation Parameters Section
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(
    isId ? "1. Parameter Simulasi & Profil Muatan" : "1. Simulation Parameters & Cargo Profile",
    15,
    114
  );

  const paramRows: Array<[string, string]> = [
    [isId ? "Moda Transportasi" : "Transport Mode", isAir ? "Air Freight (IATA / 6000)" : "Sea Freight FCL 40ft"],
    [isId ? "Rute Ekspor" : "Export Route", payload.routeLabel],
    [isId ? "Pallet Baseline Saat Ini" : "Current Baseline Pallet", payload.baselineLabel],
    [isId ? "Grade Paper Pallet GMA" : "GMA Paper Pallet Grade", payload.materialGradeLabel],
    [
      isId ? "Profil Muatan & Tinggi Deck" : "Cargo Profile & Deck Height",
      `${payload.cargoNetWeightKg} kg net | Stack ${payload.cargoHeightCm} cm | Paper Deck ${payload.paperPalletHeightCm} cm`,
    ],
    [isId ? "Volume Bulanan" : "Monthly Volume", `${payload.monthlyVolume} pallets / month`],
  ];

  let y = 120;
  doc.setFontSize(9);
  paramRows.forEach(([k, v], i) => {
    if (i % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(15, y - 4, 180, 7.5, "F");
    }
    doc.setFont("helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text(k, 18, y + 1);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(v, 85, y + 1);
    y += 7.5;
  });

  // Breakdown Table (Air Chargeable Weight OR Sea FCL 40ft)
  y += 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(
    isAir
      ? isId
        ? "2. Rincian Berat Tertagih (Actual vs Volumetric IATA / 6000)"
        : "2. Chargeable Weight Breakdown (Actual vs IATA Volumetric / 6000)"
      : isId
        ? "2. Rincian TCO Sea Freight FCL 40ft & Kepadatan Gudang"
        : "2. Sea Freight FCL 40ft TCO & Warehouse Density Breakdown",
    15,
    y
  );
  y += 6;

  const breakdownRows: Array<[string, string]> = isAir
    ? [
        [
          isId ? "Berat Aktual (Baseline vs Paper)" : "Actual Weight (Baseline vs Paper)",
          `${payload.airResult.baseline.actualWeightKg} kg vs ${payload.airResult.paper.actualWeightKg} kg (Hemat ${payload.airResult.actualWeightSavedKg} kg)`,
        ],
        [
          isId ? "Berat Volumetrik (Baseline vs Paper)" : "Volumetric Weight (Baseline vs Paper)",
          `${payload.airResult.baseline.volumetricWeightKg} kg vs ${payload.airResult.paper.volumetricWeightKg} kg (Hemat ${payload.airResult.volumetricWeightSavedKg} kg)`,
        ],
        [
          isId ? "Dasar Tagihan Maskapai (Chargeable)" : "Airline Billed Basis (Chargeable)",
          `${payload.airResult.baseline.chargeableWeightKg} kg [${payload.airResult.baseline.billedBasis}] vs ${payload.airResult.paper.chargeableWeightKg} kg [${payload.airResult.paper.billedBasis}]`,
        ],
        [
          isId ? "Penghematan Murni Air Freight / Pallet" : "Pure Air Freight Savings / Pallet",
          `${formatIdr(payload.airResult.pureFreightSavingsPerPalletIdr)} (${payload.airResult.chargeableWeightSavedKg} kg × ${formatIdr(payload.airResult.routeRateIdrPerKg)}/kg)`,
        ],
        [
          isId ? "Selisih Harga Unit + ISPM-15 + Disposal" : "Unit Price + ISPM-15 + Disposal Delta",
          formatIdr(payload.airResult.palletCostDeltaPerPalletIdr),
        ],
        [
          isId ? "Kepadatan Penyimpanan Pallet Kosong" : "Empty Pallet Storage Density Gain",
          `${payload.airResult.emptyStorageDensityMultiplier}× (1.500 Paper vs 500 Kayu per 40ft)`,
        ],
      ]
    : [
        [
          isId ? "Total Biaya Baseline / Pallet" : "Baseline Total Cost / Pallet",
          formatIdr(payload.seaResult.baselineTotalPerPalletIdr),
        ],
        [
          isId ? "Total Biaya Paper Pallet / Pallet" : "Paper Pallet Total Cost / Pallet",
          formatIdr(payload.seaResult.paperTotalPerPalletIdr),
        ],
        [
          isId ? "Penghematan ISPM-15 / Fumigasi" : "ISPM-15 / Fumigation Saved",
          formatIdr(payload.seaResult.ispm15OrFumigationSavedPerPalletIdr),
        ],
        [
          isId ? "Penghematan Biaya Buang Tujuan" : "Destination Disposal Saved",
          formatIdr(payload.seaResult.disposalSavedPerPalletIdr),
        ],
        [
          isId ? "Reduksi Ruang Gudang Pallet Kosong" : "Empty Storage Space Reduction",
          `${payload.seaResult.emptyStorageSpaceReductionPct}% (1.500 vs ${payload.seaResult.emptyUnitsPer40ftBaseline} pcs / 40ft)`,
        ],
      ];

  doc.setFontSize(9);
  breakdownRows.forEach(([k, v], i) => {
    if (i % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(15, y - 4, 180, 7.5, "F");
    }
    doc.setFont("helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text(k, 18, y + 1);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(v, 92, y + 1);
    y += 7.5;
  });

  // Footer Page 1
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `${payload.legalName} • ${payload.displayedLocation} • Page 1 / 2`,
    105,
    287,
    { align: "center" }
  );

  // ==================== PAGE 2: SCOPE 3 CARBON, COMPLIANCE & ZERO-RISK TRIAL ====================
  doc.addPage();

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 22, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(
    isId
      ? "SCOPE 3 CARBON, KEPATUHAN EKSPOR 2026 & UJI BEBAN ZERO-RISK"
      : "SCOPE 3 CARBON, 2026 EXPORT COMPLIANCE & ZERO-RISK LOAD TRIAL",
    15,
    14
  );

  // Scope 3 Carbon Section
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(
    isId ? "3. Estimasi Reduksi Jejak Karbon Scope 3" : "3. Estimated Scope 3 Carbon Footprint Reduction",
    15,
    34
  );

  const carbonRows: Array<[string, string]> = [
    [
      isId ? "Reduksi Emisi Kargo Udara (GLEC v3.2)" : "Air Freight Emissions Saved (GLEC v3.2)",
      `${formatNumberId(payload.carbonResult.airFreightCo2SavedKgPerPallet, 2)} kg CO2e / pallet`,
    ],
    [
      isId ? "Selisih Material Cradle-to-Gate (DESNZ 2025)" : "Material Cradle-to-Gate Delta (DESNZ 2025)",
      `${formatNumberId(payload.carbonResult.materialCradleToGateCo2DeltaKgPerPallet, 2)} kg CO2e / pallet`,
    ],
    [
      isId ? "Total Reduksi Scope 3 / Tahun" : "Total Annual Scope 3 Reduction",
      `${formatNumberId(payload.carbonResult.annualCo2SavedTonnes, 2)} Tonnes CO2e (${formatNumberId(payload.carbonResult.annualCo2SavedKg, 0)} kg)`,
    ],
  ];

  let y2 = 41;
  doc.setFontSize(9);
  carbonRows.forEach(([k, v], i) => {
    if (i % 2 === 0) {
      doc.setFillColor(240, 253, 244);
      doc.rect(15, y2 - 4, 180, 7.5, "F");
    }
    doc.setFont("helvetica", "bold");
    doc.setTextColor(6, 95, 70);
    doc.text(k, 18, y2 + 1);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(v, 102, y2 + 1);
    y2 += 7.5;
  });

  // Anti-Greenwashing Disclosure Box
  y2 += 4;
  doc.setFillColor(255, 251, 235);
  doc.setDrawColor(245, 158, 11);
  doc.roundedRect(15, y2, 180, 22, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(146, 64, 14);
  doc.text(
    isId ? "CATATAN METODOLOGI & ANTI-GREENWASHING:" : "METHODOLOGY & ANTI-GREENWASHING DISCLOSURE:",
    19,
    y2 + 6
  );
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  const noteLines = doc.splitTextToSize(
    isId ? payload.carbonResult.methodologyNoteId : payload.carbonResult.methodologyNoteEn,
    172
  );
  doc.text(noteLines, 19, y2 + 11.5);

  // Section 4: Regulatory & Honest Engineering Limits
  y2 += 32;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(
    isId
      ? "4. Kepatuhan Ekspor 2026 & Batas Rekayasa Konservatif"
      : "4. 2026 Export Compliance & Conservative Engineering Limits",
    15,
    y2
  );

  y2 += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.8);
  doc.setTextColor(51, 65, 85);
  const complianceBullets = isId
    ? [
        "• 100% Bebas ISPM-15: Tidak memerlukan Heat Treatment (HT) atau fumigasi kayu.",
        "• EU EUDR (Delegated Regulation (EU) 2026/2102): Pallet pengangkut barang berada di luar cakupan EUDR; pallet kosong mandiri masuk cakupan kecuali berbahan 100% serat kertas daur ulang.",
        "• EU PPWR (12 Agustus 2026): Siap dossier teknis (akses 10 hari) & daur ulang mono-material Grade-A.",
        "• Batas Beban Jujur: Static 2.000–3.000 kg, Dynamic 800–1.000 kg. Khusus floor stacking & container stacking (bukan high-rack beam tanpa alas papan bantu).",
        "• Tata Kelola Anti-Suap (ISO 37001 / SMAP Aligned): Transaksi langsung pabrik tanpa komisi broker.",
      ]
    : [
        "• 100% ISPM-15 Exempt: Zero Heat Treatment (HT) or wood fumigation required.",
        "• EU EUDR (Delegated Regulation (EU) 2026/2102): Pallets exclusively carrying goods are out of EUDR scope; standalone empty pallets are in scope unless made of 100% recycled paper fiber.",
        "• EU PPWR (12 August 2026): 10-day technical dossier readiness & Grade-A mono-material recyclability.",
        "• Honest Load Limits: Static 2,000–3,000 kg, Dynamic 800–1,000 kg. Floor & container stacking only (not unsupported selective high-rack beams).",
        "• Zero-Bribery Governance (ISO 37001 / SMAP Aligned): Transparent factory-direct pricing.",
      ];

  for (const bullet of complianceBullets) {
    const wrapped = doc.splitTextToSize(bullet, 178);
    doc.text(wrapped, 16, y2);
    y2 += wrapped.length * 4.8 + 1.5;
  }

  // Section 5: Next Step — Zero-Risk Load Trial
  y2 += 6;
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(29, 78, 216);
  doc.roundedRect(15, y2, 180, 36, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(29, 78, 216);
  doc.text(
    isId
      ? "Langkah Selanjutnya: Program Uji Beban Zero-Risk"
      : "Next Step: Zero-Risk On-Site Load Trial Program",
    20,
    y2 + 8
  );
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.8);
  doc.setTextColor(30, 41, 59);
  const trialText = doc.splitTextToSize(
    isId
      ? "Validasi kekuatan pallet langsung bersama Tim Gudang & QA/QC Anda: pilih Gratis 1 Unit Sampel (Terkualifikasi) atau Paket Uji 5 Unit (Biaya 100% Dipotong di PO Pertama). Termin produksi default: 50% DP + 50% COD (Status Non-PKP / Tanpa PPN; siap Coretax Kode 04 bila PKP aktif)."
      : "Validate load performance directly with your Warehouse & QA/QC team: choose Free 1-Unit Qualified Sample or 5-Unit Load Test Pack (100% Credited on First PO). Default production terms: 50% DP + 50% COD.",
    170
  );
  doc.text(trialText, 20, y2 + 15);
  doc.setFont("helvetica", "bold");
  doc.text(
    `${payload.legalName} — Penanggung Jawab: ${payload.ownerName}`,
    20,
    y2 + 31
  );

  // Footer Page 2
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `${payload.legalName} • ${payload.displayedLocation} • Page 2 / 2`,
    105,
    287,
    { align: "center" }
  );

  const safeSlug = payload.companyName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  doc.save(`CV-GMA-ROI-Business-Case-${safeSlug || "export"}.pdf`);
}
