import type { Metadata, Viewport } from "next";
import "@fontsource/bodoni-moda/400.css";
import "@fontsource/bodoni-moda/400-italic.css";
import "@fontsource/bodoni-moda/500.css";
import "@fontsource/bodoni-moda/500-italic.css";
import "@fontsource/grenze-gotisch/500.css";
import "@fontsource/grenze-gotisch/700.css";
import "@fontsource/ibarra-real-nova/400.css";
import "@fontsource/ibarra-real-nova/400-italic.css";
import "@fontsource/mrs-saint-delafield/400.css";
import "@fontsource/syne/500.css";
import "@fontsource/syne/600.css";
import "./globals.css";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title: "For Eniola ✦",
  description: "A little something, made just for you.",
  openGraph: {
    title: "For Eniola ✦",
    description: "A little something, made just for you.",
    images: [{ url: "/og.jpg", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", images: ["/og.jpg"] },
  icons: { icon: "/icon.svg" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0b0807",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="locked">
      <body>{children}</body>
    </html>
  );
}
