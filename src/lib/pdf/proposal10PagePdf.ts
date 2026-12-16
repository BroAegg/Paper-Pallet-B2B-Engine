/**
 * Deterministic 10-Page Print-Grade A4 Indonesian B2B Proposal & Commercial Quotation PDF Engine
 * Compliant with AGENTS.md & .agents/skills/id-b2b-proposal-pdf/SKILL.md:
 * - ZERO internal HPP, margin %, kickback baseline, or Cashflow Guard alerts printed
 * - Strictly respects showExactAddress = false (Bandung Raya Made-to-Order label)
 * - Strictly respects Non-PKP default vs PMK 131/2024 Coretax Kode 04 (DPP 11/12 × 12%)
 * - Zero fabricated certificates (explicit [PLACEHOLDER — UPLOAD REAL DOCUMENT IN ADMIN] slots)
 */

import { jsPDF } from "jspdf";
import { formatIdr, formatNumberId } from "@/lib/format/currency";
import type { TaxCalculationResult } from "@/lib/calculators/taxCoretaxEngine";
import type { CoatingOption, PaymentTermCode } from "@/lib/calculators/cashflowGuard";
import { PAYMENT_TERMS } from "@/lib/calculators/cashflowGuard";
import type { PaperMaterialGrade } from "@/lib/calculators/carbonEngine";
import { CARBON_METHODOLOGY_NOTE } from "@/lib/calculators/carbonEngine";
import type { DocumentProofSlot } from "@/lib/db/defaults";

export interface ProposalCommercialLine {
  skuCode: string;
  description: string;
  dimensionsMm: string;
  qty: number;
  unitPriceIdr: number;
  lineTotalIdr: number;
  leadTimeWorkdays: string;
}

export interface ProposalRoiAttachment {
  transportMode: "AIR_FREIGHT" | "SEA_FCL_40FT";
  routeLabel: string;
  baselineLabel: string;
  monthlyVolume: number;
  savingsPerPalletIdr: number;
  annualSavingsIdr: number;
  chargeableWeightSavedKg: number;
  annualCo2SavedTonnes: number;
}

export interface Proposal10PagePayload {
  proposalNumber: string;
  issueDateStr: string;
  validUntilStr: string;
  legalName: string;
  ownerName: string;
  displayedLocation: string;
  whatsappNumber: string;
  corporateEmail: string;
  siteDomain: string;
  prospectCompany: string;
  prospectContact: string;
  prospectEmail: string;
  industry: string;
  materialGrade: PaperMaterialGrade;
  coatingOption: CoatingOption;
  lines: ProposalCommercialLine[];
  tax: TaxCalculationResult;
  paymentTerm: PaymentTermCode;
  roi: ProposalRoiAttachment;
  documents: DocumentProofSlot[];
}

function drawPageChrome(
  doc: jsPDF,
  pageNumber: number,
  sectionTitle: string,
  payload: Proposal10PagePayload
) {
  // Top bar
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 20, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text(sectionTitle.toUpperCase(), 15, 12.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(payload.proposalNumber, 195, 12.5, { align: "right" });

  // Bottom footer
  doc.setDrawColor(226, 232, 240);
  doc.line(15, 281, 195, 281);
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`${payload.legalName} • ${payload.displayedLocation}`, 15, 287);
  doc.setFont("helvetica", "bold");
  doc.text(`Halaman ${pageNumber} / 10`, 195, 287, { align: "right" });
}

export function generateProposal10PagePdf(payload: Proposal10PagePayload): jsPDF {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const termSpec = PAYMENT_TERMS[payload.paymentTerm];
  const gradeLabel =
    payload.materialGrade === "GRADE_A_ECO"
      ? "Grade A — Eco-Recycled Industrial Grade (100% Upcycled Corrugated Board)"
      : "Grade B — New Mill Export Grade (Lembaran Pabrik Kertas Baru untuk Higienitas Ketat)";
  const coatingLabel =
    payload.coatingOption === "PE_WATER_SPLASH"
      ? "PE Water-Splash Coating / Laminasi Anti-Cipratan"
      : payload.coatingOption === "CORNER_PROTECTOR"
        ? "Standard Kraft + Corner/Edge Protector"
        : "Standard Industrial Kraft Liner";

  // ==================== PAGE 1: EXECUTIVE COVER ====================
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 112, "F");

  doc.setFillColor(29, 78, 216);
  doc.rect(15, 22, 42, 7, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text("100% BEBAS ISPM-15", 36, 26.8, { align: "center" });

  doc.setFontSize(22);
  doc.text("PROPOSAL REKAYASA &", 15, 46);
  doc.text("PENAWARAN KOMERSIAL B2B", 15, 56);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(148, 163, 184);
  doc.text(
    "Solusi Paper Pallet Ekspor Langsung Pabrik (Honeycomb & Corrugated Export Pallet)",
    15,
    68
  );
  doc.setFontSize(9.5);
  doc.setTextColor(52, 211, 153);
  doc.text(
    "Efisiensi Biaya Air/Sea Freight • Fleksibilitas Custom Oversized MOQ Rendah • Tata Kelola Anti-Suap",
    15,
    77
  );

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(payload.legalName.toUpperCase(), 15, 96);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  doc.text(payload.displayedLocation, 15, 102.5);

  // Prospect Details Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(15, 128, 180, 62, 3, 3, "FD");
  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("DISIAPKAN KHUSUS UNTUK:", 22, 138);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(16);
  doc.text(payload.prospectCompany, 22, 148);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Up. ${payload.prospectContact || "Tim Purchasing, Export & QA/QC"}`, 22, 156);
  doc.text(`Sektor Industri: ${payload.industry}`, 22, 163);
  if (payload.prospectEmail) {
    doc.text(`Email: ${payload.prospectEmail}`, 22, 170);
  }
  doc.setFont("helvetica", "bold");
  doc.setTextColor(29, 78, 216);
  doc.text(`Grade & Pelindung: ${gradeLabel.split("(")[0]?.trim()}`, 22, 180);

  // Document Metadata Grid
  const metaY = 204;
  const metaItems: Array<[string, string]> = [
    ["Nomor Dokumen", payload.proposalNumber],
    ["Tanggal Terbit", payload.issueDateStr],
    ["Berlaku Hingga", payload.validUntilStr],
    ["Status Pajak Penawaran", payload.tax.taxMode === "NON_PKP" ? "Non-PKP (Tanpa PPN)" : "PKP Coretax Kode 04 (PMK 131/2024)"],
    ["Penanggung Jawab", `${payload.ownerName} (${payload.legalName})`],
    ["Kontak Resmi", `${payload.corporateEmail} | WA: ${payload.whatsappNumber}`],
  ];
  doc.setFontSize(9);
  metaItems.forEach(([k, v], i) => {
    const rowY = metaY + i * 9;
    if (i % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(15, rowY - 4.5, 180, 8.5, "F");
    }
    doc.setFont("helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text(k, 19, rowY + 1);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(v, 76, rowY + 1);
  });

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text("Dokumen Rahasia Komersial B2B • Halaman 1 / 10", 105, 286, { align: "center" });

  // ==================== PAGE 2: EXECUTIVE SUMMARY ====================
  doc.addPage();
  drawPageChrome(doc, 2, "01. Ringkasan Eksekutif & Keunggulan Langsung Pabrik", payload);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Mengapa Beralih ke Paper Pallet Langsung Pabrik?", 15, 34);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const execIntro = doc.splitTextToSize(
    `${payload.legalName} beroperasi sebagai produsen spesialis 100% Paper Pallet (Honeycomb & Corrugated Export Pallet) berbasis di Bandung Raya, Jawa Barat. Kami membangun model suplai langsung pabrik (made-to-order) tanpa perantara broker untuk memberikan struktur harga paling kompetitif sekaligus transparansi penuh bagi tim Purchasing, Export, QA/QC, dan Gudang ${payload.prospectCompany}.`,
    180
  );
  doc.text(execIntro, 15, 43);

  const pillars = [
    [
      "1. Pemangkasan Biaya Air & Sea Freight Secara Terukur",
      "Bobot paper pallet 5,5–6,5 kg (vs kayu 22–23 kg) memangkas berat tertagih kargo udara hingga 15,5 kg/pallet dan membebaskan kargo laut dari biaya Heat Treatment/fumigasi ISPM-15.",
    ],
    [
      "2. Fleksibilitas Ukuran Custom Oversized dengan MOQ Rendah (15–30 pcs)",
      "Berbeda dari pemasok massal yang mewajibkan MOQ ratusan unit, lini made-to-order kami melayani ukuran non-standar (mis. 970×1630×150 mm atau 1290×1630×150 mm) mulai 15–30 pcs.",
    ],
    [
      "3. Pilihan 2 Grade Material Sesuai Kebutuhan Audit Industri",
      "Tersedia Grade A — Eco-Recycled Industrial Grade (efisiensi biaya maksimal) dan Grade B — New Mill Export Grade (lembaran baru pabrik kertas khusus audit higienitas Farmasi/F&B).",
    ],
    [
      "4. Efisiensi Gudang Kosong 3× Lipat & Nol Biaya Buang Tujuan",
      "Satu kontainer 40ft menampung hingga 1.500 unit paper pallet kosong (vs ~500 pallet kayu), dan di negara tujuan dapat langsung masuk aliran daur ulang kertas dengan biaya buang Rp 0.",
    ],
    [
      "5. Tata Kelola Anti-Suap (Selaras ISO 37001 / SMAP)",
      "Seluruh penawaran diterbitkan secara transparan tanpa komisi bawah meja, sehingga seluruh efisiensi harga langsung masuk ke penghematan anggaran perusahaan Anda.",
    ],
  ];

  let p2y = 70;
  pillars.forEach(([title, body]) => {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(15, p2y, 180, 32, 2, 2, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(29, 78, 216);
    doc.text(title!, 20, p2y + 8);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    const wrapped = doc.splitTextToSize(body!, 170);
    doc.text(wrapped, 20, p2y + 15);
    p2y += 37;
  });

  // ==================== PAGE 3: ATTACHED EXPORT TCO & SCOPE 3 CARBON ====================
  doc.addPage();
  drawPageChrome(doc, 3, "02. Analisis Export TCO, Air/Sea ROI & Scope 3 Carbon", payload);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(`Simulasi Cost-Down Khusus ${payload.prospectCompany}`, 15, 34);

  // 3 KPI Boxes
  const p3Cards = [
    {
      label: "ESTIMASI HEMAT / TAHUN",
      val: formatIdr(payload.roi.annualSavingsIdr),
      sub: `${payload.roi.monthlyVolume} pallet/bulan`,
      rgb: [5, 150, 105] as [number, number, number],
    },
    {
      label: "PENGHEMATAN / PALLET",
      val: formatIdr(payload.roi.savingsPerPalletIdr),
      sub: payload.roi.transportMode === "AIR_FREIGHT" ? `Hemat ${payload.roi.chargeableWeightSavedKg} kg tertagih` : "Bebas ISPM-15 & Disposal",
      rgb: [29, 78, 216] as [number, number, number],
    },
    {
      label: "REDUKSI SCOPE 3 / THN",
      val: `${formatNumberId(payload.roi.annualCo2SavedTonnes, 2)} t CO2e`,
      sub: "GLEC v3.2 + DESNZ 2025",
      rgb: [15, 23, 42] as [number, number, number],
    },
  ];
  p3Cards.forEach((c, idx) => {
    const x = 15 + idx * 61.5;
    doc.setFillColor(c.rgb[0], c.rgb[1], c.rgb[2]);
    doc.roundedRect(x, 42, 57, 29, 2, 2, "F");
    doc.setTextColor(226, 232, 240);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.text(c.label, x + 4, 49);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11.5);
    doc.text(c.val, x + 4, 58);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(c.sub, x + 4, 65.5);
  });

  const roiTable: Array<[string, string]> = [
    ["Moda Transportasi Acuan", payload.roi.transportMode === "AIR_FREIGHT" ? "Air Freight (Formula IATA Volumetric / 6000)" : "Sea Freight FCL 40ft"],
    ["Koridor / Rute Ekspor", payload.roi.routeLabel],
    ["Pallet Baseline Dibandingkan", payload.roi.baselineLabel],
    ["Volume Estimasi Bulanan", `${payload.roi.monthlyVolume} pallet / bulan (${payload.roi.monthlyVolume * 12} pallet / tahun)`],
    ["Penghematan Berat Tertagih / Pallet", payload.roi.transportMode === "AIR_FREIGHT" ? `${payload.roi.chargeableWeightSavedKg} kg / pallet` : "Bebas biaya HT/Fumigasi & 3× efisiensi simpan kosong"],
    ["Estimasi Penghematan TCO / Pallet", formatIdr(payload.roi.savingsPerPalletIdr)],
    ["Estimasi Penghematan TCO / Tahun", formatIdr(payload.roi.annualSavingsIdr)],
    ["Estimasi Reduksi Emisi Scope 3 / Tahun", `${formatNumberId(payload.roi.annualCo2SavedTonnes, 2)} Tonnes CO2e`],
  ];

  let p3y = 84;
  doc.setFontSize(9);
  roiTable.forEach(([k, v], i) => {
    if (i % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(15, p3y - 4.5, 180, 8.5, "F");
    }
    doc.setFont("helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text(k, 19, p3y + 1);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(v, 95, p3y + 1);
    p3y += 8.5;
  });

  // Mandatory Anti-Greenwashing Disclosure Box
  doc.setFillColor(255, 251, 235);
  doc.setDrawColor(217, 119, 6);
  doc.roundedRect(15, 162, 180, 28, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(146, 64, 14);
  doc.text("METODOLOGI & CATATAN ANTI-GREENWASHING WAJIB:", 20, 170);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(doc.splitTextToSize(CARBON_METHODOLOGY_NOTE.id, 170), 20, 177);

  // ==================== PAGE 4: ENGINEERING SPECIFICATIONS ====================
  doc.addPage();
  drawPageChrome(doc, 4, "03. Spesifikasi Rekayasa & Panduan Beban Jujur", payload);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Spesifikasi Teknis & Kapabilitas Produksi Aktual", 15, 34);

  const specRows: Array<[string, string]> = [
    ["Grade Material Dipilih", gradeLabel],
    ["Opsi Pelindung Kelembapan", coatingLabel],
    ["Kapasitas Beban Statis (Konservatif)", "2.000 – 3.000 kg (beban merata di lantai datar)"],
    ["Kapasitas Beban Dinamis (Forklift)", "800 – 1.000 kg (pengangkatan forklift / hand pallet)"],
    ["Tinggi Profil Aktual", "120 mm (standar) hingga 150 mm (custom oversized / heavy-duty)"],
    ["Entri Alat Angkut", "2-Way & 4-Way Forklift — kompatibel penuh Hand Pallet Jack"],
    ["Sistem Produksi & Lead Time", "Made-to-Order: 5–7 hari kerja (standar) | 7–10 hari kerja (custom oversized)"],
    ["Kepatuhan Higienitas & Keselamatan", "Nol paku, nol serpihan kayu (splinter-free), nol jamur kayu/kumbang"],
  ];

  let p4y = 44;
  doc.setFontSize(9);
  specRows.forEach(([k, v], i) => {
    if (i % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(15, p4y - 4.5, 180, 9.5, "F");
    }
    doc.setFont("helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text(k, 18, p4y + 1.2);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(doc.splitTextToSize(v, 105), 84, p4y + 1.2);
    p4y += 9.5;
  });

  // Honest Non-Racking Warning
  doc.setFillColor(255, 251, 235);
  doc.setDrawColor(217, 119, 6);
  doc.roundedRect(15, 132, 180, 32, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(146, 64, 14);
  doc.text("PERNYATAAN REKAYASA JUJUR — KHUSUS FLOOR & CONTAINER STACKING:", 20, 140);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.8);
  doc.text(
    doc.splitTextToSize(
      "Paper pallet CV Gunung Makmur Abadi direkayasa khusus untuk aplikasi floor stacking dan container stacking (ekspor sekali jalan / one-way export). Produk ini TIDAK diperuntukkan bagi selective high-rack beam tanpa alas papan bantu (decking board). Hindari paparan genangan air langsung pada area gudang terbuka tanpa lapisan PE Water-Splash Coating.",
      170
    ),
    20,
    147
  );

  // ==================== PAGE 5: COMMERCIAL QUOTATION & TAX ====================
  doc.addPage();
  drawPageChrome(doc, 5, "04. Penawaran Komersial & Jadwal Pembayaran", payload);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Rincian Penawaran Harga (Commercial Quotation)", 15, 34);

  // Table Header
  doc.setFillColor(15, 23, 42);
  doc.rect(15, 41, 180, 9, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.text("KODE / DESKRIPSI ITEM", 18, 46.8);
  doc.text("DIMENSI (mm)", 95, 46.8);
  doc.text("QTY", 132, 46.8, { align: "right" });
  doc.text("HARGA SATUAN", 162, 46.8, { align: "right" });
  doc.text("TOTAL (Rp)", 192, 46.8, { align: "right" });

  let p5y = 55;
  doc.setFontSize(8.5);
  payload.lines.forEach((line, idx) => {
    if (idx % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(15, p5y - 4.5, 180, 10, "F");
    }
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.text(line.skuCode, 18, p5y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(line.description.slice(0, 44), 18, p5y + 3.8);
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(line.dimensionsMm, 95, p5y + 1);
    doc.text(String(line.qty), 132, p5y + 1, { align: "right" });
    doc.text(formatIdr(line.unitPriceIdr), 162, p5y + 1, { align: "right" });
    doc.setFont("helvetica", "bold");
    doc.text(formatIdr(line.lineTotalIdr), 192, p5y + 1, { align: "right" });
    p5y += 10.5;
  });

  // Tax & Totals Box (Strict Non-PKP vs PMK 131/2024 Kode 04)
  p5y += 6;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  const taxBoxHeight = payload.tax.taxMode === "PKP_CORETAX_04" ? 42 : 30;
  doc.roundedRect(92, p5y, 103, taxBoxHeight, 2, 2, "FD");

  let ty = p5y + 7;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(71, 85, 105);
  doc.text("Harga Jual / Subtotal", 97, ty);
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.text(formatIdr(payload.tax.subtotalIdr), 191, ty, { align: "right" });

  if (payload.tax.taxMode === "PKP_CORETAX_04") {
    ty += 7.5;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    doc.text("DPP Nilai Lain (11/12)", 97, ty);
    doc.setTextColor(15, 23, 42);
    doc.text(formatIdr(payload.tax.dppNilaiLainIdr), 191, ty, { align: "right" });

    ty += 7.5;
    doc.setTextColor(71, 85, 105);
    doc.text("PPN 12% (Kode Faktur 04)", 97, ty);
    doc.setTextColor(15, 23, 42);
    doc.text(formatIdr(payload.tax.ppnIdr), 191, ty, { align: "right" });
  } else {
    ty += 7.5;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    doc.text("PPN (Non-PKP / Tanpa PPN)", 97, ty);
    doc.setTextColor(15, 23, 42);
    doc.text("Rp 0", 191, ty, { align: "right" });
  }

  ty += 9;
  doc.setDrawColor(15, 23, 42);
  doc.line(97, ty - 4.5, 191, ty - 4.5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(29, 78, 216);
  doc.text("GRAND TOTAL", 97, ty + 1);
  doc.text(formatIdr(payload.tax.grandTotalIdr), 191, ty + 1, { align: "right" });

  // Tax Disclosure & Payment Terms
  const termsY = p5y + taxBoxHeight + 10;
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(15, termsY, 180, 44, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(29, 78, 216);
  doc.text("KETENTUAN PEMBAYARAN & PERPAJAKAN:", 20, termsY + 8);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  const termsNotes = [
    `• Termin Pembayaran: ${termSpec.labelId}`,
    `• Perpajakan: ${payload.tax.disclosureId}`,
    `• Masa Berlaku Penawaran: Hingga ${payload.validUntilStr} (Harga Franco Bandung Raya; ongkos kirim luar zona dihitung transparan).`,
    `• Catatan: Penawaran ini 100% langsung pabrik tanpa markup broker.`,
  ];
  let ny = termsY + 15;
  termsNotes.forEach((n) => {
    const wrapped = doc.splitTextToSize(n, 170);
    doc.text(wrapped, 20, ny);
    ny += wrapped.length * 4.5 + 1.5;
  });

  // ==================== PAGE 6: ZERO-RISK LOAD TRIAL & QA CHECKLIST ====================
  doc.addPage();
  drawPageChrome(doc, 6, "05. Program Uji Beban Zero-Risk & Checklist QA/QC", payload);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Validasi Lapangan Tanpa Risiko Sebelum PO Rutin", 15, 34);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  doc.text(
    doc.splitTextToSize(
      "Untuk memudahkan keselarasan internal antara Tim Purchasing, Export, QA/QC, dan Kepala Gudang, CV Gunung Makmur Abadi menyediakan dua skema validasi awal:",
      180
    ),
    15,
    43
  );

  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(15, 55, 87, 30, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(6, 95, 70);
  doc.text("Opsi 1: Gratis 1 Unit Sampel", 19, 63);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.3);
  doc.text(
    doc.splitTextToSize(
      "Terkualifikasi untuk pabrik/eksportir koridor Jawa Barat guna uji dimensi dan kecocokan garpu forklift / hand pallet jack.",
      79
    ),
    19,
    70
  );

  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(108, 55, 87, 30, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(29, 78, 216);
  doc.text("Opsi 2: Paket Uji 5 Unit (100% Kredit)", 112, 63);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.3);
  doc.text(
    doc.splitTextToSize(
      "Uji beban penuh 5 unit bersama tim QA & Gudang. Biaya paket 100% dipotong langsung sebagai kredit di PO pertama.",
      79
    ),
    112,
    70
  );

  // QA Sign-off Checklist Table
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text("Checklist Validasi QA/QC & Kepala Gudang (Diisi Saat Uji Coba)", 15, 100);

  const qaChecks = [
    "1. Kecocokan dimensi panjang × lebar × tinggi dengan karton/muatan utama",
    "2. Kelancaran entri garpu Forklift (2-way/4-way) & Hand Pallet Jack",
    "3. Uji beban statis lantai (24 jam) tanpa deformasi kritis pada blok kaki",
    "4. Uji manuver dinamis angkat-pindah di lantai gudang & loading bay",
    "5. Verifikasi tampilan higienis & opsi PE Water-Splash (jika dipilih)",
    "6. Persetujuan kunci BOM (Bill of Materials) untuk jadwal PO produksi",
  ];
  let qy = 109;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  qaChecks.forEach((chk, i) => {
    if (i % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(15, qy - 5, 180, 10, "F");
    }
    doc.setDrawColor(203, 213, 225);
    doc.rect(18, qy - 2.5, 4, 4);
    doc.text(chk, 26, qy + 0.8);
    doc.text("PASS / REVISI", 172, qy + 0.8);
    qy += 10.5;
  });

  // ==================== PAGE 7: LAB PROOF & ISO 8611 ====================
  doc.addPage();
  drawPageChrome(doc, 7, "06. Verifikasi Uji Lab BBSPJI Selulosa (KAN) & ISO 8611", payload);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Transparansi Dokumen Uji Lab & Sertifikasi (Nol Fabrikasi)", 15, 34);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  doc.text(
    doc.splitTextToSize(
      "CV Gunung Makmur Abadi menjunjung transparansi penuh: kami tidak pernah menampilkan nomor sertifikat atau hasil uji fiktif. Status terkini seluruh dokumen bukti uji beban & legalitas kami tercantum di bawah ini:",
      180
    ),
    15,
    43
  );

  let d7y = 60;
  payload.documents.forEach((slot) => {
    const isUploaded = slot.status === "UPLOADED" && Boolean(slot.url);
    doc.setFillColor(isUploaded ? 240 : 255, isUploaded ? 253 : 251, isUploaded ? 244 : 235);
    doc.setDrawColor(isUploaded ? 16 : 217, isUploaded ? 185 : 119, isUploaded ? 129 : 6);
    doc.roundedRect(15, d7y, 180, 28, 2, 2, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(slot.labelId, 20, d7y + 9);
    doc.setFontSize(8.5);
    doc.setTextColor(isUploaded ? 6 : 146, isUploaded ? 95 : 64, isUploaded ? 70 : 14);
    doc.text(
      isUploaded ? `VERIFIED — Tautan Dokumen: ${slot.url}` : slot.placeholderNotice,
      20,
      d7y + 18
    );
    d7y += 34;
  });

  // ==================== PAGE 8: EXPORT REGULATORY READINESS ====================
  doc.addPage();
  drawPageChrome(doc, 8, "07. Kesiapan Regulasi Ekspor 2026 (ISPM-15, EUDR & PPWR)", payload);

  const regSections = [
    [
      "1. Pengecualian Penuh ISPM-15 (100% Exempt)",
      "Karena terbuat dari bahan kertas olahan (processed paper material), paper pallet sepenuhnya dikecualikan dari kewajiban perlakuan panas (Heat Treatment / HT) maupun fumigasi metil bromida ISPM-15. Menghilangkan biaya HT Rp 20.000–35.000/unit, biaya fumigasi kontainer Rp 3,5–5 juta/40ft, serta risiko penolakan karantina di EU, AS, Jepang, dan Australia.",
    ],
    [
      "2. Posisi Akurat EU EUDR — Delegated Regulation (EU) 2026/2102",
      "Kami menyampaikan fakta hukum secara presisi (tanpa klaim berlebihan): di bawah Delegated Regulation (EU) 2026/2102, pallet kayu yang digunakan semata-mata untuk mengangkut barang ekspor berada di luar ruang lingkup EUDR. Namun pallet kosong yang diekspor mandiri masuk cakupan EUDR kecuali terbuat dari 100% serat kertas daur ulang seperti Grade A Eco-Recycled kami.",
    ],
    [
      "3. Kesiapan EU PPWR (Berlaku 12 Agustus 2026)",
      "Packaging and Packaging Waste Regulation (PPWR) Eropa mewajibkan ketersediaan dossier teknis kemasan dalam 10 hari kerja, Declaration of Conformity, serta mengunggulkan kemasan mono-material berdaya daur ulang tinggi (Grade-A recyclability). Paper pallet mono-material kami langsung diterima oleh sistem daur ulang karton buyer di Eropa tanpa biaya pembuangan limbah.",
    ],
  ];

  let r8y = 34;
  regSections.forEach(([title, body]) => {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(15, r8y, 180, 48, 2, 2, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(29, 78, 216);
    doc.text(title!, 20, r8y + 10);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    doc.text(doc.splitTextToSize(body!, 170), 20, r8y + 19);
    r8y += 56;
  });

  // ==================== PAGE 9: ANTI-BRIBERY INTEGRITY PACT (ISO 37001 / SMAP) ====================
  doc.addPage();
  drawPageChrome(doc, 9, "08. Pakta Integritas Anti-Suap (Selaras ISO 37001 / SMAP)", payload);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("PAKTA INTEGRITAS ANTI-SUAP & KEPATUHAN PENGADAAN", 105, 36, { align: "center" });
  doc.setFontSize(9.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(71, 85, 105);
  doc.text("Selaras dengan Sistem Manajemen Anti Penyuapan (SMAP / ISO 37001)", 105, 43, {
    align: "center",
  });

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(9.5);
  const pactIntro = doc.splitTextToSize(
    `Saya yang bertanda tangan di bawah ini, ${payload.ownerName}, bertindak selaku Pemilik / Penanggung Jawab ${payload.legalName}, dengan ini menyatakan komitmen penuh kepada ${payload.prospectCompany}:`,
    180
  );
  doc.text(pactIntro, 15, 58);

  const pactClauses = [
    "1. TIDAK AKAN menawarkan, menjanjikan, atau memberikan suap, komisi pribadi (kickback), gratifikasi, atau imbalan tidak sah dalam bentuk apa pun kepada karyawan, pejabat pengadaan, QA/QC, atau staf gudang perusahaan klien.",
    "2. Seluruh harga jual yang tercantum dalam penawaran komersial adalah harga murni langsung pabrik (factory-direct) tanpa pembengkakan margin broker.",
    "3. Menjamin kejujuran spesifikasi teknis (termasuk grade material Grade A/B dan batas kapasitas beban floor/container stacking) tanpa manipulasi berat atau kualitas produksi.",
    "4. Menjaga kerahasiaan data dimensi produk, rute ekspor, dan informasi komersial klien sesuai ketentuan UU PDP No. 27/2022.",
    "5. Bersedia menerima sanksi pemutusan kontrak vendor secara sepihak apabila terbukti melanggar komitmen anti-suap ini.",
  ];
  let py9 = 76;
  pactClauses.forEach((c) => {
    const wrapped = doc.splitTextToSize(c, 176);
    doc.text(wrapped, 17, py9);
    py9 += wrapped.length * 5.2 + 4;
  });

  // Signature block
  doc.setDrawColor(148, 163, 184);
  doc.roundedRect(15, 190, 90, 52, 2, 2, "D");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(`Bandung Raya, ${payload.issueDateStr}`, 20, 199);
  doc.text(payload.legalName, 20, 205);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(148, 163, 184);
  doc.text("[ Tanda Tangan & Stempel Resmi ]", 20, 223);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text(payload.ownerName, 20, 234);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text("Pemilik / Penanggung Jawab", 20, 239.5);

  // ==================== PAGE 10: LEGAL VENDOR PACK & ONBOARDING ====================
  doc.addPage();
  drawPageChrome(doc, 10, "09. Legal Vendor Pack & Alur Onboarding Klien", payload);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Ringkasan Vendor Pack & Alur Pemesanan Made-to-Order", 15, 34);

  const vendorPackRows: Array<[string, string]> = [
    ["Nama Resmi Badan Usaha", payload.legalName],
    ["Pemilik / Penanggung Jawab", payload.ownerName],
    ["Lokasi Operasional", payload.displayedLocation],
    ["Bidang Usaha & KBLI", "Industri Kemasan Karton / Paper Pallet (KBLI 17022)"],
    ["Status Pajak Saat Ini", payload.tax.taxMode === "NON_PKP" ? "Non-PKP (Tanpa PPN) — Siap Coretax Kode 04 saat PKP aktif" : "PKP — e-Faktur Coretax Kode 04 (PMK 131/2024)"],
    ["Dokumen Legal Vendor", "Akta CV, NIB KBLI 17022, NPWP, Pakta Integritas (dikirim saat registrasi vendor)"],
    ["Lead Time Produksi", "5–7 hari kerja (SKU standar) | 7–10 hari kerja (Custom Oversized)"],
    ["Kontak Resmi Pemesanan", `${payload.corporateEmail} • WhatsApp: ${payload.whatsappNumber}`],
  ];

  let v10y = 44;
  doc.setFontSize(8.8);
  vendorPackRows.forEach(([k, v], i) => {
    if (i % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(15, v10y - 4.5, 180, 9.5, "F");
    }
    doc.setFont("helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text(k, 18, v10y + 1);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(doc.splitTextToSize(v, 110), 80, v10y + 1);
    v10y += 9.5;
  });

  // Client Approval / PO Sign-off Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(148, 163, 184);
  doc.roundedRect(15, 140, 180, 74, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("KONFIRMASI PERSETUJUAN PENAWARAN / UJI BEBAN", 20, 150);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Dengan menandatangani halaman ini atau menerbitkan Purchase Order (PO) mengacu pada ${payload.proposalNumber}, kami menyetujui spesifikasi & syarat komersial yang tercantum.`,
    20,
    158,
    { maxWidth: 170 }
  );

  doc.text("Disetujui Oleh (Klien):", 20, 178);
  doc.text("Diajukan Oleh (Vendor):", 112, 178);
  doc.line(20, 200, 90, 200);
  doc.line(112, 200, 185, 200);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text(payload.prospectCompany, 20, 206);
  doc.text(`${payload.ownerName} — ${payload.legalName}`, 112, 206);

  return doc;
}

export function downloadProposal10PagePdf(payload: Proposal10PagePayload): void {
  const doc = generateProposal10PagePdf(payload);
  const safeName = payload.prospectCompany
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 36);
  doc.save(`Proposal-10Hal-${payload.proposalNumber.replace(/\//g, "-")}-${safeName || "b2b"}.pdf`);
}
