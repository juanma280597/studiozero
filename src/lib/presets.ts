import {
  ImageProcessOptions,
  SocialPreset,
  VideoProcessOptions,
  AudioProcessOptions,
} from "./processors/types";

export const SOCIAL_PRESETS: SocialPreset[] = [
  {
    id: "shopify-product",
    label: "Producto E-commerce",
    platform: "Shopify / Amazon",
    width: 2048,
    height: 2048,
    aspectLabel: "1:1 HD",
  },
  {
    id: "mercadolibre",
    label: "Catálogo Estándar",
    platform: "MercadoLibre / Web",
    width: 1200,
    height: 1200,
    aspectLabel: "1:1",
  },
  {
    id: "ig-post",
    label: "Post Cuadrado",
    platform: "Instagram / Facebook",
    width: 1080,
    height: 1080,
    aspectLabel: "1:1",
  },
  {
    id: "ig-portrait",
    label: "Post Vertical",
    platform: "Instagram Feed",
    width: 1080,
    height: 1350,
    aspectLabel: "4:5",
  },
  {
    id: "story-reel",
    label: "Story / Reel / TikTok",
    platform: "IG / TikTok / Shorts",
    width: 1080,
    height: 1920,
    aspectLabel: "9:16",
  },
  {
    id: "yt-thumb",
    label: "Miniatura Full HD",
    platform: "YouTube / Video",
    width: 1280,
    height: 720,
    aspectLabel: "16:9",
  },
  {
    id: "og-social",
    label: "OpenGraph / Blog",
    platform: "X / LinkedIn / Web",
    width: 1200,
    height: 630,
    aspectLabel: "1.91:1",
  },
];

export interface StudioGradientPreset {
  id: string;
  label: string;
  colors: [string, string];
  css: string;
}

export const STUDIO_GRADIENTS: StudioGradientPreset[] = [
  {
    id: "warm-studio",
    label: "Estudio Cálido",
    colors: ["#F8FAFC", "#E2E8F0"],
    css: "linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 100%)",
  },
  {
    id: "obsidian-pro",
    label: "Obsidiana Pro",
    colors: ["#18181B", "#09090B"],
    css: "linear-gradient(135deg, #18181B 0%, #09090B 100%)",
  },
  {
    id: "sunset-amber",
    label: "Ámbar Editorial",
    colors: ["#FFF7ED", "#FFEDD5"],
    css: "linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)",
  },
  {
    id: "emerald-mint",
    label: "Menta Orgánico",
    colors: ["#ECFDF5", "#D1FAE5"],
    css: "linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)",
  },
  {
    id: "titanium-dark",
    label: "Titanio Oscuro",
    colors: ["#334155", "#0F172A"],
    css: "linear-gradient(135deg, #334155 0%, #0F172A 100%)",
  },
];

export const SOLID_COLOR_PRESETS = [
  { label: "Blanco E-commerce (#FFF)", value: "#FFFFFF" },
  { label: "Gris Galería (#F4F4F5)", value: "#F4F4F5" },
  { label: "Negro Puro (#09090B)", value: "#09090B" },
  { label: "Crema Editorial (#FAF8F5)", value: "#FAF8F5" },
  { label: "Naranja Estudio (#FF5A1F)", value: "#FF5A1F" },
  { label: "Verde Chroma (#00FF66)", value: "#00FF66" },
];

export const DEFAULT_IMAGE_OPTIONS: ImageProcessOptions = {
  outputFormat: "image/webp",
  quality: 82,
  resizeMode: "original",
  scalePercent: 100,
  targetWidth: 1200,
  targetHeight: 900,
  lockAspectRatio: true,
  fitMode: "contain",
  presetId: "shopify-product",
  background: {
    enabled: false,
    fillType: "transparent",
    solidColor: "#FFFFFF",
    gradientCss: STUDIO_GRADIENTS[0].css,
    gradientColors: STUDIO_GRADIENTS[0].colors,
    addDropShadow: true,
    edgeFeatherPx: 1,
  },
};

export const DEFAULT_VIDEO_OPTIONS: VideoProcessOptions = {
  presetId: "web-balanced",
  outputFormat: "mp4",
  resolution: "720p",
  crf: 26,
  trimStart: 0,
  trimEnd: 0,
  muteAudio: false,
  fps: 30,
};

export const DEFAULT_AUDIO_OPTIONS: AudioProcessOptions = {
  outputFormat: "mp3",
  bitrate: "128k",
  trimStart: 0,
  trimEnd: 0,
  normalizeVolume: true,
};
