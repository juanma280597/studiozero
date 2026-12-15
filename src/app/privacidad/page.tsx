import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { InfoShell } from "@/components/InfoShell";
import { CONTACT_EMAIL, CONTACT_MAILTO, POLICY_UPDATED, pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Política de privacidad | StudioZero",
  description:
    "StudioZero procesa tus imágenes, audio y video en el navegador. Conoce qué se guarda en tu equipo, las cookies y el uso previsto de Google AdSense.",
  path: "/privacidad",
});

export default function PrivacidadPage() {
  return (
    <InfoShell
      title="Política de privacidad"
      lede={`Así trata StudioZero tus archivos y los datos de tu navegador. Última actualización: ${POLICY_UPDATED}.`}
    >
      <section className="seo-card">
        <div className="legal-prose">
          <h2>Quién publica el sitio</h2>
          <p>
            StudioZero lo publica Juan Manuel. Si quieres preguntar por esta política, escribe a{" "}
            <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a> o usa la página de{" "}
            <Link href="/contacto">contacto</Link>.
          </p>
        </div>
      </section>

      <section className="seo-card">
        <div className="legal-prose">
          <h2>Tus archivos se procesan en el navegador</h2>
          <p>
            Las herramientas de imagen, audio y video se ejecutan en tu dispositivo. El estudio no
            sube tus fotos, videos ni audios a un servidor de StudioZero y no te pide una cuenta
            para guardarlos.
          </p>
          <ul>
            <li>Las imágenes se transforman con el lienzo del navegador, en la misma página.</li>
            <li>Los archivos HEIC se decodifican en tu equipo.</li>
            <li>
              El recorte de fondo usa un modelo de IA que corre en el navegador. Si ese modelo no
              carga, el recorte se hace en el lienzo, también de forma local.
            </li>
            <li>
              El video y el audio se procesan con WebAssembly en la memoria del navegador o, si ese
              motor no está disponible, con las funciones de audio y video del propio navegador.
            </li>
          </ul>
          <p>
            La app de Shopify, el plugin de WordPress y la API por webhooks están en desarrollo y
            no reciben archivos. El estudio que ves hoy no los envía a un servicio en la nube.
          </p>
        </div>
      </section>

      <section className="seo-card">
        <div className="legal-prose">
          <h2>Qué se guarda en este navegador</h2>
          <p>
            StudioZero recuerda en <code>localStorage</code> solo la preferencia de tema claro u
            oscuro, con la clave <code>studiozero-theme</code>, para dejar la interfaz como la
            dejaste. Esa preferencia no se envía a un servidor.
          </p>
          <p>
            No pedimos nombre, correo ni teléfono para usar las herramientas. No hay un formulario
            que guarde direcciones: si nos escribes, el mensaje sale desde tu propio correo.
          </p>
        </div>
      </section>

      <section className="seo-card">
        <div className="legal-prose">
          <h2>Cookies</h2>
          <p>
            StudioZero no instala cookies propias de analítica, de sesión ni de publicidad. No
            usamos Google Analytics ni un identificador propio de seguimiento.
          </p>
        </div>
      </section>

      <section className="seo-card">
        <div className="legal-prose">
          <h2>Uso previsto de Google AdSense</h2>
          <p>
            Tenemos previsto mostrar anuncios de terceros con Google AdSense. Cuando esos anuncios
            estén activos, Google puede guardar cookies o identificadores similares en tu navegador
            para mostrar anuncios, limitar cuántas veces ves uno y medir su rendimiento. Esas
            cookies las gestiona Google, no StudioZero.
          </p>
          <p>
            Puedes leer cómo Google usa los datos en su{" "}
            <a href="https://policies.google.com/privacy" rel="noopener noreferrer" target="_blank">
              política de privacidad
            </a>{" "}
            y el detalle de las cookies publicitarias en{" "}
            <a
              href="https://policies.google.com/technologies/ads"
              rel="noopener noreferrer"
              target="_blank"
            >
              Tecnologías publicitarias
            </a>
            . La personalización de anuncios se administra en{" "}
            <a href="https://adssettings.google.com/" rel="noopener noreferrer" target="_blank">
              Configuración de anuncios
            </a>
            .
          </p>
        </div>
      </section>

      <section className="seo-card">
        <div className="legal-prose">
          <h2>Motores que el navegador descarga</h2>
          <p>
            Para procesar en tu equipo, la página descarga el programa que hace el trabajo. Esa
            descarga no incluye el archivo que estás editando.
          </p>
          <ul>
            <li>
              El núcleo de FFmpeg puede pedirse a <code>unpkg.com</code>.
            </li>
            <li>
              El modelo de recorte de fondo puede pedirse a <code>staticimgly.com</code>.
            </li>
          </ul>
          <p>
            Tu archivo se queda en la memoria del navegador. Esos sitios solo ven la petición del
            motor (por ejemplo, la dirección IP de la descarga), según sus propias políticas.
          </p>
        </div>
      </section>

      <section className="seo-card">
        <div className="legal-prose">
          <h2>Cambios y contacto</h2>
          <p>
            El sitio no está dirigido a menores de 13 años y no recaba datos de menores a sabiendas.
            Si esta política cambia, actualizaremos la fecha de esta página. Para cualquier duda:{" "}
            <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>.
          </p>
        </div>
      </section>
    </InfoShell>
  );
}
