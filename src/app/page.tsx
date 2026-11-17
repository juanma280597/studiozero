import React from "react";
import { Navbar } from "@/components/Navbar";
import { UnifiedStudio } from "@/components/UnifiedStudio";
import { SeoContentSection } from "@/components/SeoContentSection";
import { SEO_TOOLS } from "@/lib/seo-tools";
import { ShieldCheck } from "lucide-react";

export default function HomePage() {
  const defaultSeoTool = SEO_TOOLS[0];

  return (
    <>
      <Navbar />
      <main className="page-shell">
        <div className="hero-header">
          <div className="hero-header-top">
            <h1 className="hero-title">
              Estudio Multimedia en el Navegador: Imágenes, Fondos IA, Audio y Video
            </h1>
            <div className="privacy-banner">
              <ShieldCheck size={16} style={{ color: "var(--accent-emerald)" }} />
              <span>Arquitectura $0 Servidor • 100% Procesado Localmente en tu Dispositivo</span>
            </div>
          </div>
          <p className="hero-subtitle">
            Convierte formatos modernos (WebP, AVIF, HEIC a JPG/PNG), ajusta tamaño y escala a
            medida o con plantillas para redes y Shopify, elimina fondos con IA y comprime clips
            de audio/video con previsualización Antes/Después en tiempo real.
          </p>
        </div>

        <UnifiedStudio />

        <SeoContentSection tool={defaultSeoTool} />
      </main>
    </>
  );
}
