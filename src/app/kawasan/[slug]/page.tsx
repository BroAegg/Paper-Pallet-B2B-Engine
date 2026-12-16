import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/layout/PublicShell";
import { CorridorLandingClient } from "@/components/seo/CorridorLandingClient";
import { getCorridorBySlug, WEST_JAVA_CORRIDORS } from "@/lib/seo/westJavaCorridors";
import { getPublicRuntimeData } from "@/lib/db/runtime";

export function generateStaticParams() {
  return WEST_JAVA_CORRIDORS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const corridor = getCorridorBySlug(slug);
  if (!corridor) return { title: "Koridor Tidak Ditemukan" };

  return {
    title: corridor.titleId,
    description: corridor.metaDescId,
  };
}

export default async function CorridorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const corridor = getCorridorBySlug(slug);
  if (!corridor) notFound();

  const { settings } = await getPublicRuntimeData();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: settings.legalName,
        url: `https://${settings.siteDomain}/kawasan/${corridor.slug}`,
        areaServed: corridor.estates,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Bandung Raya",
          addressRegion: "Jawa Barat",
          addressCountry: "ID",
        },
      },
      {
        "@type": "Product",
        name: `Paper Pallet Ekspor — ${corridor.zoneBadge}`,
        brand: { "@type": "Brand", name: settings.brandName },
        description: corridor.metaDescId,
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "IDR",
          lowPrice: 103000,
          highPrice: 240000,
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: corridor.faqs.map((f) => ({
          "@type": "Question",
          name: f.qId,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.aId,
          },
        })),
      },
    ],
  };

  return (
    <PublicShell settings={settings}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CorridorLandingClient corridor={corridor} settings={settings} />
    </PublicShell>
  );
}
