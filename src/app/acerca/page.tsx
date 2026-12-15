import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { InfoShell } from "@/components/InfoShell";
import { CONTACT_EMAIL, CONTACT_MAILTO, pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Acerca de StudioZero",
  description:
    "StudioZero es un estudio gratuito para convertir y optimizar imágenes, audio y video en el navegador, sin subir tus archivos a un servidor.",
  path: "/acerca",
});

export default function AcercaPage() {
  return (
    <InfoShell
      title="Acerca de StudioZero"
      lede="Un estudio gratuito para convertir y optimizar imágenes, audio y video sin instalar programas."
    >
      <section className="seo-card">
        <div className="legal-prose">
          <h2>Qué es</h2>
          <p>
            StudioZero convierte imágenes WebP, AVIF, HEIC, JPG y PNG, cambia su tamaño, quita el
            fondo y comprime audio o video. El trabajo ocurre en tu navegador: tus archivos no se
            suben a un servidor de StudioZero.
          </p>
          <p>
            Lo publica Juan Manuel. La interfaz está en español de México y las herramientas del
            estudio se usan sin costo. Puedes abrirlas desde la <Link href="/">portada</Link>.
          </p>
        </div>
      </section>

      <section className="seo-card">
        <div className="legal-prose">
          <h2>Qué sigue en desarrollo</h2>
          <p>
            La app de Shopify, el plugin de WordPress y la API para catálogos están en desarrollo.
            Todavía no se pueden instalar ni llamar, y no hay una fecha de disponibilidad. Si te
            interesa ese trabajo, escríbenos a <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>. No
            recogemos correos en un formulario.
          </p>
          <p>
            Más detalle en <Link href="/api-plugins">API y plugins</Link>. La forma en que tratamos
            los archivos está en la <Link href="/privacidad">política de privacidad</Link> y las
            condiciones de uso, en los <Link href="/terminos">términos</Link>.
          </p>
        </div>
      </section>
    </InfoShell>
  );
}
