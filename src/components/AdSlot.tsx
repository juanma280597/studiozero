"use client";

import React, { useState } from "react";
import { DollarSign, EyeOff } from "lucide-react";

interface AdSlotProps {
  slotId: string;
  formatLabel: string;
  positionName: string;
  rationale: string;
  minHeight?: number;
}

export function AdSlot({
  slotId,
  formatLabel,
  positionName,
  rationale,
  minHeight = 90,
}: AdSlotProps) {
  const [minimized, setMinimized] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

  if (minimized) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          margin: "0.35rem 0",
        }}
      >
        <button
          type="button"
          className="icon-btn"
          style={{ fontSize: "0.72rem", padding: "0.2rem 0.55rem" }}
          onClick={() => setMinimized(false)}
        >
          <DollarSign size={12} />
          <span>Mostrar Slot AdSense ({positionName})</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      className="ad-slot-frame"
      style={{ minHeight: `${minHeight}px` }}
      aria-label={`Espacio publicitario ${positionName}`}
    >
      <div className="ad-slot-header">
        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
          <DollarSign size={12} style={{ color: "var(--accent-emerald)" }} />
          <span>GOOGLE ADSENSE SLOT • {formatLabel}</span>
        </span>
        <button
          type="button"
          onClick={() => setMinimized(true)}
          style={{
            background: "transparent",
            border: "none",
            color: "var(--text-muted)",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.25rem",
            fontSize: "0.68rem",
          }}
          title="Ocultar previsualización de bloque AdSense"
        >
          <EyeOff size={12} />
          <span>Ocultar guía</span>
        </button>
      </div>

      {clientId ? (
        <ins
          className="adsbygoogle"
          style={{ display: "block", width: "100%", minHeight: `${minHeight - 36}px` }}
          data-ad-client={clientId}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            flexWrap: "wrap",
            paddingTop: "0.2rem",
          }}
        >
          <div>
            <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-primary)" }}>
              Ubicación de Alta Permanencia: {positionName}
            </div>
            <div style={{ fontSize: "0.76rem", color: "var(--text-secondary)" }}>
              {rationale}
            </div>
          </div>
          <span className="dim-badge">CLS 0.00 • Slot #{slotId}</span>
        </div>
      )}
    </aside>
  );
}
