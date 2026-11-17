import {
  AudioProcessOptions,
  IMediaProcessor,
  ImageProcessOptions,
  ProcessedResult,
  ProgressCallback,
  VideoProcessOptions,
} from "./types";

export interface WebhookBatchJobPayload {
  shopDomain: string;
  platform: "shopify" | "wordpress" | "agency-api";
  webhookCallbackUrl: string;
  hmacSignature: string;
  operations: {
    removeBackground: boolean;
    outputFormat: "webp" | "avif" | "jpg" | "png";
    quality: number;
    resizePreset: string;
    backgroundFill: string;
  };
  assets: Array<{
    assetId: string;
    sourceUrl: string;
  }>;
}

/**
 * Future B2B Processor Adapter (Cloudflare Workers / Render Queue + Webhook).
 * Implements the exact same IMediaProcessor contract as BrowserMediaProcessor,
 * enabling hybrid or server-offloaded batch processing for WordPress & Shopify stores
 * without changing a single UI component.
 */
export class CloudWebhookProcessor implements IMediaProcessor {
  readonly providerName = "CloudWebhook Engine (Cloudflare Workers + R2 + Render Worker)";
  readonly isLocalZeroCost = false;

  constructor(
    private readonly endpointUrl: string = "https://api.studiozero.dev/v1/jobs/batch",
    private readonly apiKey?: string
  ) {}

  async processImage(
    _file: File,
    _options: ImageProcessOptions,
    _cachedCutoutUrl?: string,
    onProgress?: ProgressCallback
  ): Promise<{ result: ProcessedResult; cutoutUrl?: string }> {
    onProgress?.(10, `Conectando con ${this.endpointUrl}...`);
    throw new Error(
      "Modo Cloud API reservado para planes B2B (Shopify / WordPress Webhook). Actualmente ejecutando en arquitectura $0 Local Browser."
    );
  }

  async processVideo(
    _file: File,
    _options: VideoProcessOptions,
    _onProgress?: ProgressCallback
  ): Promise<ProcessedResult> {
    void _file;
    void _options;
    void _onProgress;
    throw new Error("Modo Cloud Video API reservado para cuentas B2B.");
  }

  async processAudio(
    _file: File,
    _options: AudioProcessOptions,
    _onProgress?: ProgressCallback
  ): Promise<ProcessedResult> {
    void _file;
    void _options;
    void _onProgress;
    throw new Error("Modo Cloud Audio API reservado para cuentas B2B.");
  }
}
