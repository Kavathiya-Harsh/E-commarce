import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import "./globals.css";

const siteUrl =
  process.env.NEXTAUTH_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NOVA — considered essentials",
    template: "%s · NOVA",
  },
  description: "A curated home for considered everyday essentials across living, dining, lighting, textiles, and decor.",
  openGraph: {
    title: "NOVA — considered essentials",
    description: "Thoughtful objects, quiet colours and natural materials for a home that feels entirely yours.",
    type: "website",
    siteName: "NOVA",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
