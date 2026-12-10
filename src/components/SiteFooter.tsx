import React from "react";
import Link from "next/link";
import { FOOTER_LINKS } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <p>StudioZero. Herramientas multimedia en el navegador.</p>
        <nav className="site-footer-nav" aria-label="Información del sitio">
          {FOOTER_LINKS.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
