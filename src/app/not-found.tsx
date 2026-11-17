import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { ArrowLeft, Image as ImageIcon, Scissors, Film, Music, Webhook } from "lucide-react";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="page-shell">
        <div
          className="seo-card"
          style={{
            maxWidth: "720px",
            margin: "2.5rem auto",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "1rem",
          }}
        >
          <span className="zero-cost-tag">Error 404</span>
          <h1 className="hero-title" style={{ fontSize: "1.9rem" }}>
            Página o herramienta no encontrada
          </h1>
          <p className="hero-subtitle" style={{ maxWidth: "540px" }}>
            La ruta que buscas no existe o fue movida. Puedes volver al Estudio principal o abrir
            directamente una de nuestras herramientas gratuitas en el navegador:
          </p>

          <Link
            href="/"
            className="primary-action-btn"
            style={{ width: "auto", padding: "0.7rem 1.35rem", marginTop: "0.35rem" }}
          >
            <ArrowLeft size={16} />
            <span>Volver al Estudio StudioZero</span>
          </Link>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "0.55rem",
              marginTop: "0.75rem",
            }}
          >
            <Link href="/tools/webp-to-jpg" className="nav-pill">
              <ImageIcon size={14} />
              <span>WebP a JPG</span>
            </Link>
            <Link href="/tools/remove-bg" className="nav-pill">
              <Scissors size={14} />
              <span>Quitar Fondo IA</span>
            </Link>
            <Link href="/tools/compress-video" className="nav-pill">
              <Film size={14} />
              <span>Comprimir Video</span>
            </Link>
            <Link href="/tools/compress-audio" className="nav-pill">
              <Music size={14} />
              <span>Comprimir Audio</span>
            </Link>
            <Link href="/api-plugins" className="nav-pill">
              <Webhook size={14} />
              <span>API & Plugins B2B</span>
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
