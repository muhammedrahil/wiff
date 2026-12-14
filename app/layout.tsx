import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { WHIFF_BRANDING } from "@/lib/branding/whiff";
import { themeStylesheet } from "@/lib/branding/theme";

const geistSans = Plus_Jakarta_Sans({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";
const NAME = WHIFF_BRANDING.name;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: NAME, template: "%s | " + NAME },
  description: WHIFF_BRANDING.tagline,
  applicationName: NAME,
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: NAME,
    title: NAME,
    description: WHIFF_BRANDING.tagline,
  },
  twitter: {
    card: "summary_large_image",
    title: NAME,
    description: WHIFF_BRANDING.tagline,
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#393be7",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <style id="store-theme">{themeStylesheet(WHIFF_BRANDING)}</style>
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">{children}</body>
    </html>
  );
}
