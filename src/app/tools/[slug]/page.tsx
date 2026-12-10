import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { SEO_TOOLS, getSeoToolBySlug } from "@/lib/seo-tools";
import { Navbar } from "@/components/Navbar";
import { UnifiedStudio } from "@/components/UnifiedStudio";
import { SeoContentSection } from "@/components/SeoContentSection";
import { ShieldCheck } from "lucide-react";

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return SEO_TOOLS.map((tool) => ({
    slug: tool.slug,
  }));
}

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getSeoToolBySlug(slug);
  if (!tool) {
    return {
      title: "Herramienta no encontrada | StudioZero",
    };
  }
  return {
    title: tool.title,
    description: tool.metaDescription,
    alternates: {
      canonical: `/tools/${slug}`,
    },
    openGraph: {
      title: tool.title,
      description: tool.metaDescription,
      url: `/tools/${slug}`,
      siteName: "StudioZero",
      locale: "es_MX",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: tool.title,
      description: tool.metaDescription,
    },
  };
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getSeoToolBySlug(slug);

  if (!tool) {
    notFound();
  }

  return (
    <>
      <Navbar />
      <main className="page-shell">
        <div className="hero-header">
          <div className="hero-header-top">
            <h1 className="hero-title">{tool.h1}</h1>
            <div className="privacy-banner">
              <ShieldCheck size={16} style={{ color: "var(--accent-emerald)" }} />
              <span>100% Procesado en tu Navegador • Tus archivos nunca salen de tu equipo</span>
            </div>
          </div>
          <p className="hero-subtitle">{tool.subtitle}</p>
        </div>

        <UnifiedStudio key={tool.slug} initialSeoConfig={tool} />

        <SeoContentSection tool={tool} />
      </main>
    </>
  );
}
