import type { Metadata } from "next";
import { LanguageProvider } from "@/components/i18n/LanguageContext";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CV Gunung Makmur Abadi — Spesialis Paper Pallet Ekspor Bebas ISPM-15 | Bandung",
    template: "%s | CV Gunung Makmur Abadi",
  },
  description:
    "Produsen langsung Paper Pallet (Honeycomb & Corrugated Export Pallet) di Bandung Raya, Jawa Barat. Hemat biaya air freight, 100% bebas ISPM-15, Custom Oversized MOQ rendah 15–30 pcs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="scroll-smooth">
      <body className="min-h-screen overflow-x-hidden bg-white text-slate-900 antialiased">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
