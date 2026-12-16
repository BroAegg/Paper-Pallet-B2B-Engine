import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CEO Admin Workspace — CV Gunung Makmur Abadi",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
