import React from "react";
import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { TrialBookingClient } from "@/components/trial/TrialBookingClient";
import { getPublicRuntimeData } from "@/lib/db/runtime";

export const metadata: Metadata = {
  title: "Program Uji Beban Zero-Risk — Sampel 1 Unit / Paket Uji 5 Unit",
  description:
    "Uji kekuatan Paper Pallet CV Gunung Makmur Abadi langsung di gudang & tim QA/QC pabrik Anda: Gratis 1 Unit Sampel Terkualifikasi atau Paket Uji 5 Unit (100% Dipotong di PO Pertama).",
};

export default async function TrialGratisPage({
  searchParams,
}: {
  searchParams: Promise<{ zone?: string; custom?: string }>;
}) {
  const [{ settings, skus }, sp] = await Promise.all([getPublicRuntimeData(), searchParams]);
  return (
    <PublicShell settings={settings}>
      <TrialBookingClient
        settings={settings}
        skus={skus}
        initialZone={sp.zone}
        initialCustomDims={sp.custom}
      />
    </PublicShell>
  );
}
