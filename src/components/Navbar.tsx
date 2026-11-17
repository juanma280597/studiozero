"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Image as ImageIcon,
  Scissors,
  Film,
  Music,
  Webhook,
  Sun,
  Moon,
  Sparkles,
} from "lucide-react";

const THEME_STORAGE_KEY = "studiozero-theme";
const THEME_CHANGE_EVENT = "studiozero-theme-change";

function subscribeTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
  };
}

function getThemeSnapshot(): "dark" | "light" {
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  return saved === "light" ? "light" : "dark";
}

function getThemeServerSnapshot(): "dark" | "light" {
  return "dark";
}

export function Navbar() {
  const pathname = usePathname();
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  };

  return (
    <header className="studio-navbar">
      <div className="studio-navbar-inner">
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <Link href="/" className="brand-mark" id="nav-brand-home">
            <span className="brand-logo-box">SZ</span>
            <span>StudioZero</span>
          </Link>
          <span className="zero-cost-tag" title="100% procesado en el navegador con $0 de servidor">
            $0 WASM • 100% Local
          </span>
        </div>

        <nav className="nav-links" aria-label="Herramientas principales">
          <Link
            href="/tools/webp-to-jpg"
            id="nav-link-webp"
            className={`nav-pill ${pathname === "/tools/webp-to-jpg" ? "active" : ""}`}
          >
            <ImageIcon size={15} />
            <span>WebP / HEIC / AVIF</span>
          </Link>
          <Link
            href="/tools/resize-image"
            id="nav-link-resize"
            className={`nav-pill ${pathname === "/tools/resize-image" ? "active" : ""}`}
          >
            <Sparkles size={15} />
            <span>Tamaño y Escala</span>
          </Link>
          <Link
            href="/tools/remove-bg"
            id="nav-link-removebg"
            className={`nav-pill ${
              pathname === "/tools/remove-bg" || pathname === "/tools/fondo-blanco-ecommerce"
                ? "active"
                : ""
            }`}
          >
            <Scissors size={15} />
            <span>Quitar Fondo IA</span>
          </Link>
          <Link
            href="/tools/compress-video"
            id="nav-link-video"
            className={`nav-pill ${
              pathname === "/tools/compress-video" || pathname === "/tools/video-to-gif"
                ? "active"
                : ""
            }`}
          >
            <Film size={15} />
            <span>Comprimir Video</span>
          </Link>
          <Link
            href="/tools/compress-audio"
            id="nav-link-audio"
            className={`nav-pill ${
              pathname === "/tools/compress-audio" || pathname === "/tools/mp4-to-mp3"
                ? "active"
                : ""
            }`}
          >
            <Music size={15} />
            <span>Audio MP3/WAV</span>
          </Link>
          <Link
            href="/api-plugins"
            id="nav-link-b2b"
            className={`nav-pill ${pathname === "/api-plugins" ? "active" : ""}`}
          >
            <Webhook size={15} />
            <span>API & Plugins B2B</span>
          </Link>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            id="btn-toggle-theme"
            className="icon-btn"
            onClick={toggleTheme}
            title="Cambiar entre modo Estudio Oscuro y Claro"
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            <span>{theme === "dark" ? "Modo Claro" : "Modo Oscuro"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
