import React from "react";
import Link from "next/link";
import { SEO_TOOLS, SeoToolConfig } from "@/lib/seo-tools";
import { ShieldCheck, Cpu, Zap, ArrowUpRight } from "lucide-react";

interface SeoContentSectionProps {
  tool: SeoToolConfig;
}

export function SeoContentSection({ tool }: SeoContentSectionProps) {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: tool.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  return (
    <div className="seo-content-grid">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Step-by-Step Guide */}
      <section className="seo-card" aria-labelledby="heading-how-it-works">
        <h2 id="heading-how-it-works" style={{ fontSize: "1.28rem", fontWeight: 700 }}>
          Cómo usar {tool.shortName} en 3 pasos (100% en tu navegador)
        </h2>
        <div className="steps-grid">
          {tool.steps.map((step, idx) => (
            <div key={idx} className="step-box">
              <div
                style={{
                  fontWeight: 700,
                  fontSize: "0.95rem",
                  marginBottom: "0.35rem",
                  color: "var(--text-primary)",
                }}
              >
                {step.title}
              </div>
              <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Technical Comparison Table */}
      <section className="seo-card" aria-labelledby="heading-comparison">
        <h2 id="heading-comparison" style={{ fontSize: "1.25rem", fontWeight: 700 }}>
          {tool.comparisonTitle}
        </h2>
        <div style={{ overflowX: "auto" }}>
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Escenario / Métrica</th>
                <th>Archivo sin Optimizar</th>
                <th>Resultado con StudioZero</th>
                <th>Ventaja Clave</th>
              </tr>
            </thead>
            <tbody>
              {tool.comparisonRows.map((row, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 600 }}>{row.metric}</td>
                  <td style={{ color: "var(--text-secondary)" }}>{row.before}</td>
                  <td
                    style={{
                      color: "var(--accent-emerald)",
                      fontFamily: "var(--font-geist-mono), monospace",
                      fontWeight: 600,
                    }}
                  >
                    {row.after}
                  </td>
                  <td>{row.advantage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Architecture $0 & Privacy Guarantee */}
      <section className="seo-card" aria-labelledby="heading-architecture">
        <h2
          id="heading-architecture"
          style={{ fontSize: "1.22rem", fontWeight: 700, marginBottom: "0.9rem" }}
        >
          Por qué nuestra arquitectura WebAssembly local supera a los conversores en la nube
        </h2>
        <div className="steps-grid">
          <div className="step-box">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontWeight: 700,
                marginBottom: "0.35rem",
              }}
            >
              <ShieldCheck size={18} style={{ color: "var(--accent-emerald)" }} />
              <span>Privacidad Absoluta (Zero-Upload)</span>
            </div>
            <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
              Tus fotografías HEIC personales, contratos, prototipos o clips de video jamás se
              suben a servidores de terceros. Todo se procesa dentro del sandbox de tu navegador.
            </p>
          </div>

          <div className="step-box">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontWeight: 700,
                marginBottom: "0.35rem",
              }}
            >
              <Cpu size={18} style={{ color: "var(--accent-primary)" }} />
              <span>HTML5 Canvas + ONNX + @ffmpeg/wasm</span>
            </div>
            <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
              Aprovechamos la aceleración de tu propio procesador y tarjeta gráfica mediante
              WebAssembly para recortar fondos, escalar píxeles y comprimir video al instante.
            </p>
          </div>

          <div className="step-box">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontWeight: 700,
                marginBottom: "0.35rem",
              }}
            >
              <Zap size={18} style={{ color: "var(--accent-amber)" }} />
              <span>Sin Límites de Peso ni Colas</span>
            </div>
            <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
              Al no depender del ancho de banda de subida a un servidor remoto, puedes procesar
              lotes completos de imágenes de alta resolución en milisegundos.
            </p>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="seo-card" aria-labelledby="heading-faq">
        <h2
          id="heading-faq"
          style={{ fontSize: "1.22rem", fontWeight: 700, marginBottom: "1rem" }}
        >
          Preguntas Frecuentes sobre {tool.shortName}
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
          {tool.faqs.map((faq, idx) => (
            <div
              key={idx}
              style={{
                padding: "1rem 1.15rem",
                borderRadius: "8px",
                backgroundColor: "var(--bg-elevated)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <h3 style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                {faq.question}
              </h3>
              <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Internal Linking Directory to all SEO Tools */}
      <section className="seo-card" aria-labelledby="heading-all-tools">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "0.75rem",
          }}
        >
          <h2 id="heading-all-tools" style={{ fontSize: "1.18rem", fontWeight: 700 }}>
            Directorio de Herramientas Multimedia Especializadas
          </h2>
          <Link
            href="/api-plugins"
            style={{
              fontSize: "0.83rem",
              fontWeight: 600,
              color: "var(--accent-primary)",
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
            }}
          >
            <span>¿Agencia o Tienda Shopify/WP? Ver API Batch por Webhook</span>
            <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="internal-links-grid">
          {SEO_TOOLS.map((item) => (
            <Link
              key={item.slug}
              href={`/tools/${item.slug}`}
              className="tool-link-card"
              style={{
                borderColor:
                  item.slug === tool.slug ? "var(--accent-primary)" : "var(--border-subtle)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: "0.72rem",
                  color: "var(--text-muted)",
                  fontFamily: "var(--font-geist-mono), monospace",
                  textTransform: "uppercase",
                }}
              >
                <span>{item.category}</span>
                <ArrowUpRight size={13} />
              </div>
              <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{item.shortName}</div>
              <div style={{ fontSize: "0.77rem", color: "var(--text-secondary)" }}>
                /tools/{item.slug}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
