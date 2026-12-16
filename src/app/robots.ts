import type { MetadataRoute } from "next";
import { DEFAULT_COMPANY_SETTINGS } from "@/lib/db/defaults";

export default function robots(): MetadataRoute.Robots {
  const domain = DEFAULT_COMPANY_SETTINGS.siteDomain;
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/kalkulator-roi", "/trial-gratis", "/uji-beban", "/kawasan/"],
        disallow: ["/admin", "/admin/", "/room", "/room/", "/api/admin"],
      },
    ],
    sitemap: `https://${domain}/sitemap.xml`,
  };
}
