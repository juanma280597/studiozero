import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title:
    "StudioZero | Optimizador y Conversor de Imágenes, Video, Audio y Quitar Fondo IA en el Navegador",
  description:
    "Convierte WebP, AVIF y HEIC a JPG/PNG, cambia el tamaño y escala a medidas personalizables, quita el fondo con IA y comprime clips de audio/video 100% gratis en tu navegador ($0 servidor).",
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
    locale: "es_ES",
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
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
