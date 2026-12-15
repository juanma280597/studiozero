import type { MetadataRoute } from "next";
import { SEO_TOOLS } from "@/lib/seo-tools";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://studiozero.pages.dev"
  ).replace(/\/$/, "");
  const now = new Date();

  return [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/api-plugins`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...[
      { path: "/acerca", priority: 0.4 },
      { path: "/privacidad", priority: 0.4 },
      { path: "/terminos", priority: 0.4 },
      { path: "/contacto", priority: 0.4 },
    ].map((page) => ({
      url: `${baseUrl}${page.path}`,
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: page.priority,
    })),
    ...SEO_TOOLS.map((tool) => ({
      url: `${baseUrl}/tools/${tool.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ];
}
