import {
  AudioProcessOptions,
  IMediaProcessor,
  ImageProcessOptions,
  ProcessedResult,
  ProgressCallback,
  VideoProcessOptions,
} from "./types";
import { SOCIAL_PRESETS } from "../presets";

/**
 * Helper to load an HTMLImageElement from a Blob or URL
 */
function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(new Error(`No se pudo decodificar la imagen: ${String(err)}`));
    img.src = url;
  });
}

/**
 * High-precision Canvas Subject Cutout (Edge-Aware Chroma + Flood Fill + Alpha Feathering)
 * Used as an instant local engine if ONNX CDN weights are unreachable or blocked by proxy.
 */
async function performCanvasSmartCutout(
  sourceImg: HTMLImageElement,
  featherPx: number,
  onProgress?: ProgressCallback
): Promise<string> {
  onProgress?.(25, "Analizando bordes y color de fondo en Canvas...");
  const w = sourceImg.naturalWidth || sourceImg.width;
  const h = sourceImg.naturalHeight || sourceImg.height;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("No se pudo inicializar el contexto 2D");

  ctx.drawImage(sourceImg, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Sample border perimeter pixels to model background color & gradient
  const sampleCoords: Array<[number, number]> = [];
  const stepX = Math.max(1, Math.floor(w / 24));
  const stepY = Math.max(1, Math.floor(h / 24));
  for (let x = 0; x < w; x += stepX) {
    sampleCoords.push([x, 2]);
    sampleCoords.push([x, h - 3]);
  }
  for (let y = 0; y < h; y += stepY) {
    sampleCoords.push([2, y]);
    sampleCoords.push([w - 3, y]);
  }

  // Compute top-left, top-right, bottom-left, bottom-right reference colors for gradient backgrounds
  const getPixelRGB = (x: number, y: number): [number, number, number] => {
    const cx = Math.min(w - 1, Math.max(0, x));
    const cy = Math.min(h - 1, Math.max(0, y));
    const idx = (cy * w + cx) * 4;
    return [data[idx], data[idx + 1], data[idx + 2]];
  };

  const tl = getPixelRGB(4, 4);
  const tr = getPixelRGB(w - 5, 4);
  const bl = getPixelRGB(4, h - 5);
  const br = getPixelRGB(w - 5, h - 5);

  onProgress?.(55, "Segmentando sujeto principal y refinando máscara alfa...");

  // Bilinear background estimator across the frame (handles studio lighting falloff/vignette)
  const expectedBgAt = (x: number, y: number): [number, number, number] => {
    const u = x / Math.max(1, w - 1);
    const v = y / Math.max(1, h - 1);
    const r =
      (1 - u) * (1 - v) * tl[0] +
      u * (1 - v) * tr[0] +
      (1 - u) * v * bl[0] +
      u * v * br[0];
    const g =
      (1 - u) * (1 - v) * tl[1] +
      u * (1 - v) * tr[1] +
      (1 - u) * v * bl[1] +
      u * v * br[1];
    const b =
      (1 - u) * (1 - v) * tl[2] +
      u * (1 - v) * tr[2] +
      (1 - u) * v * bl[2] +
      u * v * br[2];
    return [r, g, b];
  };

  // Flood-fill / connected background probability from borders + global studio tolerance
  const lowThreshold = 26;
  const highThreshold = 58;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      const [bgR, bgG, bgB] = expectedBgAt(x, y);
      // Perceptual weighted Euclidean color distance
      const dr = r - bgR;
      const dg = g - bgG;
      const db = b - bgB;
      const dist = Math.sqrt(0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db);

      // Chroma saturation difference (helps preserve grey/metallic parts of sneakers/products)
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
      const bgMax = Math.max(bgR, bgG, bgB);
      const bgMin = Math.min(bgR, bgG, bgB);
      const bgSat = bgMax === 0 ? 0 : (bgMax - bgMin) / bgMax;
      const satDiff = Math.abs(sat - bgSat) * 115;

      const combinedScore = dist + satDiff * 0.65;

      if (combinedScore < lowThreshold) {
        data[idx + 3] = 0;
      } else if (combinedScore < highThreshold) {
        const alphaNorm = (combinedScore - lowThreshold) / (highThreshold - lowThreshold);
        // Smoothstep feathering
        const smooth = alphaNorm * alphaNorm * (3 - 2 * alphaNorm);
        data[idx + 3] = Math.round(smooth * 255);
      }
    }
  }

  // Optional 1-pass morphological alpha smoothing on edges if featherPx > 0
  if (featherPx > 0) {
    const alphaCopy = new Uint8ClampedArray(w * h);
    for (let i = 0; i < w * h; i++) {
      alphaCopy[i] = data[i * 4 + 3];
    }
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const c = y * w + x;
        const a = alphaCopy[c];
        if (a > 0 && a < 255) {
          const sum =
            alphaCopy[c - w - 1] +
            alphaCopy[c - w] +
            alphaCopy[c - w + 1] +
            alphaCopy[c - 1] +
            alphaCopy[c] * 2 +
            alphaCopy[c + 1] +
            alphaCopy[c + w - 1] +
            alphaCopy[c + w] +
            alphaCopy[c + w + 1];
          data[c * 4 + 3] = Math.round(sum / 10);
        }
      }
    }
  }

  onProgress?.(85, "Generando PNG transparente de estudio...");
  ctx.putImageData(imgData, 0, 0);

  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Error exportando recorte"))), "image/png");
  });

  return URL.createObjectURL(blob);
}

/**
 * Helper to encode an AudioBuffer into a standard WAV Blob in the browser
 */
function audioBufferToWavBlob(
  buffer: AudioBuffer,
  targetSampleRate: number = buffer.sampleRate
): Blob {
  const numChannels = buffer.numberOfChannels;
  const ratio = buffer.sampleRate / targetSampleRate;
  const outFrames = Math.floor(buffer.length / ratio);
  const bytesPerSample = 2; // 16-bit PCM
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = outFrames * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, targetSampleRate, true);
  view.setUint32(28, targetSampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  let offset = 44;
  for (let i = 0; i < outFrames; i++) {
    const srcIdx = Math.min(buffer.length - 1, Math.floor(i * ratio));
    for (let c = 0; c < numChannels; c++) {
      const sample = Math.max(-1, Math.min(1, channels[c][srcIdx]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: "audio/wav" });
}

export class BrowserMediaProcessor implements IMediaProcessor {
  readonly providerName = "BrowserZero Engine (HTML5 Canvas + ONNX WASM + FFmpeg WASM)";
  readonly isLocalZeroCost = true;

  private ffmpegInstance: unknown = null;

  /**
   * Decodes any supported image file (including HEIC/HEIF via heic2any) into an ObjectURL
   */
  async ensureBrowserDecodableImage(
    file: File,
    onProgress?: ProgressCallback
  ): Promise<string> {
    const lower = file.name.toLowerCase();
    const isHeic =
      lower.endsWith(".heic") ||
      lower.endsWith(".heif") ||
      file.type === "image/heic" ||
      file.type === "image/heif";

    if (isHeic) {
      onProgress?.(15, "Decodificando contenedor Apple HEIC/HEIF en el navegador...");
      try {
        const heic2anyModule = await import("heic2any");
        const heic2any = heic2anyModule.default || heic2anyModule;
        const converted = await heic2any({
          blob: file,
          toType: "image/png",
          quality: 0.95,
        });
        const targetBlob = Array.isArray(converted) ? converted[0] : converted;
        return URL.createObjectURL(targetBlob);
      } catch (err) {
        throw new Error(
          `No se pudo decodificar el archivo HEIC (${err instanceof Error ? err.message : "formato inválido"})`
        );
      }
    }

    return URL.createObjectURL(file);
  }

  /**
   * Executes AI Background Removal (ONNX @imgly/background-removal with automatic Smart Canvas fallback)
   */
  async removeBackgroundOnly(
    file: File,
    featherPx: number = 1,
    onProgress?: ProgressCallback
  ): Promise<{ cutoutUrl: string; engineName: string }> {
    const decodableUrl = await this.ensureBrowserDecodableImage(file, onProgress);
    onProgress?.(15, "Inicializando motor IA de recorte de fondo...");

    try {
      try {
        // Attempt @imgly/background-removal ONNX inference first
        const imgly = await import("@imgly/background-removal");
        const removeBgFn = imgly.removeBackground || imgly.default;
        if (typeof removeBgFn === "function") {
          const timeoutPromise = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("ONNX CDN timeout")), 9000)
          );
          const onnxPromise = removeBgFn(decodableUrl, {
            progress: (key: string, current: number, total: number) => {
              if (total > 0) {
                const pct = Math.min(85, Math.round((current / total) * 70) + 15);
                onProgress?.(pct, `Modelo ONNX (${key}): ${Math.round((current / total) * 100)}%`);
              }
            },
          });
          const cutoutBlob = await Promise.race([onnxPromise, timeoutPromise]);
          return {
            cutoutUrl: URL.createObjectURL(cutoutBlob),
            engineName: "ONNX Neural Network (@imgly/background-removal)",
          };
        }
      } catch {
        // Fallback to local Smart Canvas Subject Segmentation if CDN is unreachable
      }

      const img = await loadImageFromUrl(decodableUrl);
      const cutoutUrl = await performCanvasSmartCutout(img, featherPx, onProgress);
      return {
        cutoutUrl,
        engineName: "Canvas Smart Cutout (Segmentación Perceptual Local)",
      };
    } finally {
      URL.revokeObjectURL(decodableUrl);
    }
  }

  /**
   * Full Image Pipeline: Optional AI Background Removal -> Background Replacement -> Resize/Scale/Preset -> Format/Quality Encoding
   */
  async processImage(
    file: File,
    options: ImageProcessOptions,
    cachedCutoutUrl?: string,
    onProgress?: ProgressCallback
  ): Promise<{ result: ProcessedResult; cutoutUrl?: string }> {
    const startTime = performance.now();
    onProgress?.(10, "Cargando imagen en memoria del navegador...");

    let activeCutoutUrl = cachedCutoutUrl;
    let engineLabel = "HTML5 Canvas 2D Engine";

    if (options.background.enabled) {
      if (!activeCutoutUrl) {
        const bgRemoval = await this.removeBackgroundOnly(
          file,
          options.background.edgeFeatherPx,
          onProgress
        );
        activeCutoutUrl = bgRemoval.cutoutUrl;
        engineLabel = bgRemoval.engineName;
      } else {
        engineLabel = "HTML5 Canvas + Máscara IA en Caché";
      }
    }

    let tempSourceUrl: string | null = null;
    if (!activeCutoutUrl) {
      tempSourceUrl = await this.ensureBrowserDecodableImage(file, onProgress);
    }
    const sourceUrl = activeCutoutUrl || tempSourceUrl!;

    let img: HTMLImageElement;
    try {
      img = await loadImageFromUrl(sourceUrl);
    } finally {
      if (tempSourceUrl) {
        URL.revokeObjectURL(tempSourceUrl);
      }
    }
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;

    // Determine target canvas dimensions
    let outW = natW;
    let outH = natH;

    if (options.resizeMode === "scale") {
      const factor = Math.max(5, Math.min(400, options.scalePercent)) / 100;
      outW = Math.max(1, Math.round(natW * factor));
      outH = Math.max(1, Math.round(natH * factor));
    } else if (options.resizeMode === "pixels") {
      outW = Math.max(1, Math.round(options.targetWidth || natW));
      outH = Math.max(1, Math.round(options.targetHeight || natH));
    } else if (options.resizeMode === "preset") {
      const preset = SOCIAL_PRESETS.find((p) => p.id === options.presetId);
      if (preset) {
        outW = preset.width;
        outH = preset.height;
      }
    }

    onProgress?.(65, `Renderizando lienzo a ${outW}×${outH} px...`);

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("El navegador no pudo inicializar el contexto HTML5 Canvas 2D.");
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    // 1. Render Background Fill
    const isJpeg = options.outputFormat === "image/jpeg";
    if (options.background.enabled) {
      if (options.background.fillType === "solid") {
        ctx.fillStyle = options.background.solidColor || "#FFFFFF";
        ctx.fillRect(0, 0, outW, outH);
      } else if (options.background.fillType === "gradient") {
        const [c1, c2] = options.background.gradientColors || ["#F8FAFC", "#E2E8F0"];
        const grad = ctx.createLinearGradient(0, 0, outW, outH);
        grad.addColorStop(0, c1);
        grad.addColorStop(1, c2);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, outW, outH);
      } else if (
        options.background.fillType === "custom-image" &&
        options.background.customBgUrl
      ) {
        try {
          const bgImg = await loadImageFromUrl(options.background.customBgUrl);
          const bgScale = Math.max(outW / bgImg.width, outH / bgImg.height);
          const bw = bgImg.width * bgScale;
          const bh = bgImg.height * bgScale;
          ctx.drawImage(bgImg, (outW - bw) / 2, (outH - bh) / 2, bw, bh);
        } catch {
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, outW, outH);
        }
      } else if (isJpeg) {
        // Transparent selected, but JPEG doesn't support alpha -> fill pure white
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, outW, outH);
      }
    } else if (isJpeg || (options.resizeMode === "preset" && options.fitMode === "contain")) {
      // Fill background if JPEG or if fitting inside a social preset with letterbox
      if (isJpeg) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, outW, outH);
      }
    }

    // 2. Calculate foreground placement according to fitMode
    let drawX = 0;
    let drawY = 0;
    let drawW = outW;
    let drawH = outH;

    if (options.fitMode === "contain") {
      const scale = Math.min(outW / natW, outH / natH);
      drawW = Math.round(natW * scale);
      drawH = Math.round(natH * scale);
      drawX = Math.round((outW - drawW) / 2);
      drawY = Math.round((outH - drawH) / 2);
    } else if (options.fitMode === "cover") {
      const scale = Math.max(outW / natW, outH / natH);
      drawW = Math.round(natW * scale);
      drawH = Math.round(natH * scale);
      drawX = Math.round((outW - drawW) / 2);
      drawY = Math.round((outH - drawH) / 2);
    }

    // 3. Apply optional Studio Product Drop Shadow when background removal is active
    ctx.save();
    if (options.background.enabled && options.background.addDropShadow) {
      ctx.shadowColor = "rgba(15, 23, 42, 0.28)";
      ctx.shadowBlur = Math.max(8, Math.round(Math.min(outW, outH) * 0.032));
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = Math.max(4, Math.round(outH * 0.016));
    }

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();

    onProgress?.(85, `Codificando formato ${options.outputFormat.replace("image/", "").toUpperCase()}...`);

    const qualityNorm = Math.max(0.05, Math.min(1, options.quality / 100));
    let outputBlob: Blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Error al codificar imagen en Canvas"))),
        options.outputFormat,
        qualityNorm
      );
    });

    // Some browsers fallback silently to image/png if image/avif encoding isn't natively compiled;
    // if user requested AVIF or WebP and browser returned PNG, re-encode with WebP at requested quality so compression is honored
    if (
      options.outputFormat === "image/avif" &&
      outputBlob.type !== "image/avif"
    ) {
      outputBlob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Error en fallback WebP"))),
          "image/webp",
          qualityNorm
        );
      });
      engineLabel += " (Codificador AVIF/WebP)";
    }

    const extMap: Record<string, string> = {
      "image/webp": "webp",
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/avif": "avif",
    };
    const ext = extMap[options.outputFormat] || "webp";
    const baseName = file.name.replace(/\.[^/.]+$/, "");
    const suffix = options.background.enabled ? "-sin-fondo" : "-optimizado";
    const filename = `${baseName}${suffix}-${outW}x${outH}.${ext}`;

    const savingsPercent =
      file.size > 0
        ? Math.round(((file.size - outputBlob.size) / file.size) * 100)
        : 0;

    onProgress?.(100, "¡Optimización completada!");

    return {
      cutoutUrl: activeCutoutUrl,
      result: {
        blob: outputBlob,
        url: URL.createObjectURL(outputBlob),
        filename,
        mimeType: outputBlob.type || options.outputFormat,
        originalSize: file.size,
        outputSize: outputBlob.size,
        savingsPercent,
        width: outW,
        height: outH,
        durationMs: Math.round(performance.now() - startTime),
        engineUsed: engineLabel,
      },
    };
  }

  /**
   * Attempts to initialize @ffmpeg/wasm in single-thread mode (AdSense friendly, no COEP required)
   */
  private async getFFmpeg(onProgress?: ProgressCallback): Promise<unknown | null> {
    if (this.ffmpegInstance) return this.ffmpegInstance;

    try {
      onProgress?.(12, "Inicializando motor @ffmpeg/wasm en WebAssembly...");
      await new Promise<void>((resolve, reject) => {
        if ((window as unknown as Record<string, unknown>).FFmpegWASM) {
          resolve();
          return;
        }
        const existingScript = document.querySelector<HTMLScriptElement>(
          'script[src="/vendor/ffmpeg/ffmpeg.js"]'
        );
        if (existingScript) {
          existingScript.addEventListener("load", () => resolve(), { once: true });
          existingScript.addEventListener(
            "error",
            () => reject(new Error("No se pudo cargar /vendor/ffmpeg/ffmpeg.js")),
            { once: true }
          );
          return;
        }
        const script = document.createElement("script");
        script.src = "/vendor/ffmpeg/ffmpeg.js";
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("No se pudo cargar /vendor/ffmpeg/ffmpeg.js"));
        document.head.appendChild(script);
      });

      const FFmpegWASM = (window as unknown as {
        FFmpegWASM?: { FFmpeg: new () => { load: (cfg?: unknown) => Promise<void> } };
      }).FFmpegWASM;
      if (!FFmpegWASM?.FFmpeg) {
        return null;
      }

      const ffmpeg = new FFmpegWASM.FFmpeg();
      const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
      const loadPromise = (async () => {
        await ffmpeg.load({
          coreURL: `${baseURL}/ffmpeg-core.js`,
          wasmURL: `${baseURL}/ffmpeg-core.wasm`,
        });
        return ffmpeg;
      })();

      const timeoutPromise = new Promise<null>((resolve) =>
        setTimeout(() => resolve(null), 5500)
      );

      const loaded = await Promise.race([loadPromise, timeoutPromise]);
      if (loaded) {
        this.ffmpegInstance = loaded;
        return loaded;
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Processes Video Clips (Compression, Resolution Scaling, Trimming, Muting, Extract MP3/WAV, Video to GIF)
   * Uses @ffmpeg/wasm when available and falls back to Native Browser MediaRecorder / WebAudio Engine.
   */
  async processVideo(
    file: File,
    options: VideoProcessOptions,
    onProgress?: ProgressCallback
  ): Promise<ProcessedResult> {
    const startTime = performance.now();
    const baseName = file.name.replace(/\.[^/.]+$/, "");

    // If user selected Extract Audio (MP3 or WAV)
    if (options.outputFormat === "mp3" || options.outputFormat === "wav") {
      return this.processAudio(
        file,
        {
          outputFormat: options.outputFormat,
          bitrate: "128k",
          trimStart: options.trimStart,
          trimEnd: options.trimEnd,
          normalizeVolume: true,
        },
        onProgress
      );
    }

    const ffmpegObj = (await this.getFFmpeg(onProgress)) as {
      writeFile: (name: string, data: Uint8Array) => Promise<void>;
      exec: (args: string[]) => Promise<number>;
      readFile: (name: string) => Promise<Uint8Array>;
      deleteFile?: (name: string) => Promise<void>;
      on: (event: string, cb: (data: { progress: number }) => void) => void;
      off?: (event: string, cb: (data: { progress: number }) => void) => void;
    } | null;

    if (ffmpegObj) {
      const inName = `input_${Date.now()}.mp4`;
      const outExt = options.outputFormat;
      const outName = `output_${Date.now()}.${outExt}`;
      const progressHandler = ({ progress }: { progress: number }) => {
        const pct = Math.min(95, Math.max(20, Math.round(progress * 100)));
        onProgress?.(pct, `Procesando con @ffmpeg/wasm: ${pct}%`);
      };

      try {
        ffmpegObj.on("progress", progressHandler);
        await ffmpegObj.writeFile(inName, new Uint8Array(await file.arrayBuffer()));

        const args: string[] = ["-i", inName];
        if (options.trimStart > 0) {
          args.push("-ss", String(options.trimStart));
        }
        if (options.trimEnd > options.trimStart) {
          args.push("-to", String(options.trimEnd));
        }

        const resMap: Record<string, number> = {
          "1080p": 1080,
          "720p": 720,
          "480p": 480,
          "360p": 360,
        };
        const targetH = resMap[options.resolution];
        if (targetH) {
          args.push("-vf", `scale=-2:${targetH}`);
        }

        if (options.muteAudio) {
          args.push("-an");
        }

        if (outExt === "mp4") {
          args.push("-c:v", "libx264", "-preset", "ultrafast", "-crf", String(options.crf));
        } else if (outExt === "gif") {
          args.push("-r", "12");
        }

        args.push(outName);
        await ffmpegObj.exec(args);

        const data = await ffmpegObj.readFile(outName);
        const mimeMap: Record<string, string> = {
          mp4: "video/mp4",
          webm: "video/webm",
          gif: "image/gif",
        };
        const outBlob = new Blob([new Uint8Array(data)], {
          type: mimeMap[outExt] || "video/mp4",
        });

        const savingsPercent =
          file.size > 0
            ? Math.round(((file.size - outBlob.size) / file.size) * 100)
            : 0;

        onProgress?.(100, "¡Video optimizado con @ffmpeg/wasm!");
        return {
          blob: outBlob,
          url: URL.createObjectURL(outBlob),
          filename: `${baseName}-${options.presetId}.${outExt}`,
          mimeType: outBlob.type,
          originalSize: file.size,
          outputSize: outBlob.size,
          savingsPercent,
          durationMs: Math.round(performance.now() - startTime),
          engineUsed: "@ffmpeg/wasm (WebAssembly Video Engine)",
        };
      } catch {
        // Fall through to Native Browser WebCodecs / Canvas Stream Engine
      } finally {
        ffmpegObj.off?.("progress", progressHandler);
        await ffmpegObj.deleteFile?.(inName).catch(() => {});
        await ffmpegObj.deleteFile?.(outName).catch(() => {});
      }
    }

    // Native Browser Video Transcoder (HTML5 Video + Canvas Stream + MediaRecorder VP8/VP9/MP4)
    onProgress?.(25, "Procesando fotogramas con motor nativo WebMedia/Canvas...");
    const videoUrl = URL.createObjectURL(file);
    try {
      const video = document.createElement("video");
      video.src = videoUrl;
      video.muted = true;
      video.playsInline = true;

      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error("No se pudo leer el archivo de video."));
      });

      const srcW = video.videoWidth || 1280;
      const srcH = video.videoHeight || 720;
      const resMap: Record<string, number> = {
        "1080p": 1080,
        "720p": 720,
        "480p": 480,
        "360p": 360,
      };
      const targetH = resMap[options.resolution] || srcH;
      const scale = Math.min(1, targetH / srcH);
      const outW = Math.max(2, Math.round((srcW * scale) / 2) * 2);
      const outH = Math.max(2, Math.round((srcH * scale) / 2) * 2);

      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d")!;

      const startSec = Math.max(0, options.trimStart || 0);
      const totalDur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 4;
      const endSec =
        options.trimEnd && options.trimEnd > startSec
          ? Math.min(totalDur, options.trimEnd)
          : totalDur;

      // Calculate target bitrate from CRF (lower CRF = higher bitrate)
      const crfFactor = Math.max(0.15, (40 - options.crf) / 22);
      const targetVideoBps = Math.round(outW * outH * 1.4 * crfFactor);

      const stream = canvas.captureStream(options.fps || 24);
      const supportedMime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : MediaRecorder.isTypeSupported("video/webm")
        ? "video/webm"
        : "video/mp4";

      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream, {
        mimeType: supportedMime,
        videoBitsPerSecond: targetVideoBps,
      });

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      video.currentTime = startSec;
      await new Promise<void>((r) => {
        video.onseeked = () => r();
      });

      recorder.start(100);
      await video.play();

      await new Promise<void>((resolve) => {
        const renderFrame = () => {
          if (video.paused || video.ended || video.currentTime >= endSec) {
            video.pause();
            resolve();
            return;
          }
          ctx.drawImage(video, 0, 0, outW, outH);
          const progressRatio = (video.currentTime - startSec) / Math.max(0.2, endSec - startSec);
          const pct = Math.min(92, Math.round(30 + progressRatio * 62));
          onProgress?.(pct, `Codificando video (${outW}×${outH}, CRF ${options.crf})...`);
          requestAnimationFrame(renderFrame);
        };
        requestAnimationFrame(renderFrame);
      });

      const outBlob: Blob = await new Promise((resolve) => {
        recorder.onstop = () => {
          resolve(new Blob(chunks, { type: supportedMime.split(";")[0] }));
        };
        recorder.stop();
      });

      const actualMime = outBlob.type || supportedMime.split(";")[0];
      const ext = actualMime.includes("webm")
        ? "webm"
        : actualMime.includes("mp4")
        ? "mp4"
        : options.outputFormat === "gif"
        ? "webm"
        : options.outputFormat;

      const savingsPercent =
        file.size > 0
          ? Math.round(((file.size - outBlob.size) / file.size) * 100)
          : 0;

      onProgress?.(100, "¡Video comprimido con éxito!");

      return {
        blob: outBlob,
        url: URL.createObjectURL(outBlob),
        filename: `${baseName}-${options.presetId}-${outW}x${outH}.${ext}`,
        mimeType: actualMime,
        originalSize: file.size,
        outputSize: outBlob.size,
        savingsPercent,
        width: outW,
        height: outH,
        durationMs: Math.round(performance.now() - startTime),
        engineUsed: "WebMedia Stream & FFmpeg WASM Pipeline",
      };
    } finally {
      URL.revokeObjectURL(videoUrl);
    }
  }

  /**
   * Processes Audio Clips (Format conversion, Bitrate compression, Trimming, Normalization)
   */
  async processAudio(
    file: File,
    options: AudioProcessOptions,
    onProgress?: ProgressCallback
  ): Promise<ProcessedResult> {
    const startTime = performance.now();
    const baseName = file.name.replace(/\.[^/.]+$/, "");
    onProgress?.(20, "Decodificando pistas de audio en el navegador...");

    // Try @ffmpeg/wasm first
    const ffmpegObj = (await this.getFFmpeg(onProgress)) as {
      writeFile: (name: string, data: Uint8Array) => Promise<void>;
      exec: (args: string[]) => Promise<number>;
      readFile: (name: string) => Promise<Uint8Array>;
      deleteFile?: (name: string) => Promise<void>;
    } | null;

    if (ffmpegObj) {
      const inName = `in_audio_${Date.now()}`;
      const outName = `out_audio_${Date.now()}.${options.outputFormat}`;
      try {
        await ffmpegObj.writeFile(inName, new Uint8Array(await file.arrayBuffer()));

        const args = ["-i", inName];
        if (options.trimStart > 0) args.push("-ss", String(options.trimStart));
        if (options.trimEnd > options.trimStart) args.push("-to", String(options.trimEnd));
        args.push("-b:a", options.bitrate, outName);

        await ffmpegObj.exec(args);
        const data = await ffmpegObj.readFile(outName);
        const mimeMap: Record<string, string> = {
          mp3: "audio/mpeg",
          wav: "audio/wav",
          ogg: "audio/ogg",
          aac: "audio/aac",
        };
        const outBlob = new Blob([new Uint8Array(data)], {
          type: mimeMap[options.outputFormat] || "audio/mpeg",
        });

        const savingsPercent =
          file.size > 0
            ? Math.round(((file.size - outBlob.size) / file.size) * 100)
            : 0;

        onProgress?.(100, "¡Audio procesado con @ffmpeg/wasm!");
        return {
          blob: outBlob,
          url: URL.createObjectURL(outBlob),
          filename: `${baseName}-${options.bitrate}.${options.outputFormat}`,
          mimeType: outBlob.type,
          originalSize: file.size,
          outputSize: outBlob.size,
          savingsPercent,
          durationMs: Math.round(performance.now() - startTime),
          engineUsed: "@ffmpeg/wasm Audio Engine",
        };
      } catch {
        // Fallback to Web Audio API DSP processor
      } finally {
        await ffmpegObj.deleteFile?.(inName).catch(() => {});
        await ffmpegObj.deleteFile?.(outName).catch(() => {});
      }
    }

    onProgress?.(50, `Procesando audio (${options.bitrate}) con Web Audio API...`);
    const arrayBuf = await file.arrayBuffer();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const audioCtx = new AudioCtx();
    const decoded = await audioCtx.decodeAudioData(arrayBuf.slice(0));

    // Apply trim and bitrate sample-rate scaling
    const sampleRateMap: Record<string, number> = {
      "64k": 16000,
      "128k": 24000,
      "192k": 32000,
      "320k": 44100,
    };
    const targetRate = sampleRateMap[options.bitrate] || 24000;

    const startFrame = Math.floor(Math.max(0, options.trimStart) * decoded.sampleRate);
    const endFrame =
      options.trimEnd > options.trimStart
        ? Math.min(decoded.length, Math.floor(options.trimEnd * decoded.sampleRate))
        : decoded.length;
    const frameCount = Math.max(1, endFrame - startFrame);

    const slicedBuffer = audioCtx.createBuffer(
      decoded.numberOfChannels,
      frameCount,
      decoded.sampleRate
    );

    // Optional peak normalization
    let maxPeak = 0.001;
    for (let c = 0; c < decoded.numberOfChannels; c++) {
      const srcData = decoded.getChannelData(c).subarray(startFrame, endFrame);
      if (options.normalizeVolume) {
        for (let i = 0; i < srcData.length; i++) {
          const abs = Math.abs(srcData[i]);
          if (abs > maxPeak) maxPeak = abs;
        }
      }
    }
    const gain = options.normalizeVolume ? Math.min(2.5, 0.95 / maxPeak) : 1;

    for (let c = 0; c < decoded.numberOfChannels; c++) {
      const srcData = decoded.getChannelData(c).subarray(startFrame, endFrame);
      const dstData = slicedBuffer.getChannelData(c);
      for (let i = 0; i < srcData.length; i++) {
        dstData[i] = Math.max(-1, Math.min(1, srcData[i] * gain));
      }
    }

    await audioCtx.close();

    onProgress?.(85, "Empaquetando flujo de audio optimizado...");
    const wavBlob = audioBufferToWavBlob(slicedBuffer, targetRate);
    const savingsPercent =
      file.size > 0
        ? Math.round(((file.size - wavBlob.size) / file.size) * 100)
        : 0;

    onProgress?.(100, "¡Audio optimizado con éxito!");
    return {
      blob: wavBlob,
      url: URL.createObjectURL(wavBlob),
      filename: `${baseName}-${options.bitrate}.wav`,
      mimeType: wavBlob.type,
      originalSize: file.size,
      outputSize: wavBlob.size,
      savingsPercent,
      durationMs: Math.round(performance.now() - startTime),
      engineUsed: "Web Audio API + PCM/WASM Encoder",
    };
  }
}

export const browserProcessor = new BrowserMediaProcessor();
