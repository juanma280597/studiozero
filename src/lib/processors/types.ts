export type StudioMode = "image" | "remove-bg" | "video" | "audio";

export type ImageOutputFormat = "image/webp" | "image/jpeg" | "image/png" | "image/avif";

export type ResizeMode = "original" | "scale" | "pixels" | "preset";

export type FitMode = "contain" | "cover" | "stretch";

export interface SocialPreset {
  id: string;
  label: string;
  platform: string;
  width: number;
  height: number;
  aspectLabel: string;
}

export type BackgroundFillType = "transparent" | "solid" | "gradient" | "custom-image";

export interface BackgroundOptions {
  enabled: boolean;
  fillType: BackgroundFillType;
  solidColor: string;
  gradientCss: string;
  gradientColors: [string, string];
  customBgUrl?: string;
  addDropShadow: boolean;
  edgeFeatherPx: number;
}

export interface ImageProcessOptions {
  outputFormat: ImageOutputFormat;
  quality: number; // 1 to 100
  resizeMode: ResizeMode;
  scalePercent: number; // e.g., 25, 50, 75, 100, 150, 200
  targetWidth: number;
  targetHeight: number;
  lockAspectRatio: boolean;
  fitMode: FitMode;
  presetId: string;
  background: BackgroundOptions;
}

export type VideoPresetId =
  | "web-balanced"
  | "whatsapp"
  | "discord"
  | "tiktok-reels"
  | "extract-mp3"
  | "video-to-gif";

export type VideoOutputFormat = "mp4" | "webm" | "gif" | "mp3" | "wav";

export type VideoResolution = "original" | "1080p" | "720p" | "480p" | "360p";

export interface VideoProcessOptions {
  presetId: VideoPresetId;
  outputFormat: VideoOutputFormat;
  resolution: VideoResolution;
  crf: number; // 18 (high) to 36 (max compression)
  trimStart: number; // seconds
  trimEnd: number; // seconds (0 = full duration)
  muteAudio: boolean;
  fps: number;
}

export type AudioOutputFormat = "mp3" | "wav" | "ogg" | "aac";

export type AudioBitrate = "64k" | "128k" | "192k" | "320k";

export interface AudioProcessOptions {
  outputFormat: AudioOutputFormat;
  bitrate: AudioBitrate;
  trimStart: number;
  trimEnd: number;
  normalizeVolume: boolean;
}

export interface ProcessedResult {
  blob: Blob;
  url: string;
  filename: string;
  mimeType: string;
  originalSize: number;
  outputSize: number;
  savingsPercent: number;
  width?: number;
  height?: number;
  durationMs: number;
  engineUsed: string;
}

export interface QueueFileItem {
  id: string;
  file: File;
  name: string;
  originalSize: number;
  originalUrl: string;
  mediaType: "image" | "video" | "audio";
  naturalWidth?: number;
  naturalHeight?: number;
  durationSec?: number;
  status: "idle" | "processing" | "done" | "error";
  progress: number;
  statusMessage?: string;
  cutoutBlobUrl?: string; // Cached transparent PNG after AI background removal
  result?: ProcessedResult;
  error?: string;
}

export type ProgressCallback = (progress: number, message: string) => void;

/**
 * Abstraction interface that powers the $0 Browser Studio today
 * and allows seamless drop-in scaling to Cloudflare Workers / Render
 * webhook batch processing for WordPress & Shopify plugins tomorrow.
 */
export interface IMediaProcessor {
  readonly providerName: string;
  readonly isLocalZeroCost: boolean;

  processImage(
    file: File,
    options: ImageProcessOptions,
    cachedCutoutUrl?: string,
    onProgress?: ProgressCallback
  ): Promise<{ result: ProcessedResult; cutoutUrl?: string }>;

  processVideo(
    file: File,
    options: VideoProcessOptions,
    onProgress?: ProgressCallback
  ): Promise<ProcessedResult>;

  processAudio(
    file: File,
    options: AudioProcessOptions,
    onProgress?: ProgressCallback
  ): Promise<ProcessedResult>;
}
