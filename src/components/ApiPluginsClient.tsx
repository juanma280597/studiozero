"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/Navbar";
import {
  Webhook,
  ShoppingBag,
  Globe,
  Server,
  CheckCircle2,
  Copy,
  Check,
  Send,
} from "lucide-react";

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
  const [email, setEmail] = useState("");
  const [platform, setPlatform] = useState("shopify");
  const [volume, setVolume] = useState("10k-50k");
  const [submitted, setSubmitted] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(SAMPLE_WEBHOOK_PAYLOAD);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmitLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    const existing = JSON.parse(localStorage.getItem("studiozero-b2b-leads") || "[]");
    existing.push({
      email,
      platform,
      volume,
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem("studiozero-b2b-leads", JSON.stringify(existing));
    setSubmitted(true);
  };

  return (
    <>
      <Navbar />
      <main className="page-shell">
        <div className="hero-header">
          <div className="hero-header-top">
            <h1 className="hero-title">
              Escalabilidad B2B: Plugins para Shopify, WordPress & API Batch Webhook
            </h1>
            <span className="zero-cost-tag">Arquitectura Híbrida Lista para Escalar</span>
          </div>
          <p className="hero-subtitle">
            Hoy procesamos el 100% en el navegador con costo $0 de servidor. Nuestro motor
            desacoplado (<code>IMediaProcessor</code>) está diseñado para conectar mediante
            Webhooks con Cloudflare Workers y Render para automatizar catálogos enteros de
            agencias y tiendas online.
          </p>
        </div>

        <div className="steps-grid" style={{ marginBottom: "2rem" }}>
          <div className="seo-card">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.55rem",
                fontWeight: 700,
                fontSize: "1.05rem",
                marginBottom: "0.5rem",
              }}
            >
              <ShoppingBag size={20} style={{ color: "var(--accent-primary)" }} />
              <span>App Oficial para Shopify</span>
            </div>
            <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>
              Escucha el evento <code>products/create</code> y <code>products/update</code>:
              recorta el fondo de cada foto subida por el comerciante, aplica fondo blanco
              #FFFFFF con sombra de estudio y reemplaza la imagen por WebP 2048×2048 px
              automáticamente.
            </p>
          </div>

          <div className="seo-card">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.55rem",
                fontWeight: 700,
                fontSize: "1.05rem",
                marginBottom: "0.5rem",
              }}
            >
              <Globe size={20} style={{ color: "var(--accent-emerald)" }} />
              <span>Plugin WordPress / WooCommerce</span>
            </div>
            <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>
              Optimización automática de la Biblioteca de Medios (
              <code>wp_generate_attachment_metadata</code>) con conversión masiva de HEIC/PNG a
              WebP/AVIF y compresión de videos de producto vía webhook asíncrono sin saturar el
              hosting compartido de WordPress.
            </p>
          </div>

          <div className="seo-card">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.55rem",
                fontWeight: 700,
                fontSize: "1.05rem",
                marginBottom: "0.5rem",
              }}
            >
              <Server size={20} style={{ color: "var(--accent-amber)" }} />
              <span>Cloudflare Workers + Render Queue</span>
            </div>
            <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>
              El Edge Worker recibe el lote de URLs, valida la firma HMAC, encola el trabajo en
              Cloudflare Queues / Render y devuelve un webhook firmado con los activos ya
              optimizados en Cloudflare R2.
            </p>
          </div>
        </div>

        <div className="studio-workspace">
          {/* Webhook Contract Specification */}
          <section className="seo-card">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "0.85rem",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontWeight: 700 }}>
                <Webhook size={18} style={{ color: "var(--accent-primary)" }} />
                <span>Especificación del Contrato Webhook (CloudWebhookProcessor)</span>
              </div>
              <button type="button" className="icon-btn" onClick={handleCopy}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? "Copiado" : "Copiar JSON"}</span>
              </button>
            </div>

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

          {/* B2B Lead Capture Card */}
          <aside className="inspector-card">
            <div className="inspector-section-title">
              <span>Acceso Anticipado B2B / Agencias</span>
            </div>
            <p style={{ fontSize: "0.83rem", color: "var(--text-secondary)" }}>
              Valida la demanda antes de encender servidores: las agencias y tiendas interesadas
              pueden solicitar acceso prioritario al plugin de WordPress/Shopify o la API.
            </p>

            {submitted ? (
              <div
                style={{
                  padding: "1.25rem",
                  borderRadius: "10px",
                  backgroundColor: "var(--accent-emerald-soft)",
                  border: "1px solid var(--accent-emerald)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.45rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.45rem",
                    fontWeight: 700,
                    color: "var(--accent-emerald)",
                  }}
                >
                  <CheckCircle2 size={18} />
                  <span>¡Solicitud registrada con éxito!</span>
                </div>
                <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                  Hemos guardado tus preferencias ({platform.toUpperCase()} • {volume} activos/mes)
                  para notificarte en cuanto se active el endpoint de producción.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitLead}
                style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}
              >
                <div className="control-group">
                  <label htmlFor="b2b-email" className="control-label">
                    Correo de Agencia o Tienda Online
                  </label>
                  <input
                    id="b2b-email"
                    type="email"
                    required
                    placeholder="equipo@tu-tienda.com"
                    className="studio-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="control-group">
                  <label htmlFor="b2b-platform" className="control-label">
                    Integración Principal Requerida
                  </label>
                  <select
                    id="b2b-platform"
                    className="studio-select"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                  >
                    <option value="shopify">App de Shopify (Catálogo + Fondo Blanco)</option>
                    <option value="wordpress">Plugin WordPress / WooCommerce</option>
                    <option value="webhook-api">API REST / Webhook Directo (Cloudflare)</option>
                  </select>
                </div>

                <div className="control-group">
                  <label htmlFor="b2b-volume" className="control-label">
                    Volumen Mensual Estimado
                  </label>
                  <select
                    id="b2b-volume"
                    className="studio-select"
                    value={volume}
                    onChange={(e) => setVolume(e.target.value)}
                  >
                    <option value="1k-10k">1,000 a 10,000 imágenes / mes</option>
                    <option value="10k-50k">10,000 a 50,000 imágenes / mes</option>
                    <option value="50k+">Más de 50,000 activos / mes (Agencia)</option>
                  </select>
                </div>

                <button type="submit" id="btn-submit-b2b-lead" className="primary-action-btn">
                  <Send size={16} />
                  <span>Unirme a la Lista Prioritaria B2B</span>
                </button>
              </form>
            )}
          </aside>
        </div>
      </main>
    </>
  );
}
