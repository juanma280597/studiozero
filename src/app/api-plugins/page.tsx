import React from "react";
import type { Metadata } from "next";
import { ApiPluginsClient } from "@/components/ApiPluginsClient";

export const metadata: Metadata = {
  title: "API & Plugins B2B para Shopify y WordPress | StudioZero",
  description:
    "Automatiza la optimización de catálogos e-commerce con Webhooks HMAC, Cloudflare Workers y plugins para Shopify y WooCommerce.",
  alternates: {
    canonical: "/api-plugins",
  },
  openGraph: {
    title: "API & Plugins B2B para Shopify y WordPress | StudioZero",
    description:
      "Automatiza la optimización de catálogos e-commerce con Webhooks HMAC, Cloudflare Workers y plugins para Shopify y WooCommerce.",
    url: "/api-plugins",
    siteName: "StudioZero",
    locale: "es_ES",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "API & Plugins B2B | StudioZero",
    description:
      "Plugins para Shopify y WordPress + Webhook Batch API sobre Cloudflare Workers.",
  },
};

export default function ApiPluginsPage() {
  return <ApiPluginsClient />;
}
