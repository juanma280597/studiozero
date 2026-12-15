import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { InfoShell } from "@/components/InfoShell";
import { CONTACT_EMAIL, CONTACT_MAILTO, POLICY_UPDATED, pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Términos de uso | StudioZero",
  description:
    "Condiciones de uso de StudioZero: herramientas gratuitas en el navegador, productos en desarrollo y anuncios previstos de Google AdSense.",
  path: "/terminos",
});

export default function TerminosPage() {
  return (
    <InfoShell
      title="Términos de uso"
      lede={`Al usar StudioZero aceptas estas condiciones. Última actualización: ${POLICY_UPDATED}.`}
    >
      <section className="seo-card">
        <div className="legal-prose">
          <h2>El servicio</h2>
          <p>
            StudioZero ofrece herramientas gratuitas para convertir y optimizar imágenes, audio y
            video en tu navegador. No hace falta crear una cuenta. El servicio se ofrece tal cual
            está, sin costo.
          </p>
        </div>
      </section>

      <section className="seo-card">
        <div className="legal-prose">
          <h2>Tus archivos</h2>
          <p>
            Tú eres responsable de los archivos que abres y de tener derecho a usarlos. StudioZero
            no revisa ese contenido: no sale de tu navegador hacia nosotros. Revisa el resultado
            antes de publicarlo. La conversión, el recorte de fondo y la compresión son automáticos
            y no garantizan un peso ni una calidad exactos.
          </p>
        </div>
      </section>

      <section className="seo-card">
        <div className="legal-prose">
          <h2>App, plugin y API en desarrollo</h2>
          <p>
            La app de Shopify, el plugin de WordPress y la API por webhooks están en desarrollo.
            Todavía no se ofrecen como servicio y estas condiciones no fijan una fecha de
            disponibilidad. Escribirnos no crea un contrato, una suscripción ni una lista de espera.
          </p>
          <p>
            El detalle está en <Link href="/api-plugins">API y plugins</Link>.
          </p>
        </div>
      </section>

      <section className="seo-card">
        <div className="legal-prose">
          <h2>Anuncios</h2>
          <p>
            El sitio está preparado para mostrar anuncios de Google AdSense. El contenido de esos
            anuncios lo definen los anunciantes y Google. StudioZero no te pide que hagas clic en
            ellos. El tratamiento de las cookies publicitarias está descrito en la{" "}
            <Link href="/privacidad">política de privacidad</Link>.
          </p>
        </div>
      </section>

      <section className="seo-card">
        <div className="legal-prose">
          <h2>Uso del sitio y responsabilidad</h2>
          <p>
            No uses StudioZero para interferir con su funcionamiento ni para vulnerar la ley. El
            nombre, la interfaz y los textos del sitio pertenecen a su autor. El software de
            terceros que corre en el navegador se rige por su propia licencia.
          </p>
          <p>
            En la medida que permita la ley mexicana, StudioZero no responde por la pérdida de un
            archivo, por una interrupción del navegador ni por el uso que le des al archivo
            exportado. El servicio puede cambiar o dejar de estar disponible.
          </p>
          <p>
            Dudas sobre estas condiciones: <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a> o la página
            de <Link href="/contacto">contacto</Link>.
          </p>
        </div>
      </section>
    </InfoShell>
  );
}
