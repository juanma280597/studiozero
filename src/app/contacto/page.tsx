import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { InfoShell } from "@/components/InfoShell";
import { CONTACT_EMAIL, CONTACT_MAILTO, pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Contacto | StudioZero",
  description:
    "Escríbele a StudioZero por correo. No hay formulario: las preguntas de las herramientas, la privacidad y los productos en desarrollo se atienden en juanma280597+studiozero@gmail.com.",
  path: "/contacto",
});

export default function ContactoPage() {
  return (
    <InfoShell
      title="Contacto"
      lede="Las preguntas sobre las herramientas, la privacidad, los términos o los productos en desarrollo se atienden por correo."
    >
      <section className="seo-card">
        <div className="legal-prose">
          <h2>Correo</h2>
          <p>
            <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>
          </p>
          <p>
            <a className="primary-action-btn contact-mail-btn" href={CONTACT_MAILTO}>
              <Mail size={16} />
              <span>Escribir a StudioZero</span>
            </a>
          </p>
          <p>
            No hay formulario en el sitio. El mensaje lo envías desde tu propio correo y llega a
            esa bandeja. No guardamos direcciones en el navegador ni en una lista automática.
          </p>
          <p>
            También puedes leer <Link href="/acerca">acerca de StudioZero</Link>, la{" "}
            <Link href="/privacidad">política de privacidad</Link> y los{" "}
            <Link href="/terminos">términos de uso</Link>.
          </p>
        </div>
      </section>
    </InfoShell>
  );
}
