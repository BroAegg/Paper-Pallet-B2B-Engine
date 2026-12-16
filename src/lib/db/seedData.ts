import type { BUYING_COMMITTEE_ROLES } from "../crm/multiThreadingHealth";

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
