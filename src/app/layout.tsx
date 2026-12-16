import type { Metadata, Viewport } from "next";
import "@fontsource/prata/cyrillic-400.css";
import "@fontsource/prata/latin-400.css";
import "@fontsource-variable/manrope/wght.css";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { BRAND } from "@/lib/content";
import { SITE_URL, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "СЛОЙ — кондитерская с конструктором тортов в Москве",
    template: "%s — СЛОЙ",
  },
  description: BRAND.description,
  keywords: [
    "торт на заказ Москва",
    "конструктор тортов",
    "свадебный торт",
    "детский торт на заказ",
    "кондитерская СЛОЙ",
  ],
  authors: [{ name: "Кондитерская СЛОЙ" }],
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: absoluteUrl("/"),
    siteName: "СЛОЙ",
    title: "СЛОЙ — кондитерская с конструктором тортов",
    description: BRAND.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "СЛОЙ — кондитерская с конструктором тортов",
    description: BRAND.description,
  },
  alternates: { canonical: absoluteUrl("/") },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#f7f1e7",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="h-full">
      <body className="flex min-h-full flex-col antialiased">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
