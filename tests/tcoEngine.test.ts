import { describe, expect, it } from "vitest";
import {
  calculateAirFreightTco,
  calculateSeaFcl40ftTco,
  calculateVolumetricWeightKg,
  DEFAULT_PALLET_SPECS,
  EXPORT_ROUTES,
} from "@/lib/calculators/tcoEngine";

describe("tcoEngine — Air Freight Chargeable Weight & Export TCO", () => {
  it("dense air cargo (450 kg net, 120x100x100 cm, CGK-Rotterdam Rp 145.470/kg) saves exactly 15.5 kg actual weight (Rp 2.254.785 pure freight savings/pallet)", () => {
    const result = calculateAirFreightTco({
      lengthCm: 120,
      widthCm: 100,
      cargoHeightCm: 100,
      cargoNetWeightKg: 450,
      monthlyVolume: 100,
      routeCode: "EU_ROTTERDAM",
      baselinePallet: "WOOD_NEW_ISPM15",
      paperPalletHeightCm: 10,
      paperPalletWeightKg: 6.5,
      baselinePalletHeightCm: 15,
      baselinePalletWeightKg: 22.0,
    });

    expect(result.routeRateIdrPerKg).toBe(145_470);
    expect(result.paper.billedBasis).toBe("ACTUAL");
    expect(result.baseline.billedBasis).toBe("ACTUAL");
    expect(result.paper.actualWeightKg).toBe(456.5);
    expect(result.baseline.actualWeightKg).toBe(472.0);
    expect(result.chargeableWeightSavedKg).toBe(15.5);
    expect(result.actualWeightSavedKg).toBe(15.5);
    expect(result.pureFreightSavingsPerPalletIdr).toBe(2_254_785);
  });

  it("bulky light air cargo (140 kg net, 120x100x100 cm, 10 cm paper vs 15 cm wood) saves exactly 10.0 kg volumetric weight (Rp 1.454.700 pure freight savings/pallet)", () => {
    const result = calculateAirFreightTco({
      lengthCm: 120,
      widthCm: 100,
      cargoHeightCm: 100,
      cargoNetWeightKg: 140,
      monthlyVolume: 100,
      routeCode: "EU_ROTTERDAM",
      baselinePallet: "WOOD_NEW_ISPM15",
      paperPalletHeightCm: 10,
      paperPalletWeightKg: 6.5,
      baselinePalletHeightCm: 15,
      baselinePalletWeightKg: 22.0,
    });

    expect(result.paper.billedBasis).toBe("VOLUMETRIC");
    expect(result.baseline.billedBasis).toBe("VOLUMETRIC");
    expect(result.paper.volumetricWeightKg).toBe(220);
    expect(result.baseline.volumetricWeightKg).toBe(230);
    expect(result.chargeableWeightSavedKg).toBe(10.0);
    expect(result.volumetricWeightSavedKg).toBe(10.0);
    expect(result.pureFreightSavingsPerPalletIdr).toBe(1_454_700);
  });

  it("supports CV Gunung Makmur Abadi editable 12 cm factory deck height on bulky cargo", () => {
    const vol12 = calculateVolumetricWeightKg(120, 100, 100, 12);
    const vol15 = calculateVolumetricWeightKg(120, 100, 100, 15);
    expect(vol12).toBe(224);
    expect(vol15).toBe(230);

    const result = calculateAirFreightTco({
      lengthCm: 120,
      widthCm: 100,
      cargoHeightCm: 100,
      cargoNetWeightKg: 140,
      monthlyVolume: 50,
      routeCode: "USA",
      baselinePallet: "WOOD_NEW_ISPM15",
      paperPalletHeightCm: DEFAULT_PALLET_SPECS.PAPER.factoryDefaultHeightCm, // 12 cm
    });

    expect(result.routeRateIdrPerKg).toBe(EXPORT_ROUTES.USA.airRateIdrPerKg);
    expect(result.chargeableWeightSavedKg).toBe(6);
    expect(result.pureFreightSavingsPerPalletIdr).toBe(6 * 147_200);
  });

  it("calculates Sea FCL 40ft TCO including ISPM-15 fumigation, destination disposal, and 3x inbound density", () => {
    const sea = calculateSeaFcl40ftTco({
      monthlyVolume: 200,
      palletsPer40ftContainer: 20,
      baselinePallet: "WOOD_USED_HT",
      paperUnitPriceIdr: 125_000,
      baselineUnitPriceIdr: 135_000,
      useContainerFumigation: true,
      containerFumigationCostIdr: 4_000_000, // Rp 200.000/pallet across 20 pallets
      includeDestinationDisposal: true, // Rp 35.000/wood pallet
    });

    expect(sea.ispm15OrFumigationSavedPerPalletIdr).toBe(200_000);
    expect(sea.disposalSavedPerPalletIdr).toBe(35_000);
    // (135,000 + 200,000 + 35,000) - 125,000 = 245,000
    expect(sea.totalTcoSavingsPerPalletIdr).toBe(245_000);
    expect(sea.monthlySavingsIdr).toBe(49_000_000);
    expect(sea.annualSavingsIdr).toBe(588_000_000);
    expect(sea.emptyUnitsPer40ftPaper).toBe(1_500);
    expect(sea.emptyUnitsPer40ftBaseline).toBe(500);
    expect(sea.emptyStorageSpaceReductionPct).toBe(66.7);
  });
});
