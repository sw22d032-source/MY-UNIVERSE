import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "My Little Universe ✨",
  description: "Чи бол миний ертөнц.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#05030f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
