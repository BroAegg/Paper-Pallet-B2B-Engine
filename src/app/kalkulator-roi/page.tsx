import React from "react";
import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { RoiCalculatorClient } from "@/components/calculator/RoiCalculatorClient";
import { getPublicRuntimeData } from "@/lib/db/runtime";

export const metadata: Metadata = {
  title: "Kalkulator Export TCO, Air Freight ROI & Karbon Scope 3",
  description:
    "Simulasi real-time penghematan biaya Air Freight (IATA Volumetric /6000), Sea FCL 40ft bebas ISPM-15, dan reduksi emisi Scope 3 (GLEC v3.2 + UK DESNZ 2025).",
};

export default async function KalkulatorRoiPage() {
  const { settings } = await getPublicRuntimeData();
  return (
    <PublicShell settings={settings}>
      <RoiCalculatorClient settings={settings} />
    </PublicShell>
  );
}
