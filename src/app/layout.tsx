import type { Metadata, Viewport } from "next";
import { Syncopate, Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE } from "@/data/portfolio";

const syncopate = Syncopate({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-display",
  display: "swap",
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#05070d",
};

export const metadata: Metadata = {
  title: "Yogeshwaran V | Software Developer & Applied AI",
  description:
    "Yogeshwaran V — 2027 Computer Science graduate candidate in Chennai. Java, Spring Boot, applied AI and Android projects, internships and résumé.",
  metadataBase: new URL(SITE.ogUrl),
  alternates: {
    canonical: SITE.ogUrl,
  },
  openGraph: {
    type: "website",
    title: "Yogeshwaran V | Software Developer",
    description: "Explore my Java backend, applied AI, Android and NEXORA project work.",
    url: SITE.ogUrl,
    images: [{ url: SITE.ogImage }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yogeshwaran V | Software Developer",
    description: "Explore my Java backend, applied AI, Android and NEXORA project work.",
    images: [SITE.ogImage],
  },
  icons: {
    icon: SITE.favicon,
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
      className={`${syncopate.variable} ${hankenGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
