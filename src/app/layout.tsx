import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://studiozero.pages.dev";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "StudioZero | Imágenes, video y audio gratis en el navegador",
  description:
    "Convierte WebP, AVIF y HEIC, cambia el tamaño, quita el fondo con IA y comprime audio o video. Gratis, en tu navegador y sin subir tus archivos.",
  keywords: [
    "convertir webp a jpg",
    "heic a jpg",
    "avif a png",
    "quitar fondo imagen ia",
    "comprimir video para whatsapp",
    "cambiar tamaño imagen pixeles",
    "optimizador de imagenes web",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title:
      "StudioZero | Optimizador y Conversor Multimedia 100% en el Navegador",
    description:
      "Convierte WebP, AVIF y HEIC a JPG/PNG, quita fondos con IA y comprime video/audio gratis sin subir archivos a ningún servidor.",
    url: "/",
    siteName: "StudioZero",
    locale: "es_MX",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "StudioZero | Estudio Multimedia $0 en el Navegador",
    description:
      "Optimiza imágenes, quita fondos con IA y comprime video/audio 100% local en tu navegador.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-MX" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
