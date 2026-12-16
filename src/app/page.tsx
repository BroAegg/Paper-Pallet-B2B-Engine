import React from "react";
import { PublicShell } from "@/components/layout/PublicShell";
import { AuthorityHomeClient } from "@/components/home/AuthorityHomeClient";
import { getPublicRuntimeData } from "@/lib/db/runtime";

export default async function HomePage() {
  const { settings, skus } = await getPublicRuntimeData();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: settings.legalName,
        url: `https://${settings.siteDomain}`,
        description:
          "Produsen langsung Paper Pallet (Honeycomb & Corrugated Export Pallet) di Bandung Raya, Jawa Barat — 100% bebas ISPM-15.",
        areaServed: [
          "Bandung Raya",
          "Cimahi",
          "Padalarang",
          "Rancaekek",
          "Purwakarta",
          "Subang",
          "Karawang",
          "Cikarang",
          "Bekasi",
        ],
        address: {
          "@type": "PostalAddress",
          addressLocality: "Bandung Raya",
          addressRegion: "Jawa Barat",
          addressCountry: "ID",
        },
      },
      {
        "@type": "Product",
        name: "Paper Pallet Ekspor (Honeycomb & Corrugated Export Pallet)",
        brand: { "@type": "Brand", name: settings.brandName },
        description:
          "Pallet karton ekspor 100% bebas ISPM-15 dengan Grade A Eco-Recycled & Grade B New Mill Export, kapasitas statis 2.000–3.000 kg, dinamis 800–1.000 kg.",
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "IDR",
          lowPrice: 103000,
          highPrice: 240000,
          offerCount: skus.length,
        },
      },
    ],
  };

  return (
    <PublicShell settings={settings}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AuthorityHomeClient settings={settings} skus={skus} />
    </PublicShell>
  );
}
