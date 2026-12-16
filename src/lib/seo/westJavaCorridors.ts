export interface CorridorFaq {
  qId: string;
  aId: string;
  qEn: string;
  aEn: string;
}

export interface CorridorData {
  slug:
    | "bandung-cimahi"
    | "padalarang-rancaekek"
    | "purwakarta-subang-patimban"
    | "karawang-cikarang-bekasi";
  zoneCode: "ZONE_1_BANDUNG_RAYA" | "ZONE_2_PURWAKARTA_SUBANG" | "ZONE_3_KARAWANG_CIKARANG";
  zoneBadge: string;
  titleId: string;
  titleEn: string;
  metaDescId: string;
  estates: string[];
  industriesId: string[];
  industriesEn: string[];
  recommendedGradeId: string;
  recommendedGradeEn: string;
  recommendedSkus: string[];
  logisticsAdvantageId: string;
  logisticsAdvantageEn: string;
  faqs: CorridorFaq[];
}

export const WEST_JAVA_CORRIDORS: CorridorData[] = [
  {
    slug: "bandung-cimahi",
    zoneCode: "ZONE_1_BANDUNG_RAYA",
    zoneBadge: "ZONE 1 — BANDUNG RAYA",
    titleId: "Supplier Paper Pallet Bandung & Cimahi — Langsung Pabrik Bebas ISPM-15",
    titleEn: "Bandung & Cimahi Paper Pallet Manufacturer — Direct ISPM-15 Exempt Supply",
    metaDescId:
      "Produsen langsung Paper Pallet (Honeycomb & Corrugated) untuk pabrik tekstil, garmen, dan farmasi di Bandung Raya & Cimahi. Bebas ISPM-15, hemat air freight, MOQ rendah.",
    estates: [
      "Cimahi Selatan / Leuwigajah",
      "Dayeuhkolot & Moh. Toha",
      "Kopo & Soekarno-Hatta",
      "Pasteur & Cicendo",
      "Majalaya & Banjaran",
    ],
    industriesId: [
      "Tekstil & Garmen Ekspor (Air Freight Eropa / AS)",
      "Farmasi & Alat Kesehatan (Grade B New Mill + PE Coating)",
      "Konveksi, Sepatu & Aksesoris Ekspor",
    ],
    industriesEn: [
      "Export Textile & Garment (Europe / US Air Freight)",
      "Pharmaceuticals & Medical Devices (Grade B New Mill + PE Coating)",
      "Footwear, Apparel & Export Accessories",
    ],
    recommendedGradeId:
      "Grade A Eco-Recycled (Rp 103.000–125.000) untuk garmen/tekstil; Grade B New Mill Export (+Rp 45.000) untuk audit higienitas Farmasi.",
    recommendedGradeEn:
      "Grade A Eco-Recycled (Rp 103k–125k) for textiles/garments; Grade B New Mill Export (+Rp 45k) for strict Pharma hygiene audits.",
    recommendedSkus: [
      "1200 × 1000 × 120 mm (ISO Air/Sea)",
      "1100 × 1100 × 120 mm (Export Standard)",
      "Custom Oversized 970 × 1630 × 150 mm (Gulungan Kain, MOQ 15–30 pcs)",
    ],
    logisticsAdvantageId:
      "Pengiriman langsung dari basis operasional Bandung Raya dengan biaya kirim lokal minimal dan koordinasi sampel Uji Beban Zero-Risk tercepat.",
    logisticsAdvantageEn:
      "Direct local dispatch from Greater Bandung with minimal inbound freight cost and fastest Zero-Risk Load Trial sample turnaround.",
    faqs: [
      {
        qId: "Apakah paper pallet CV Gunung Makmur Abadi memerlukan sertifikat fumigasi ISPM-15 untuk ekspor dari pabrik Bandung/Cimahi?",
        aId: "Tidak. Paper pallet berbahan serat kertas olahan 100% dikecualikan dari kewajiban Heat Treatment (HT) dan fumigasi ISPM-15, sehingga nol risiko penahanan karantina di pelabuhan atau bandara tujuan.",
        qEn: "Do CV Gunung Makmur Abadi paper pallets require ISPM-15 fumigation certificates for exports from Bandung/Cimahi?",
        aEn: "No. Processed paper-fiber pallets are 100% exempt from ISPM-15 Heat Treatment (HT) and wood fumigation, eliminating quarantine hold risk.",
      },
      {
        qId: "Berapa MOQ untuk ukuran custom gulungan tekstil atau karpet di Bandung?",
        aId: "Kami melayani Custom Oversized (seperti 970×1630×150 mm atau 1290×1630×150 mm) dengan MOQ rendah 15–30 pcs dan lead time made-to-order 7–10 hari kerja.",
        qEn: "What is the MOQ for custom textile roll or oversized pallets in Bandung?",
        aEn: "We support Custom Oversized pallets (e.g., 970×1630×150 mm or 1290×1630×150 mm) starting at low MOQ 15–30 pcs with a 7–10 workday made-to-order lead time.",
      },
      {
        qId: "Apakah aman dipakai di rak gudang tinggi (selective high-rack beam)?",
        aId: "Secara jujur, spesifikasi kami (Static 2.000–3.000 kg, Dynamic 800–1.000 kg) dirancang khusus untuk floor stacking dan container stacking, tidak untuk selective high-rack beam tanpa alas papan bantu.",
        qEn: "Are paper pallets suitable for unsupported selective high-rack beams?",
        aEn: "Honestly stated: our conservative load ratings (Static 2,000–3,000 kg, Dynamic 800–1,000 kg) are engineered strictly for floor stacking and container stacking—not unsupported selective high-rack beams without decking boards.",
      },
    ],
  },
  {
    slug: "padalarang-rancaekek",
    zoneCode: "ZONE_1_BANDUNG_RAYA",
    zoneBadge: "ZONE 1 — PADALARANG & RANCAEKEK",
    titleId: "Paper Pallet Padalarang & Rancaekek — Custom Oversized & Partner B2B2B",
    titleEn: "Padalarang & Rancaekek Paper Pallets — Custom Oversized & B2B2B Supply",
    metaDescId:
      "Pabrik Paper Pallet langsung untuk industri karpet, furnitur oversized, pabrik karton box (B2B2B), dan manufaktur di Padalarang, Batujajar, Cileunyi & Rancaekek.",
    estates: [
      "Padalarang & Batujajar (KBB)",
      "Cimareme & Gadobangkong",
      "Rancaekek / Koridor Kahatex",
      "Cileunyi & Gedebage",
      "Sumedang Barat / Jatinangor",
    ],
    industriesId: [
      "Karpet & Furnitur Ekspor (Custom Oversized Jumbo 1290×1630 mm)",
      "Pabrik Karton Box & Freight Forwarder (Kemitraan B2B2B)",
      "Kertas, Percetakan & Manufaktur Umum",
    ],
    industriesEn: [
      "Export Carpet & Furniture (Custom Oversized Jumbo 1290×1630 mm)",
      "Corrugated Box Plants & Freight Forwarders (B2B2B Partnerships)",
      "Paper, Packaging & General Manufacturing",
    ],
    recommendedGradeId:
      "Grade A Eco-Recycled Industrial Grade — efisiensi harga terbaik mulai Rp 103.000 (standar) hingga Rp 160.000–175.000 (Custom Oversized Jumbo MOQ 15–30 pcs).",
    recommendedGradeEn:
      "Grade A Eco-Recycled Industrial Grade — optimal cost efficiency from Rp 103k (standard) to Rp 160k–175k (Custom Oversized Jumbo MOQ 15–30 pcs).",
    recommendedSkus: [
      "Custom Oversized Jumbo 1290 × 1630 × 150 mm (MOQ 15–30 pcs)",
      "Custom Oversized 970 × 1630 × 150 mm (MOQ 15–30 pcs)",
      "1100 × 1100 × 120 mm (Standar Kontainer Asia)",
    ],
    logisticsAdvantageId:
      "Akses langsung koridor Tol Padaleunyi & arteri Rancaekek memungkinkan pengiriman rutin maupun batch custom kecil tanpa biaya mobilisasi lintas provinsi.",
    logisticsAdvantageEn:
      "Direct access along the Padaleunyi toll and Rancaekek industrial strip enables rapid delivery of standard and low-MOQ oversized batches.",
    faqs: [
      {
        qId: "Apakah CV Gunung Makmur Abadi menerima kerja sama B2B2B dengan pabrik karton box atau forwarder di Rancaekek?",
        aId: "Ya. Kami fokus 100% hanya memproduksi paper pallet (bukan karton box), sehingga sangat cocok menjadi mitra produksi paper pallet bagi pabrik karton box dan freight forwarder.",
        qEn: "Does CV Gunung Makmur Abadi partner B2B2B with corrugated box manufacturers or forwarders?",
        aEn: "Yes. Because we focus 100% exclusively on paper pallets (not carton boxes), we serve as a non-competing factory-direct partner for box plants and forwarders.",
      },
      {
        qId: "Berapa penghematan ruang gudang saat menyimpan pallet karton kosong dibanding pallet kayu?",
        aId: "Hingga 3× lebih padat: satu kontainer 40ft dapat memuat hingga 1.500 unit paper pallet kosong dibandingkan ~500 unit pallet kayu (menghemat 66,7% area gudang).",
        qEn: "How much warehouse space is saved storing empty paper pallets vs wooden pallets?",
        aEn: "Up to 3× denser storage: up to 1,500 empty paper pallets fit per 40ft container vs ~500 wooden pallets (66.7% floor footprint reduction).",
      },
    ],
  },
  {
    slug: "purwakarta-subang-patimban",
    zoneCode: "ZONE_2_PURWAKARTA_SUBANG",
    zoneBadge: "ZONE 2 — PURWAKARTA, SUBANG & PATIMBAN",
    titleId: "Paper Pallet Purwakarta (BIC / Indotaisei) & Subang Smartpolitan — Koridor Patimban",
    titleEn: "Purwakarta (BIC / Indotaisei) & Subang Patimban Corridor Paper Pallets",
    metaDescId:
      "Suplai Paper Pallet langsung dari Bandung untuk kawasan industri BIC Purwakarta, Indotaisei, Kota Bukit Indah, dan Subang Smartpolitan / Pelabuhan Patimban.",
    estates: [
      "Bukit Indah City (BIC) Purwakarta",
      "Indotaisei Industrial Estate",
      "Kota Bukit Indah Cikampek",
      "Subang Smartpolitan",
      "Koridor Ekspor Pelabuhan Patimban",
    ],
    industriesId: [
      "Komponen Otomotif & Presisi (Air Freight Urgent ke Jepang & EU)",
      "Garmen & Tekstil Ekspor (Volumetric Weight Cost-Down)",
      "Konsolidator Ekspor Pelabuhan Patimban",
    ],
    industriesEn: [
      "Automotive & Precision Components (Urgent Air Freight to Japan & EU)",
      "Apparel & Textile Exporters (Volumetric Weight Cost-Down)",
      "Patimban Port Export Consolidators",
    ],
    recommendedGradeId:
      "Grade A Eco-Recycled untuk komponen otomotif & garmen; opsi PE Water-Splash Coating (+Rp 20.000) untuk proteksi kelembapan pelabuhan Patimban.",
    recommendedGradeEn:
      "Grade A Eco-Recycled for auto parts & apparel; optional PE Water-Splash Coating (+Rp 20k) for coastal/port humidity protection.",
    recommendedSkus: [
      "1100 × 1100 × 120 mm (Standar Ekspor Jepang / Asia)",
      "1200 × 1000 × 120 mm (ISO Export)",
      "1200 × 800 × 120 mm (Euro Pallet)",
    ],
    logisticsAdvantageId:
      "Jalur cepat Tol Cipularang & Cisumdawu dari Bandung Raya ke Purwakarta–Subang memangkas lead time suplai dibandingkan pengiriman dari kawasan barat Jabodetabek yang padat.",
    logisticsAdvantageEn:
      "Direct Cipularang & Cisumdawu toll links from Greater Bandung to Purwakarta–Subang reduce dispatch lead time compared to congested western Jabodetabek routes.",
    faqs: [
      {
        qId: "Bagaimana dampak paper pallet terhadap berat volumetrik ekspor garmen udara dari Purwakarta/Indotaisei?",
        aId: "Untuk kargo ringan/bulky (misal 140 kg, 120×100×100 cm), pengurangan tinggi deck 10 cm vs kayu 15 cm memangkas berat volumetrik IATA (/6000) tepat 10,0 kg/pallet (hemat Rp 1.454.700/pallet di rute Eropa).",
        qEn: "How do paper pallets reduce volumetric air freight on bulky garment shipments?",
        aEn: "On light bulky cargo (e.g., 140 kg, 120×100×100 cm), a lower paper deck height (10 cm vs 15 cm wood) cuts IATA (/6000) volumetric weight by 10.0 kg/pallet—saving Rp 1,454,700/pallet on Europe routes.",
      },
      {
        qId: "Apakah tersedia perlindungan cipratan air untuk pengiriman kontainer ke Pelabuhan Patimban?",
        aId: "Ya, tersedia opsi PE Water-Splash Coating / Laminasi (+Rp 20.000/unit, dapat disesuaikan) serta Corner Protector tambahan.",
        qEn: "Is moisture protection available for container shipments via Patimban Port?",
        aEn: "Yes, optional PE Water-Splash Coating / Lamination (+Rp 20,000/unit) and Corner Protectors are available on all SKUs.",
      },
    ],
  },
  {
    slug: "karawang-cikarang-bekasi",
    zoneCode: "ZONE_3_KARAWANG_CIKARANG",
    zoneBadge: "ZONE 3 — KARAWANG, CIKARANG & BEKASI",
    titleId: "Paper Pallet Karawang (KIIC / Suryacipta) & Cikarang (Jababeka / EJIP / MM2100 / GIIC)",
    titleEn: "Karawang (KIIC / Suryacipta) & Cikarang (Jababeka / EJIP / MM2100 / GIIC) Paper Pallets",
    metaDescId:
      "Pabrik Paper Pallet langsung dari Bandung melayani PMA & manufaktur ekspor di KIIC, Suryacipta, Jababeka, EJIP, MM2100, dan GIIC Cikarang. Bebas ISPM-15 & siap PPWR 2026.",
    estates: [
      "KIIC Karawang",
      "Suryacipta City of Industry",
      "Jababeka Industrial Estate",
      "EJIP & Delta Silicon Cikarang",
      "MM2100 & GIIC Deltamas",
    ],
    industriesId: [
      "Elektronik & Semikonduktor PMA Jepang/Korea (1100×1100 mm)",
      "Otomotif Tier-1 & Aftermarket Ekspor Eropa/AS",
      "F&B, Nutraceutical & Farmasi (Grade B New Mill + PE Coating)",
    ],
    industriesEn: [
      "Japanese/Korean PMA Electronics & Precision Packaging (1100×1100 mm)",
      "Automotive Tier-1 & Aftermarket Exports to EU/US",
      "F&B, Nutraceuticals & Pharma (Grade B New Mill + PE Coating)",
    ],
    recommendedGradeId:
      "Grade A Eco-Recycled untuk otomotif/elektronik umum; Grade B New Mill Export + PE Water-Splash Coating untuk pabrik F&B dan Farmasi dengan audit buyer ketat.",
    recommendedGradeEn:
      "Grade A Eco-Recycled for automotive & electronics; Grade B New Mill Export + PE Water-Splash Coating for F&B and Pharma buyer hygiene audits.",
    recommendedSkus: [
      "1100 × 1100 × 120 mm (Standar PMA Jepang / KIIC / MM2100)",
      "1200 × 1000 × 120 mm (ISO Export Air & Sea)",
      "1200 × 800 × 120 mm (Euro Pallet — Siap PPWR 2026)",
    ],
    logisticsAdvantageId:
      "Kepadatan muat 3× lipat (hingga 1.500 unit/kontainer atau 3× lipat per truk wingbox/CDD) membuat suplai langsung pabrik dari Bandung Raya ke Karawang–Cikarang tetap sangat ekonomis per unit.",
    logisticsAdvantageEn:
      "3× higher empty-pallet stacking density makes factory-direct trucking from Greater Bandung to Karawang–Cikarang highly cost-competitive per unit.",
    faqs: [
      {
        qId: "Bagaimana posisi paper pallet terhadap regulasi EU EUDR dan EU PPWR 2026 untuk ekspor PMA dari Cikarang/Karawang?",
        aId: "Di bawah Delegated Regulation (EU) 2026/2102, pallet pengangkut barang berada di luar ruang lingkup EUDR, sedangkan pallet kosong mandiri masuk cakupan kecuali terbuat dari 100% serat kertas daur ulang. Sementara EU PPWR (berlaku 12 Agustus 2026) mewajibkan dossier teknis (akses 10 hari) dan mengunggulkan daur ulang mono-material kertas Grade-A.",
        qEn: "How do paper pallets align with EU EUDR and EU PPWR 2026 for Cikarang/Karawang PMA exporters?",
        aEn: "Under Delegated Regulation (EU) 2026/2102, pallets carrying goods are out of EUDR scope whereas standalone empty pallets are in scope unless made from 100% recycled paper fiber. Meanwhile EU PPWR (12 Aug 2026) mandates 10-day technical dossiers and rewards Grade-A mono-material paper recyclability.",
      },
      {
        qId: "Apakah CV Gunung Makmur Abadi sudah mendukung e-Faktur Coretax Kode 04 (PMK 131/2024)?",
        aId: "Saat ini CV Gunung Makmur Abadi beroperasi sebagai Non-PKP (penawaran tanpa PPN sehingga langsung hemat bagi klien tertentu), dan sistem penawaran kami sudah dilengkapi engine Coretax Kode 04 (DPP Nilai Lain 11/12 × PPN 12% = efektif 11%) yang siap diaktifkan segera saat status PKP berlaku.",
        qEn: "Does CV Gunung Makmur Abadi support Indonesian Coretax e-Faktur Code 04 (PMK 131/2024)?",
        aEn: "CV Gunung Makmur Abadi currently operates as Non-PKP (no VAT charged), while our commercial quotation engine already supports full PMK 131/2024 Coretax Code 04 math (DPP 11/12 × 12% VAT = effective 11%) ready to toggle on when PKP status is activated.",
      },
    ],
  },
];

export function getCorridorBySlug(slug: string): CorridorData | undefined {
  return WEST_JAVA_CORRIDORS.find((c) => c.slug === slug);
}
