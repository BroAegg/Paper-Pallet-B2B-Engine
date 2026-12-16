import type { MetadataRoute } from "next";
import { DEFAULT_COMPANY_SETTINGS } from "@/lib/db/defaults";
import { WEST_JAVA_CORRIDORS } from "@/lib/seo/westJavaCorridors";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = `https://${DEFAULT_COMPANY_SETTINGS.siteDomain}`;
  const now = new Date();

  return [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/kalkulator-roi`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/trial-gratis`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    ...WEST_JAVA_CORRIDORS.map((c) => ({
      url: `${baseUrl}/kawasan/${c.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
  ];
}
