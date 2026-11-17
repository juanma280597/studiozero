import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "StudioZero — Estudio Multimedia en el Navegador",
    short_name: "StudioZero",
    description:
      "Optimiza y convierte imágenes, quita fondos con IA y comprime video/audio 100% local en tu navegador.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0c0e",
    theme_color: "#ff5a1f",
  };
}
