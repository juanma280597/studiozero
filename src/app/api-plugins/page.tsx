import React from "react";
import type { Metadata } from "next";
import { ApiPluginsClient } from "@/components/ApiPluginsClient";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "API y plugins en desarrollo | StudioZero",
  description:
    "La app de Shopify, el plugin de WordPress y la API de StudioZero están en desarrollo y todavía no están disponibles. El estudio funciona en tu navegador.",
  path: "/api-plugins",
});

export default function ApiPluginsPage() {
  return <ApiPluginsClient />;
}
