/**
 * Pure Scope 3 Carbon Footprint Engine
 * Methodology: GLEC Framework v3.2 + UK DESNZ 2025 Cradle-to-Gate Material Factors.
 */

import {
  DEFAULT_PALLET_SPECS,
  EXPORT_ROUTES,
  type BaselinePalletType,
  type ExportRouteCode,
  type TransportMode,
} from "./tcoEngine";

export const GLEC_V3_2_FACTORS = {
  AIR_FREIGHT_LONG_HAUL_KG_CO2E_PER_TONNE_KM: 0.608, // > 1,500 km
  ROAD_HGV_DIESEL_KG_CO2E_PER_TONNE_KM: 0.107,
} as const;

export const UK_DESNZ_2025_MATERIAL_FACTORS = {
  RECYCLED_CARDBOARD_KG_CO2E_PER_KG: 1.1,
  VIRGIN_BOARD_KG_CO2E_PER_KG: 1.2,
  VIRGIN_HDPE_PLASTIC_KG_CO2E_PER_KG: 3.1,
  WOOD_CONSERVATIVE_KG_CO2E_PER_KG: 0.31, // Conservative baseline for kiln/HT wood processing
} as const;

export const CARBON_METHODOLOGY_NOTE = {
  id: "Estimasi berbasis GLEC Framework v3.2 & UK DESNZ 2025; keunggulan karbon maksimal tercapai pada kargo udara dan daur ulang kertas tertutup di negara tujuan; bukan sertifikat audit LCA resmi.",
  en: "Estimate based on GLEC Framework v3.2 & UK DESNZ 2025; maximum carbon reduction is achieved in air freight and closed-loop paper recycling at destination; not an audited ISO 14040/14044 LCA certificate.",
} as const;

export type PaperMaterialGrade = "GRADE_A_ECO" | "GRADE_B_NEW_MILL";

export interface CarbonEngineInput {
  transportMode: TransportMode;
  routeCode: ExportRouteCode;
  customDistanceKm?: number;
  baselinePallet: BaselinePalletType;
  paperMaterialGrade?: PaperMaterialGrade;
  paperPalletWeightKg?: number;
  baselinePalletWeightKg?: number;
  roadTruckingDistanceKm?: number; // e.g., Bandung -> CGK / Tanjung Priok ~165 km
  monthlyVolume: number;
}

export interface CarbonEngineResult {
  distanceKm: number;
  weightSavedKgPerPallet: number;
  airFreightCo2SavedKgPerPallet: number;
  roadTruckingCo2SavedKgPerPallet: number;
  materialCradleToGateCo2DeltaKgPerPallet: number; // positive = paper emits less cradle-to-gate
  totalCo2SavedKgPerPallet: number;
  monthlyCo2SavedKg: number;
  annualCo2SavedKg: number;
  annualCo2SavedTonnes: number;
  methodologyNoteId: string;
  methodologyNoteEn: string;
}

export function calculateScope3Carbon(input: CarbonEngineInput): CarbonEngineResult {
  const baselineDefaults = DEFAULT_PALLET_SPECS[input.baselinePallet];
  const paperWeightKg = input.paperPalletWeightKg ?? DEFAULT_PALLET_SPECS.PAPER.weightKg;
  const baselineWeightKg = input.baselinePalletWeightKg ?? baselineDefaults.weightKg;

  const distanceKm =
    input.routeCode === "CUSTOM"
      ? (input.customDistanceKm ?? EXPORT_ROUTES.CUSTOM.distanceKm)
      : (input.customDistanceKm ?? EXPORT_ROUTES[input.routeCode].distanceKm);

  const weightSavedKgPerPallet = Number((baselineWeightKg - paperWeightKg).toFixed(4));
  const weightSavedTonnes = weightSavedKgPerPallet / 1_000;

  // Air freight Scope 3 reduction from deadweight eliminated per pallet
  const airFreightCo2SavedKgPerPallet =
    input.transportMode === "AIR_FREIGHT"
      ? Number(
          (
            weightSavedTonnes *
            distanceKm *
            GLEC_V3_2_FACTORS.AIR_FREIGHT_LONG_HAUL_KG_CO2E_PER_TONNE_KM
          ).toFixed(4)
        )
      : 0;

  // Optional domestic road haul (e.g., Bandung factory to port/airport)
  const roadDistanceKm = input.roadTruckingDistanceKm ?? 0;
  const roadTruckingCo2SavedKgPerPallet =
    roadDistanceKm > 0
      ? Number(
          (
            weightSavedTonnes *
            roadDistanceKm *
            GLEC_V3_2_FACTORS.ROAD_HGV_DIESEL_KG_CO2E_PER_TONNE_KM
          ).toFixed(4)
        )
      : 0;

  // UK DESNZ 2025 Cradle-to-Gate comparison
  const paperFactor =
    input.paperMaterialGrade === "GRADE_B_NEW_MILL"
      ? UK_DESNZ_2025_MATERIAL_FACTORS.VIRGIN_BOARD_KG_CO2E_PER_KG
      : UK_DESNZ_2025_MATERIAL_FACTORS.RECYCLED_CARDBOARD_KG_CO2E_PER_KG;

  const paperMaterialCo2 = paperWeightKg * paperFactor;
  const baselineMaterialFactor =
    input.baselinePallet === "PLASTIC_ONE_WAY"
      ? UK_DESNZ_2025_MATERIAL_FACTORS.VIRGIN_HDPE_PLASTIC_KG_CO2E_PER_KG
      : UK_DESNZ_2025_MATERIAL_FACTORS.WOOD_CONSERVATIVE_KG_CO2E_PER_KG;

  const baselineMaterialCo2 = baselineWeightKg * baselineMaterialFactor;
  const materialCradleToGateCo2DeltaKgPerPallet = Number(
    (baselineMaterialCo2 - paperMaterialCo2).toFixed(4)
  );

  // Total net Scope 3 reduction per pallet
  const totalCo2SavedKgPerPallet = Number(
    (
      airFreightCo2SavedKgPerPallet +
      roadTruckingCo2SavedKgPerPallet +
      materialCradleToGateCo2DeltaKgPerPallet
    ).toFixed(4)
  );

  const monthlyCo2SavedKg = Number((totalCo2SavedKgPerPallet * input.monthlyVolume).toFixed(2));
  const annualCo2SavedKg = Number((monthlyCo2SavedKg * 12).toFixed(2));
  const annualCo2SavedTonnes = Number((annualCo2SavedKg / 1_000).toFixed(3));

  return {
    distanceKm,
    weightSavedKgPerPallet,
    airFreightCo2SavedKgPerPallet,
    roadTruckingCo2SavedKgPerPallet,
    materialCradleToGateCo2DeltaKgPerPallet,
    totalCo2SavedKgPerPallet,
    monthlyCo2SavedKg,
    annualCo2SavedKg,
    annualCo2SavedTonnes,
    methodologyNoteId: CARBON_METHODOLOGY_NOTE.id,
    methodologyNoteEn: CARBON_METHODOLOGY_NOTE.en,
  };
}
