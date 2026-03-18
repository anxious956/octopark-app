import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Providers } from "@/components/shared/providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "OctoPark — Akilli Park Yonetimi",
    template: "%s | OctoPark",
  },
  description:
    "Gercek zamanli park yeri bulun, rezerve edin, odeyin. Akilli sehir park yonetim platformu.",
  keywords: ["otopark", "park yeri", "akilli sehir", "park yonetimi", "rezervasyon"],
  authors: [{ name: "OctoPark" }],
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: "OctoPark",
    title: "OctoPark — Akilli Park Yonetimi",
    description:
      "Gercek zamanli park yeri bulun, rezerve edin, odeyin. Akilli sehir park yonetim platformu.",
  },
  twitter: {
    card: "summary_large_image",
    title: "OctoPark — Akilli Park Yonetimi",
    description:
      "Gercek zamanli park yeri bulun, rezerve edin, odeyin.",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "OctoPark",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8FAFC" },
    { media: "(prefers-color-scheme: dark)", color: "#0F172A" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
