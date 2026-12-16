import { describe, expect, it } from "vitest";
import {
  calculateScope3Carbon,
  CARBON_METHODOLOGY_NOTE,
  GLEC_V3_2_FACTORS,
  UK_DESNZ_2025_MATERIAL_FACTORS,
} from "@/lib/calculators/carbonEngine";

describe("carbonEngine — GLEC v3.2 + UK DESNZ 2025 Scope 3 Engine", () => {
  it("Scope 3 air freight CO2e savings (15.5 kg * 11,350 km * 0.608) equals ~107.0 kg CO2e/pallet", () => {
    const result = calculateScope3Carbon({
      transportMode: "AIR_FREIGHT",
      routeCode: "EU_ROTTERDAM",
      baselinePallet: "WOOD_NEW_ISPM15",
      paperMaterialGrade: "GRADE_A_ECO",
      paperPalletWeightKg: 6.5,
      baselinePalletWeightKg: 22.0,
      monthlyVolume: 100,
    });

    expect(GLEC_V3_2_FACTORS.AIR_FREIGHT_LONG_HAUL_KG_CO2E_PER_TONNE_KM).toBe(0.608);
    expect(result.distanceKm).toBe(11_350);
    expect(result.weightSavedKgPerPallet).toBe(15.5);
    // 0.0155 * 11350 * 0.608 = 106.9624 kg CO2e
    expect(result.airFreightCo2SavedKgPerPallet).toBeCloseTo(106.9624, 3);
    expect(Math.round(result.airFreightCo2SavedKgPerPallet * 10) / 10).toBe(107.0);
    expect(result.methodologyNoteId).toBe(CARBON_METHODOLOGY_NOTE.id);
    expect(result.methodologyNoteId).toContain("GLEC Framework v3.2");
    expect(result.methodologyNoteId).toContain("bukan sertifikat audit LCA resmi");
  });

  it("accounts for UK DESNZ 2025 HDPE plastic vs recycled paper cradle-to-gate and road trucking", () => {
    const result = calculateScope3Carbon({
      transportMode: "SEA_FCL_40FT",
      routeCode: "JAPAN",
      baselinePallet: "PLASTIC_ONE_WAY",
      paperMaterialGrade: "GRADE_A_ECO",
      paperPalletWeightKg: 6.5,
      baselinePalletWeightKg: 8.5,
      roadTruckingDistanceKm: 165, // Bandung -> Tanjung Priok
      monthlyVolume: 200,
    });

    // Virgin HDPE (8.5 * 3.10 = 26.35) - Recycled cardboard (6.5 * 1.10 = 7.15) = 19.20 kg CO2e saved
    expect(UK_DESNZ_2025_MATERIAL_FACTORS.RECYCLED_CARDBOARD_KG_CO2E_PER_KG).toBe(1.1);
    expect(UK_DESNZ_2025_MATERIAL_FACTORS.VIRGIN_HDPE_PLASTIC_KG_CO2E_PER_KG).toBe(3.1);
    expect(result.airFreightCo2SavedKgPerPallet).toBe(0);
    expect(result.materialCradleToGateCo2DeltaKgPerPallet).toBeCloseTo(19.2, 2);
    expect(result.roadTruckingCo2SavedKgPerPallet).toBeCloseTo(0.002 * 165 * 0.107, 4);
    expect(result.annualCo2SavedTonnes).toBeGreaterThan(45);
  });
});
