import React from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { buildPublicDsrBundle } from "@/lib/db/crmRuntime";
import { dsrCookieName, verifyDsrUnlockToken } from "@/lib/auth/dsrSession";
import { DsrPinGateClient } from "@/components/room/DsrPinGateClient";
import { DigitalSalesRoomClient } from "@/components/room/DigitalSalesRoomClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Private Digital Sales Room — CV Gunung Makmur Abadi",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function DigitalSalesRoomPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await buildPublicDsrBundle(slug);

  if (!bundle) {
    notFound();
  }

  if (bundle.pinRequired) {
    const cookieStore = await cookies();
    const token = cookieStore.get(dsrCookieName(bundle.slug))?.value;
    const unlocked = await verifyDsrUnlockToken(bundle.slug, token);

    if (!unlocked) {
      // Strictly send ZERO commercial/ROI/proposal data until 6-digit PIN is verified
      return (
        <DsrPinGateClient
          slug={bundle.slug}
          companyName={bundle.companyName}
          legalName={bundle.settings.legalName}
          displayedLocation={bundle.settings.displayedLocation}
        />
      );
    }
  }

  return <DigitalSalesRoomClient bundle={bundle} />;
}
