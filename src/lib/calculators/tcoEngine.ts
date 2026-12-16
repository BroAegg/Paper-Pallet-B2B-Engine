/**
 * Pure Export TCO & Air/Sea Freight Chargeable Weight Engine
 * Compliant with AGENTS.md immutable formulas and CV Gunung Makmur Abadi defaults.
 */

export type TransportMode = "AIR_FREIGHT" | "SEA_FCL_40FT";

export type ExportRouteCode = "EU_ROTTERDAM" | "USA" | "JAPAN" | "AUSTRALIA" | "CUSTOM";

export type BaselinePalletType = "WOOD_NEW_ISPM15" | "WOOD_USED_HT" | "PLASTIC_ONE_WAY";

export interface RouteRateSpec {
  code: ExportRouteCode;
  labelId: string;
  labelEn: string;
  airRateIdrPerKg: number;
  distanceKm: number;
}

export const DEFAULT_USD_TO_IDR = 18_400;

export const IATA_VOLUMETRIC_DIVISOR = 6_000;

export const DEFAULT_PALLET_SPECS = {
  PAPER: {
    heightCm: 10, // IATA reference constant per AGENTS.md; factory UI allows 10–15 cm (default 12 cm)
    factoryDefaultHeightCm: 12,
    weightKg: 6.5, // 120x100 cm standard range 5–9 kg
    unitPriceIdr: 125_000, // CV Gunung Makmur Abadi 1200x1000 Grade A MOQ 50
    ispm15CostPerUnitIdr: 0,
    disposalFeePerUnitIdr: 0,
    emptyUnitsPer40ft: 1_500,
  },
  WOOD_NEW_ISPM15: {
    heightCm: 15,
    weightKg: 22.0,
    unitPriceIdr: 195_000,
    ispm15CostPerUnitIdr: 0, // already priced into certified new ISPM-15 wood
    disposalFeePerUnitIdr: 35_000,
    emptyUnitsPer40ft: 500,
  },
  WOOD_USED_HT: {
    heightCm: 15,
    weightKg: 23.0,
    unitPriceIdr: 135_000,
    ispm15CostPerUnitIdr: 28_000, // Rp 20.000–35.000/unit separate HT
    disposalFeePerUnitIdr: 35_000,
    emptyUnitsPer40ft: 500,
  },
  PLASTIC_ONE_WAY: {
    heightCm: 12,
    weightKg: 8.5,
    unitPriceIdr: 165_000,
    ispm15CostPerUnitIdr: 0,
    disposalFeePerUnitIdr: 25_000,
    emptyUnitsPer40ft: 750,
  },
} as const;

export const EXPORT_ROUTES: Record<ExportRouteCode, RouteRateSpec> = {
  EU_ROTTERDAM: {
    code: "EU_ROTTERDAM",
    labelId: "CGK → Eropa / Rotterdam",
    labelEn: "CGK → Europe / Rotterdam",
    airRateIdrPerKg: 145_470,
    distanceKm: 11_350,
  },
  USA: {
    code: "USA",
    labelId: "CGK → Amerika Serikat",
    labelEn: "CGK → United States",
    airRateIdrPerKg: 147_200,
    distanceKm: 15_000,
  },
  JAPAN: {
    code: "JAPAN",
    labelId: "CGK → Jepang (Proxy Asia Timur)",
    labelEn: "CGK → Japan (East Asia Proxy)",
    airRateIdrPerKg: 82_800,
    distanceKm: 5_800,
  },
  AUSTRALIA: {
    code: "AUSTRALIA",
    labelId: "CGK → Australia",
    labelEn: "CGK → Australia",
    airRateIdrPerKg: 82_800,
    distanceKm: 5_500,
  },
  CUSTOM: {
    code: "CUSTOM",
    labelId: "Rute Kustom",
    labelEn: "Custom Route",
    airRateIdrPerKg: 120_000,
    distanceKm: 10_000,
  },
};

export interface AirFreightInput {
  lengthCm: number;
  widthCm: number;
  cargoHeightCm: number;
  cargoNetWeightKg: number;
  monthlyVolume: number;
  routeCode: ExportRouteCode;
  customAirRateIdrPerKg?: number;
  baselinePallet: BaselinePalletType;
  paperPalletHeightCm?: number; // Defaults to 10 cm (AGENTS.md constant); UI may pass 12–15 cm
  paperPalletWeightKg?: number; // Defaults to 6.5 kg
  paperUnitPriceIdr?: number;
  baselinePalletHeightCm?: number;
  baselinePalletWeightKg?: number;
  baselineUnitPriceIdr?: number;
  baselineIspm15PerUnitIdr?: number;
  includeDestinationDisposal?: boolean;
  baselineDisposalPerUnitIdr?: number;
}

export interface WeightBreakdown {
  actualWeightKg: number;
  volumetricWeightKg: number;
  chargeableWeightKg: number;
  billedBasis: "ACTUAL" | "VOLUMETRIC";
}

export interface AirFreightResult {
  routeRateIdrPerKg: number;
  paper: WeightBreakdown;
  baseline: WeightBreakdown;
  chargeableWeightSavedKg: number;
  actualWeightSavedKg: number;
  volumetricWeightSavedKg: number;
  pureFreightSavingsPerPalletIdr: number;
  palletCostDeltaPerPalletIdr: number; // positive means paper is cheaper on unit + ISPM15 + disposal
  totalTcoSavingsPerPalletIdr: number;
  monthlySavingsIdr: number;
  annualSavingsIdr: number;
  emptyStorageDensityMultiplier: number; // e.g. 3.0x vs wood (1500 vs 500)
}

export function calculateVolumetricWeightKg(
  lengthCm: number,
  widthCm: number,
  cargoHeightCm: number,
  palletHeightCm: number
): number {
  return (lengthCm * widthCm * (cargoHeightCm + palletHeightCm)) / IATA_VOLUMETRIC_DIVISOR;
}

export function calculateChargeableWeight(
  cargoNetWeightKg: number,
  palletWeightKg: number,
  lengthCm: number,
  widthCm: number,
  cargoHeightCm: number,
  palletHeightCm: number
): WeightBreakdown {
  const actualWeightKg = Number((cargoNetWeightKg + palletWeightKg).toFixed(4));
  const volumetricWeightKg = Number(
    calculateVolumetricWeightKg(lengthCm, widthCm, cargoHeightCm, palletHeightCm).toFixed(4)
  );
  const chargeableWeightKg = Math.max(actualWeightKg, volumetricWeightKg);
  const billedBasis = volumetricWeightKg > actualWeightKg ? "VOLUMETRIC" : "ACTUAL";

  return {
    actualWeightKg,
    volumetricWeightKg,
    chargeableWeightKg,
    billedBasis,
  };
}

export function calculateAirFreightTco(input: AirFreightInput): AirFreightResult {
  const baselineDefaults = DEFAULT_PALLET_SPECS[input.baselinePallet];
  const paperHeightCm = input.paperPalletHeightCm ?? DEFAULT_PALLET_SPECS.PAPER.heightCm;
  const paperWeightKg = input.paperPalletWeightKg ?? DEFAULT_PALLET_SPECS.PAPER.weightKg;
  const paperUnitPriceIdr = input.paperUnitPriceIdr ?? DEFAULT_PALLET_SPECS.PAPER.unitPriceIdr;

  const baselineHeightCm = input.baselinePalletHeightCm ?? baselineDefaults.heightCm;
  const baselineWeightKg = input.baselinePalletWeightKg ?? baselineDefaults.weightKg;
  const baselineUnitPriceIdr = input.baselineUnitPriceIdr ?? baselineDefaults.unitPriceIdr;
  const baselineIspm15Idr =
    input.baselineIspm15PerUnitIdr ?? baselineDefaults.ispm15CostPerUnitIdr;
  const baselineDisposalIdr = input.includeDestinationDisposal
    ? (input.baselineDisposalPerUnitIdr ?? baselineDefaults.disposalFeePerUnitIdr)
    : 0;

  const routeRateIdrPerKg =
    input.routeCode === "CUSTOM"
      ? (input.customAirRateIdrPerKg ?? EXPORT_ROUTES.CUSTOM.airRateIdrPerKg)
      : (input.customAirRateIdrPerKg ?? EXPORT_ROUTES[input.routeCode].airRateIdrPerKg);

  const paper = calculateChargeableWeight(
    input.cargoNetWeightKg,
    paperWeightKg,
    input.lengthCm,
    input.widthCm,
    input.cargoHeightCm,
    paperHeightCm
  );

  const baseline = calculateChargeableWeight(
    input.cargoNetWeightKg,
    baselineWeightKg,
    input.lengthCm,
    input.widthCm,
    input.cargoHeightCm,
    baselineHeightCm
  );

  const chargeableWeightSavedKg = Number(
    (baseline.chargeableWeightKg - paper.chargeableWeightKg).toFixed(4)
  );
  const actualWeightSavedKg = Number((baseline.actualWeightKg - paper.actualWeightKg).toFixed(4));
  const volumetricWeightSavedKg = Number(
    (baseline.volumetricWeightKg - paper.volumetricWeightKg).toFixed(4)
  );

  const pureFreightSavingsPerPalletIdr = Math.round(chargeableWeightSavedKg * routeRateIdrPerKg);
  const baselineUnitTotalIdr = baselineUnitPriceIdr + baselineIspm15Idr + baselineDisposalIdr;
  const palletCostDeltaPerPalletIdr = Math.round(baselineUnitTotalIdr - paperUnitPriceIdr);
  const totalTcoSavingsPerPalletIdr = pureFreightSavingsPerPalletIdr + palletCostDeltaPerPalletIdr;

  const monthlySavingsIdr = totalTcoSavingsPerPalletIdr * input.monthlyVolume;
  const annualSavingsIdr = monthlySavingsIdr * 12;

  const emptyStorageDensityMultiplier = Number(
    (DEFAULT_PALLET_SPECS.PAPER.emptyUnitsPer40ft / baselineDefaults.emptyUnitsPer40ft).toFixed(2)
  );

  return {
    routeRateIdrPerKg,
    paper,
    baseline,
    chargeableWeightSavedKg,
    actualWeightSavedKg,
    volumetricWeightSavedKg,
    pureFreightSavingsPerPalletIdr,
    palletCostDeltaPerPalletIdr,
    totalTcoSavingsPerPalletIdr,
    monthlySavingsIdr,
    annualSavingsIdr,
    emptyStorageDensityMultiplier,
  };
}

export interface SeaFcl40ftInput {
  monthlyVolume: number;
  palletsPer40ftContainer?: number; // Standard 20–22 pallets (120x100) per 40ft FCL
  baselinePallet: BaselinePalletType;
  paperUnitPriceIdr?: number;
  baselineUnitPriceIdr?: number;
  useContainerFumigation?: boolean; // Rp 3.500.000–5.000.000 per 40ft container
  containerFumigationCostIdr?: number; // Default Rp 4.250.000
  baselineIspm15PerUnitIdr?: number; // Default Rp 28.000 for WOOD_USED_HT
  includeDestinationDisposal?: boolean;
  baselineDisposalPerUnitIdr?: number;
  inboundTruckCostPerTripIdr?: number; // Optional local inbound freight cost saving via 3x density
}

export interface SeaFcl40ftResult {
  palletsPer40ftContainer: number;
  paperTotalPerPalletIdr: number;
  baselineTotalPerPalletIdr: number;
  ispm15OrFumigationSavedPerPalletIdr: number;
  disposalSavedPerPalletIdr: number;
  inboundLogisticsSavedPerPalletIdr: number;
  totalTcoSavingsPerPalletIdr: number;
  monthlySavingsIdr: number;
  annualSavingsIdr: number;
  emptyUnitsPer40ftPaper: number;
  emptyUnitsPer40ftBaseline: number;
  emptyStorageSpaceReductionPct: number; // e.g., 66.7% less warehouse footprint vs wood
}

export function calculateSeaFcl40ftTco(input: SeaFcl40ftInput): SeaFcl40ftResult {
  const baselineDefaults = DEFAULT_PALLET_SPECS[input.baselinePallet];
  const palletsPer40ft = input.palletsPer40ftContainer ?? 20;
  const paperUnitPriceIdr = input.paperUnitPriceIdr ?? DEFAULT_PALLET_SPECS.PAPER.unitPriceIdr;
  const baselineUnitPriceIdr = input.baselineUnitPriceIdr ?? baselineDefaults.unitPriceIdr;

  const containerFumigationIdr = input.containerFumigationCostIdr ?? 4_250_000;
  const isWoodBaseline =
    input.baselinePallet === "WOOD_NEW_ISPM15" || input.baselinePallet === "WOOD_USED_HT";

  let ispm15OrFumigationPerPalletIdr = 0;
  if (isWoodBaseline) {
    if (input.useContainerFumigation) {
      ispm15OrFumigationPerPalletIdr = Math.round(containerFumigationIdr / palletsPer40ft);
    } else {
      ispm15OrFumigationPerPalletIdr =
        input.baselineIspm15PerUnitIdr ?? baselineDefaults.ispm15CostPerUnitIdr;
    }
  }

  const disposalSavedPerPalletIdr = input.includeDestinationDisposal
    ? (input.baselineDisposalPerUnitIdr ?? baselineDefaults.disposalFeePerUnitIdr)
    : 0;

  const inboundTripCost = input.inboundTruckCostPerTripIdr ?? 0;
  const paperInboundPerUnit =
    inboundTripCost > 0
      ? Math.round(inboundTripCost / DEFAULT_PALLET_SPECS.PAPER.emptyUnitsPer40ft)
      : 0;
  const baselineInboundPerUnit =
    inboundTripCost > 0 ? Math.round(inboundTripCost / baselineDefaults.emptyUnitsPer40ft) : 0;
  const inboundLogisticsSavedPerPalletIdr = Math.max(0, baselineInboundPerUnit - paperInboundPerUnit);

  const paperTotalPerPalletIdr = paperUnitPriceIdr + paperInboundPerUnit;
  const baselineTotalPerPalletIdr =
    baselineUnitPriceIdr +
    ispm15OrFumigationPerPalletIdr +
    disposalSavedPerPalletIdr +
    baselineInboundPerUnit;

  const totalTcoSavingsPerPalletIdr = baselineTotalPerPalletIdr - paperTotalPerPalletIdr;
  const monthlySavingsIdr = totalTcoSavingsPerPalletIdr * input.monthlyVolume;
  const annualSavingsIdr = monthlySavingsIdr * 12;

  const emptyPaper = DEFAULT_PALLET_SPECS.PAPER.emptyUnitsPer40ft;
  const emptyBaseline = baselineDefaults.emptyUnitsPer40ft;
  const emptyStorageSpaceReductionPct = Number(
    (((emptyPaper - emptyBaseline) / emptyPaper) * 100).toFixed(1)
  );

  return {
    palletsPer40ftContainer: palletsPer40ft,
    paperTotalPerPalletIdr,
    baselineTotalPerPalletIdr,
    ispm15OrFumigationSavedPerPalletIdr: ispm15OrFumigationPerPalletIdr,
    disposalSavedPerPalletIdr,
    inboundLogisticsSavedPerPalletIdr,
    totalTcoSavingsPerPalletIdr,
    monthlySavingsIdr,
    annualSavingsIdr,
    emptyUnitsPer40ftPaper: emptyPaper,
    emptyUnitsPer40ftBaseline: emptyBaseline,
    emptyStorageSpaceReductionPct,
  };
}
