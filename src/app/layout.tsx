import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans, Syne } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { getSiteUrl } from "@/lib/env";

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const siteUrl = getSiteUrl();
let metadataBase: URL | undefined;
if (siteUrl) {
  try {
    metadataBase = new URL(siteUrl);
  } catch {
    metadataBase = undefined;
  }
}

export const metadata: Metadata = {
  ...(metadataBase ? { metadataBase } : {}),
  title: {
    default: "XYZ — Minimalist Luxury Menswear & Streetwear India",
    template: "%s | XYZ Atelier",
  },
  description:
    "XYZ is an independent Indian menswear house crafting architectural streetwear, 280 GSM oversized tees, heavyweight hoodies, and tailored bottomwear.",
  keywords: [
    "XYZ",
    "luxury streetwear India",
    "oversized t-shirts men",
    "minimalist menswear",
    "heavyweight hoodies",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "XYZ Atelier",
    title: "XYZ — Minimalist Luxury Menswear & Streetwear India",
    description:
      "Architectural menswear engineered in heavyweight 280–480 GSM organic cotton.",
    images: [
      {
        url: "/images/hero-campaign.webp",
        width: 1600,
        height: 900,
        alt: "XYZ Atelier Campaign",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "XYZ — Minimalist Luxury Menswear & Streetwear India",
    description:
      "Architectural menswear engineered in heavyweight 280–480 GSM organic cotton.",
    images: ["/images/hero-campaign.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${jakarta.variable} ${cormorant.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-canvas text-obsidian selection:bg-obsidian selection:text-bone">
        <Providers>
          <Navbar />
          <CartDrawer />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
