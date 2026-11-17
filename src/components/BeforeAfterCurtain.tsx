"use client";

import React, { useRef, useState } from "react";
import { MoveHorizontal, ZoomIn, ZoomOut, Eye } from "lucide-react";

interface BeforeAfterCurtainProps {
  beforeUrl: string;
  afterUrl: string;
  beforeLabel: string;
  afterLabel: string;
  altText: string;
}

export function BeforeAfterCurtain({
  beforeUrl,
  afterUrl,
  beforeLabel,
  afterLabel,
  altText,
}: BeforeAfterCurtainProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [splitPct, setSplitPct] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [onlyAfter, setOnlyAfter] = useState(false);

  const updatePosition = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    setSplitPct(Math.round((x / rect.width) * 100));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (onlyAfter) return;
    setIsDragging(true);
    updatePosition(e.clientX);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || onlyAfter) return;
    updatePosition(e.clientX);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  return (
    <div style={{ position: "relative", width: "100%" }}>
      {/* Floating Top Zoom & View Mode Bar */}
      <div
        style={{
          position: "absolute",
          top: 12,
          right: 12,
          zIndex: 25,
          display: "flex",
          alignItems: "center",
          gap: "0.35rem",
          backgroundColor: "rgba(11, 12, 14, 0.82)",
          backdropFilter: "blur(8px)",
          padding: "0.28rem 0.45rem",
          borderRadius: "8px",
          border: "1px solid rgba(255,255,255,0.14)",
          color: "#f8fafc",
        }}
      >
        <button
          type="button"
          id="btn-curtain-toggle-view"
          onClick={() => setOnlyAfter((prev) => !prev)}
          style={{
            background: onlyAfter ? "var(--accent-primary)" : "transparent",
            border: "none",
            color: "#ffffff",
            fontSize: "0.73rem",
            fontWeight: 600,
            padding: "0.22rem 0.5rem",
            borderRadius: "5px",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.3rem",
          }}
        >
          <Eye size={13} />
          <span>{onlyAfter ? "Ver Cortina A/B" : "Solo Resultado"}</span>
        </button>

        <button
          type="button"
          id="btn-zoom-out"
          onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
          style={{
            background: "transparent",
            border: "none",
            color: "#f8fafc",
            cursor: "pointer",
            padding: "0.2rem",
            display: "inline-flex",
          }}
          title="Alejar zoom"
        >
          <ZoomOut size={14} />
        </button>
        <span
          style={{
            fontFamily: "var(--font-geist-mono), monospace",
            fontSize: "0.72rem",
            minWidth: "38px",
            textAlign: "center",
          }}
        >
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          id="btn-zoom-in"
          onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.5).toFixed(1))))}
          style={{
            background: "transparent",
            border: "none",
            color: "#f8fafc",
            cursor: "pointer",
            padding: "0.2rem",
            display: "inline-flex",
          }}
          title="Acercar zoom para inspeccionar bordes y píxeles"
        >
          <ZoomIn size={14} />
        </button>
      </div>

      <div
        ref={containerRef}
        className="comparison-container"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={{ cursor: onlyAfter ? "default" : "ew-resize" }}
      >
        {/* Right/Bottom Layer: Processed Output ("DESPUÉS") */}
        <div className="comparison-img-layer">
          <img
            src={afterUrl}
            alt={`${altText} - Optimizado`}
            style={{
              transform: `scale(${zoom})`,
              transition: "transform 0.15s ease",
            }}
          />
        </div>

        {/* Left/Top Layer: Original Input ("ANTES") clipped by splitPct */}
        {!onlyAfter && (
          <div
            className="comparison-img-layer"
            style={{
              clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
            }}
          >
            <img
              src={beforeUrl}
              alt={`${altText} - Original`}
              style={{
                transform: `scale(${zoom})`,
                transition: "transform 0.15s ease",
              }}
            />
          </div>
        )}

        {/* Vertical Split Curtain Line & Handle */}
        {!onlyAfter && (
          <div className="curtain-divider" style={{ left: `${splitPct}%` }}>
            <div className="curtain-handle" title="Arrastra para comparar Antes y Después">
              <MoveHorizontal size={18} />
            </div>
          </div>
        )}

        {!onlyAfter && <div className="corner-pill left">ANTES • {beforeLabel}</div>}
        <div className="corner-pill right">DESPUÉS • {afterLabel}</div>
      </div>
    </div>
  );
}
