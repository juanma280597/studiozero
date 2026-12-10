"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Webhook, ShoppingBag, Globe, Server, Copy, Check, Mail } from "lucide-react";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/lib/site";

const SAMPLE_WEBHOOK_PAYLOAD = `{
  "event": "studiozero.batch.optimize",
  "platform": "shopify_app_webhook",
  "shop_domain": "mi-tienda-oficial.myshopify.com",
  "webhook_callback_url": "https://mi-tienda.com/webhooks/studiozero-ready",
  "pipeline": {
    "remove_background": true,
    "backdrop_fill": "#FFFFFF",
    "add_contact_shadow": true,
    "resize_preset": "shopify-product-2048x2048",
    "output_format": "webp",
    "quality": 84
  },
  "assets": [
    { "product_id": "89234101", "src": "https://cdn.shopify.com/s/files/sku-01.heic" },
    { "product_id": "89234102", "src": "https://cdn.shopify.com/s/files/sku-02.jpg" }
  ]
}`;

export function ApiPluginsClient() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(SAMPLE_WEBHOOK_PAYLOAD);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <Navbar />
      <main className="page-shell">
        <div className="hero-header">
          <div className="hero-header-top">
            <h1 className="hero-title">API y plugins para tiendas, en desarrollo</h1>
            <span className="dev-badge">En desarrollo</span>
          </div>
          <p className="hero-subtitle">
            Hoy StudioZero optimiza imágenes, audio y video en tu navegador, sin subir archivos. La
            app de Shopify, el plugin de WordPress y la API por webhooks están en desarrollo: no
            se pueden instalar ni llamar, y no hay fecha de disponibilidad.
          </p>
        </div>

        <div className="steps-grid" style={{ marginBottom: "2rem" }}>
          <div className="seo-card">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "0.55rem",
                marginBottom: "0.5rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.55rem",
                  fontWeight: 700,
                  fontSize: "1.05rem",
                }}
              >
                <ShoppingBag size={20} style={{ color: "var(--accent-primary)" }} />
                <span>App para Shopify</span>
              </div>
              <span className="dev-badge">En desarrollo</span>
            </div>
            <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>
              La idea es que, más adelante, una app escuche <code>products/create</code> y{" "}
              <code>products/update</code>, recorte el fondo y deje la foto en WebP. Esa app todavía
              no existe y no se puede instalar.
            </p>
          </div>

          <div className="seo-card">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "0.55rem",
                marginBottom: "0.5rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.55rem",
                  fontWeight: 700,
                  fontSize: "1.05rem",
                }}
              >
                <Globe size={20} style={{ color: "var(--accent-emerald)" }} />
                <span>Plugin WordPress / WooCommerce</span>
              </div>
              <span className="dev-badge">En desarrollo</span>
            </div>
            <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>
              Queremos optimizar la biblioteca de medios y convertir HEIC o PNG sin saturar el
              hosting. El plugin todavía no existe y no hay un paquete para descargar.
            </p>
          </div>

          <div className="seo-card">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "0.55rem",
                marginBottom: "0.5rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.55rem",
                  fontWeight: 700,
                  fontSize: "1.05rem",
                }}
              >
                <Server size={20} style={{ color: "var(--accent-amber)" }} />
                <span>API por webhooks</span>
              </div>
              <span className="dev-badge">En desarrollo</span>
            </div>
            <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>
              El diseño contempla un worker que reciba un lote, valide una firma y devuelva los
              archivos optimizados. Ese endpoint no está publicado y hoy no acepta trabajos.
            </p>
          </div>
        </div>

        <div className="studio-workspace">
          <section className="seo-card">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "0.85rem",
                gap: "0.75rem",
                flexWrap: "wrap",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontWeight: 700 }}>
                <Webhook size={18} style={{ color: "var(--accent-primary)" }} />
                <span>Borrador del contrato (no operativo)</span>
              </div>
              <button type="button" className="icon-btn" onClick={handleCopy}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? "Copiado" : "Copiar JSON"}</span>
              </button>
            </div>

            <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)", marginBottom: "0.85rem" }}>
              Este JSON ilustra la forma que estamos diseñando. No hay una URL pública que lo
              reciba ni un procesador en la nube conectado al estudio.
            </p>

            <pre
              style={{
                backgroundColor: "var(--bg-input)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "10px",
                padding: "1.1rem",
                overflowX: "auto",
                fontFamily: "var(--font-geist-mono), monospace",
                fontSize: "0.8rem",
                lineHeight: 1.6,
                color: "var(--text-primary)",
              }}
            >
              {SAMPLE_WEBHOOK_PAYLOAD}
            </pre>
          </section>

          <aside className="inspector-card">
            <div className="inspector-section-title">
              <span>Escríbenos</span>
            </div>
            <p style={{ fontSize: "0.83rem", color: "var(--text-secondary)" }}>
              Si te interesa la app de Shopify, el plugin de WordPress o la API, mándanos un correo.
              Esta página no guarda direcciones: el mensaje lo envías tú desde tu cliente de correo.
            </p>
            <p style={{ fontSize: "0.92rem", fontWeight: 700 }}>
              <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>
            </p>
            <a className="primary-action-btn" href={CONTACT_MAILTO}>
              <Mail size={16} />
              <span>Escribir a StudioZero</span>
            </a>
          </aside>
        </div>
      </main>
    </>
  );
}
