import type { Metadata, Viewport } from "next";
import { content } from "@/content";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

// Vercel дээр байршуулахад preview зургийн бүтэн хаягийг автоматаар тодорхойлно
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: content.share.title,
  description: content.share.description,
  robots: { index: false, follow: false },
  openGraph: {
    title: content.share.title,
    description: content.share.description,
    type: "website",
    locale: "mn_MN",
    siteName: "My Little Universe",
  },
  twitter: {
    card: "summary_large_image",
    title: content.share.title,
    description: content.share.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#05030f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn">
      <body className="font-sans antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}