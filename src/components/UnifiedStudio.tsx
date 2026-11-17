"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Upload,
  Sparkles,
  Image as ImageIcon,
  Scissors,
  Film,
  Music,
  Download,
  Archive,
  Trash2,
  Lock,
  Unlock,
  CheckCircle2,
  Loader2,
  Sliders,
  Layers,
  Maximize2,
  Play,
  Volume2,
  VolumeX,
  RefreshCw,
} from "lucide-react";
import JSZip from "jszip";
import {
  AudioBitrate,
  AudioOutputFormat,
  AudioProcessOptions,
  BackgroundFillType,
  FitMode,
  ImageOutputFormat,
  ImageProcessOptions,
  QueueFileItem,
  ResizeMode,
  StudioMode,
  VideoOutputFormat,
  VideoPresetId,
  VideoProcessOptions,
  VideoResolution,
} from "@/lib/processors/types";
import {
  DEFAULT_AUDIO_OPTIONS,
  DEFAULT_IMAGE_OPTIONS,
  DEFAULT_VIDEO_OPTIONS,
  SOCIAL_PRESETS,
  SOLID_COLOR_PRESETS,
  STUDIO_GRADIENTS,
} from "@/lib/presets";
import { browserProcessor } from "@/lib/processors/browser-processor";
import {
  generateDemoAudioClip,
  generateDemoVideoClip,
  loadDemoProductImage,
} from "@/lib/demo-generator";
import { SeoToolConfig } from "@/lib/seo-tools";
import { BeforeAfterCurtain } from "./BeforeAfterCurtain";
import { AdSlot } from "./AdSlot";

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(i > 1 ? 2 : 1))} ${sizes[i]}`;
}

interface UnifiedStudioProps {
  initialSeoConfig?: SeoToolConfig;
}

export function UnifiedStudio({ initialSeoConfig }: UnifiedStudioProps) {
  const [mode, setMode] = useState<StudioMode>(initialSeoConfig?.initialMode || "image");

  // Image & AI Background Removal options (shared so users can chain Cutout -> Resize -> WebP/JPG)
  const [imgOptions, setImgOptions] = useState<ImageProcessOptions>(() => ({
    ...DEFAULT_IMAGE_OPTIONS,
    outputFormat: initialSeoConfig?.initialImageFormat || DEFAULT_IMAGE_OPTIONS.outputFormat,
    resizeMode: initialSeoConfig?.initialResizeMode || DEFAULT_IMAGE_OPTIONS.resizeMode,
    presetId: initialSeoConfig?.initialPresetId || DEFAULT_IMAGE_OPTIONS.presetId,
    background: {
      ...DEFAULT_IMAGE_OPTIONS.background,
      enabled:
        initialSeoConfig?.initialMode === "remove-bg" ||
        Boolean(initialSeoConfig?.initialBgEnabled),
      fillType: initialSeoConfig?.initialBgFill || DEFAULT_IMAGE_OPTIONS.background.fillType,
      solidColor: initialSeoConfig?.initialBgColor || DEFAULT_IMAGE_OPTIONS.background.solidColor,
    },
  }));

  const [videoOptions, setVideoOptions] = useState<VideoProcessOptions>(() => ({
    ...DEFAULT_VIDEO_OPTIONS,
    presetId: initialSeoConfig?.initialVideoPreset || DEFAULT_VIDEO_OPTIONS.presetId,
    outputFormat: initialSeoConfig?.initialVideoFormat || DEFAULT_VIDEO_OPTIONS.outputFormat,
  }));

  const [audioOptions, setAudioOptions] = useState<AudioProcessOptions>(() => ({
    ...DEFAULT_AUDIO_OPTIONS,
    outputFormat: initialSeoConfig?.initialAudioFormat || DEFAULT_AUDIO_OPTIONS.outputFormat,
  }));

  const [queue, setQueue] = useState<QueueFileItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgFileInputRef = useRef<HTMLInputElement>(null);
  const queueRef = useRef<QueueFileItem[]>([]);
  const customBgUrlRef = useRef<string | undefined>(imgOptions.background.customBgUrl);
  const requestTokensRef = useRef<Record<string, number>>({});
  const skipNextAutoProcessRef = useRef(false);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  useEffect(() => {
    customBgUrlRef.current = imgOptions.background.customBgUrl;
  }, [imgOptions.background.customBgUrl]);

  const revokeItemUrls = useCallback((item: QueueFileItem) => {
    if (item.originalUrl) URL.revokeObjectURL(item.originalUrl);
    if (item.cutoutBlobUrl) URL.revokeObjectURL(item.cutoutBlobUrl);
    if (item.result?.url) URL.revokeObjectURL(item.result.url);
  }, []);

  useEffect(() => {
    return () => {
      queueRef.current.forEach(revokeItemUrls);
      if (customBgUrlRef.current) {
        URL.revokeObjectURL(customBgUrlRef.current);
      }
    };
  }, [revokeItemUrls]);

  const selectedItem = queue.find((item) => item.id === selectedId) || queue[0] || null;

  // Determine mediaType from File
  const detectMediaType = (file: File): "image" | "video" | "audio" => {
    const lower = file.name.toLowerCase();
    if (
      file.type.startsWith("video/") ||
      lower.endsWith(".mp4") ||
      lower.endsWith(".webm") ||
      lower.endsWith(".mov") ||
      lower.endsWith(".mkv")
    ) {
      return "video";
    }
    if (
      file.type.startsWith("audio/") ||
      lower.endsWith(".mp3") ||
      lower.endsWith(".wav") ||
      lower.endsWith(".ogg") ||
      lower.endsWith(".m4a") ||
      lower.endsWith(".aac")
    ) {
      return "audio";
    }
    return "image";
  };

  // Process a single QueueFileItem
  const runItemProcessing = useCallback(
    async (
      item: QueueFileItem,
      currentImgOpts: ImageProcessOptions,
      currentVidOpts: VideoProcessOptions,
      currentAudOpts: AudioProcessOptions
    ) => {
      const token = (requestTokensRef.current[item.id] || 0) + 1;
      requestTokensRef.current[item.id] = token;
      const isStale = () => requestTokensRef.current[item.id] !== token;

      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? { ...q, status: "processing", progress: 5, statusMessage: "Iniciando..." }
            : q
        )
      );

      const onProgress = (progress: number, message: string) => {
        if (isStale()) return;
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id ? { ...q, progress, statusMessage: message } : q
          )
        );
      };

      try {
        if (item.mediaType === "image") {
          const { result, cutoutUrl } = await browserProcessor.processImage(
            item.file,
            currentImgOpts,
            item.cutoutBlobUrl,
            onProgress
          );
          if (isStale()) {
            URL.revokeObjectURL(result.url);
            if (cutoutUrl && cutoutUrl !== item.cutoutBlobUrl) {
              URL.revokeObjectURL(cutoutUrl);
            }
            return;
          }
          setQueue((prev) =>
            prev.map((q) => {
              if (q.id !== item.id) return q;
              if (q.result?.url && q.result.url !== result.url) {
                URL.revokeObjectURL(q.result.url);
              }
              if (cutoutUrl && q.cutoutBlobUrl && q.cutoutBlobUrl !== cutoutUrl) {
                URL.revokeObjectURL(q.cutoutBlobUrl);
              }
              return {
                ...q,
                status: "done",
                progress: 100,
                statusMessage: "Listo",
                cutoutBlobUrl: cutoutUrl || q.cutoutBlobUrl,
                result,
              };
            })
          );
        } else if (item.mediaType === "video") {
          const result = await browserProcessor.processVideo(
            item.file,
            currentVidOpts,
            onProgress
          );
          if (isStale()) {
            URL.revokeObjectURL(result.url);
            return;
          }
          setQueue((prev) =>
            prev.map((q) => {
              if (q.id !== item.id) return q;
              if (q.result?.url && q.result.url !== result.url) {
                URL.revokeObjectURL(q.result.url);
              }
              return { ...q, status: "done", progress: 100, statusMessage: "Listo", result };
            })
          );
        } else {
          const result = await browserProcessor.processAudio(
            item.file,
            currentAudOpts,
            onProgress
          );
          if (isStale()) {
            URL.revokeObjectURL(result.url);
            return;
          }
          setQueue((prev) =>
            prev.map((q) => {
              if (q.id !== item.id) return q;
              if (q.result?.url && q.result.url !== result.url) {
                URL.revokeObjectURL(q.result.url);
              }
              return { ...q, status: "done", progress: 100, statusMessage: "Listo", result };
            })
          );
        }
      } catch (err) {
        if (isStale()) return;
        const message = err instanceof Error ? err.message : "Error desconocido";
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? { ...q, status: "error", progress: 0, error: message, statusMessage: message }
              : q
          )
        );
      }
    },
    []
  );

  // Add files to queue and auto-process the first one
  const ingestFiles = useCallback(
    async (files: FileList | File[], forceMode?: StudioMode) => {
      const fileArray = Array.from(files);
      if (fileArray.length === 0) return;

      const newItems: QueueFileItem[] = await Promise.all(
        fileArray.map(async (file) => {
          const mediaType = detectMediaType(file);
          const lower = file.name.toLowerCase();
          const isHeic =
            mediaType === "image" &&
            (lower.endsWith(".heic") ||
              lower.endsWith(".heif") ||
              file.type === "image/heic" ||
              file.type === "image/heif");

          let originalUrl = "";
          if (isHeic) {
            try {
              originalUrl = await browserProcessor.ensureBrowserDecodableImage(file);
            } catch {
              originalUrl = URL.createObjectURL(file);
            }
          } else {
            originalUrl = URL.createObjectURL(file);
          }

          let naturalWidth: number | undefined;
          let naturalHeight: number | undefined;

          if (mediaType === "image") {
            try {
              const dims = await new Promise<{ w: number; h: number }>((res, rej) => {
                const img = new Image();
                img.onload = () => res({ w: img.naturalWidth, h: img.naturalHeight });
                img.onerror = rej;
                img.src = originalUrl;
              });
              naturalWidth = dims.w;
              naturalHeight = dims.h;
            } catch {
              // ignore metadata error
            }
          }

          return {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            file,
            name: file.name,
            originalSize: file.size,
            originalUrl,
            mediaType,
            naturalWidth,
            naturalHeight,
            status: "idle",
            progress: 0,
          };
        })
      );

      const first = newItems[0];
      let nextImgOpts = imgOptions;
      if (first.naturalWidth && first.naturalHeight) {
        nextImgOpts = {
          ...nextImgOpts,
          targetWidth: first.naturalWidth,
          targetHeight: first.naturalHeight,
        };
      }

      if (forceMode === "remove-bg") {
        setMode("remove-bg");
        nextImgOpts = {
          ...nextImgOpts,
          background: { ...nextImgOpts.background, enabled: true },
        };
      } else if (forceMode) {
        setMode(forceMode);
      } else if (first.mediaType === "video") {
        setMode("video");
      } else if (first.mediaType === "audio") {
        setMode("audio");
      }

      // Skip the [imgOptions, selectedId] effect once since we process newly ingested items directly below
      skipNextAutoProcessRef.current = true;
      if (nextImgOpts !== imgOptions) {
        setImgOptions(nextImgOpts);
      }

      setQueue((prev) => [...newItems, ...prev]);
      setSelectedId(first.id);

      // Process newly ingested files automatically
      for (const item of newItems) {
        await runItemProcessing(item, nextImgOpts, videoOptions, audioOptions);
      }
    },
    [imgOptions, videoOptions, audioOptions, runItemProcessing]
  );

  // Re-run selected image whenever imgOptions change (debounced 180ms for silky slider UX)
  useEffect(() => {
    if (skipNextAutoProcessRef.current) {
      skipNextAutoProcessRef.current = false;
      return;
    }
    if (!selectedItem || selectedItem.mediaType !== "image") return;
    const timer = setTimeout(() => {
      runItemProcessing(selectedItem, imgOptions, videoOptions, audioOptions);
    }, 180);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imgOptions, selectedId]);

  // Switch mode tab handler
  const handleSwitchMode = (targetMode: StudioMode) => {
    setMode(targetMode);
    const targetMediaType: "image" | "video" | "audio" =
      targetMode === "video" ? "video" : targetMode === "audio" ? "audio" : "image";

    if (selectedItem && selectedItem.mediaType !== targetMediaType) {
      const matching = queue.find((q) => q.mediaType === targetMediaType);
      if (matching) {
        setSelectedId(matching.id);
      }
    }

    if (targetMode === "remove-bg") {
      setImgOptions((prev) => ({
        ...prev,
        outputFormat: prev.outputFormat === "image/jpeg" ? "image/png" : prev.outputFormat,
        background: { ...prev.background, enabled: true },
      }));
    }
  };

  // Load 1-Click Demo Sneaker Image
  const handleLoadDemoImage = async (enableBgRemoval: boolean) => {
    setIsLoadingDemo(true);
    try {
      const file = await loadDemoProductImage();
      await ingestFiles([file], enableBgRemoval ? "remove-bg" : "image");
    } finally {
      setIsLoadingDemo(false);
    }
  };

  // Load 1-Click Demo Video Clip
  const handleLoadDemoVideo = async () => {
    setIsLoadingDemo(true);
    try {
      const file = await generateDemoVideoClip();
      await ingestFiles([file], "video");
    } finally {
      setIsLoadingDemo(false);
    }
  };

  // Load 1-Click Demo Audio Clip
  const handleLoadDemoAudio = async () => {
    setIsLoadingDemo(true);
    try {
      const file = await generateDemoAudioClip();
      await ingestFiles([file], "audio");
    } finally {
      setIsLoadingDemo(false);
    }
  };

  // Batch process all items in queue
  const handleProcessAllQueue = async () => {
    for (const item of queue) {
      await runItemProcessing(item, imgOptions, videoOptions, audioOptions);
    }
  };

  // Download all completed items in a single .ZIP archive
  const handleDownloadBatchZip = async () => {
    const completed = queue.filter((q) => q.result);
    if (completed.length === 0) return;

    const zip = new JSZip();
    completed.forEach((item) => {
      if (item.result) {
        zip.file(item.result.filename, item.result.blob);
      }
    });

    const content = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(content);
    const a = document.createElement("a");
    a.href = url;
    a.download = `studiozero-lote-${completed.length}-archivos.zip`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Trigger download for a single item
  const handleDownloadSingle = (item: QueueFileItem) => {
    if (!item.result) return;
    const a = document.createElement("a");
    a.href = item.result.url;
    a.download = item.result.filename;
    a.click();
  };

  // Handle custom pixel width/height change with aspect ratio lock
  const handlePixelWidthChange = (newW: number) => {
    const w = Math.max(1, Math.min(8000, newW || 1));
    if (imgOptions.lockAspectRatio && selectedItem?.naturalWidth && selectedItem?.naturalHeight) {
      const ratio = selectedItem.naturalHeight / selectedItem.naturalWidth;
      setImgOptions((prev) => ({
        ...prev,
        resizeMode: "pixels",
        targetWidth: w,
        targetHeight: Math.max(1, Math.round(w * ratio)),
      }));
    } else {
      setImgOptions((prev) => ({ ...prev, resizeMode: "pixels", targetWidth: w }));
    }
  };

  const handlePixelHeightChange = (newH: number) => {
    const h = Math.max(1, Math.min(8000, newH || 1));
    if (imgOptions.lockAspectRatio && selectedItem?.naturalWidth && selectedItem?.naturalHeight) {
      const ratio = selectedItem.naturalWidth / selectedItem.naturalHeight;
      setImgOptions((prev) => ({
        ...prev,
        resizeMode: "pixels",
        targetHeight: h,
        targetWidth: Math.max(1, Math.round(h * ratio)),
      }));
    } else {
      setImgOptions((prev) => ({ ...prev, resizeMode: "pixels", targetHeight: h }));
    }
  };

  // Apply Video Preset
  const handleSelectVideoPreset = (presetId: VideoPresetId) => {
    if (presetId === "whatsapp") {
      setVideoOptions((prev) => ({
        ...prev,
        presetId,
        outputFormat: "mp4",
        resolution: "720p",
        crf: 28,
      }));
    } else if (presetId === "discord") {
      setVideoOptions((prev) => ({
        ...prev,
        presetId,
        outputFormat: "webm",
        resolution: "720p",
        crf: 30,
      }));
    } else if (presetId === "tiktok-reels") {
      setVideoOptions((prev) => ({
        ...prev,
        presetId,
        outputFormat: "mp4",
        resolution: "1080p",
        crf: 23,
      }));
    } else if (presetId === "video-to-gif") {
      setVideoOptions((prev) => ({
        ...prev,
        presetId,
        outputFormat: "gif",
        resolution: "480p",
        crf: 28,
      }));
    } else if (presetId === "extract-mp3") {
      setVideoOptions((prev) => ({
        ...prev,
        presetId,
        outputFormat: "mp3",
      }));
    } else {
      setVideoOptions((prev) => ({
        ...prev,
        presetId: "web-balanced",
        outputFormat: "mp4",
        resolution: "720p",
        crf: 26,
      }));
    }
  };

  return (
    <div>
      {/* Top AdSense Leaderboard Slot */}
      <div style={{ marginBottom: "1.15rem" }}>
        <AdSlot
          slotId="101-TOP-LEADERBOARD"
          formatLabel="728×90 LEADERBOARD ADAPTABLE"
          positionName="Cabecera del Estudio"
          rationale="Alta visibilidad inicial al aterrizar desde búsquedas orgánicas ('convertir heic a jpg', 'quitar fondo ia')."
          minHeight={76}
        />
      </div>

      {/* Mode Switcher & Instant Demo Testing Bar */}
      <div className="mode-tabs-bar">
        <div className="mode-tabs" role="tablist" aria-label="Modos del Estudio">
          <button
            type="button"
            role="tab"
            id="tab-mode-image"
            aria-selected={mode === "image"}
            className={`mode-tab-btn ${mode === "image" ? "active" : ""}`}
            onClick={() => handleSwitchMode("image")}
          >
            <ImageIcon size={16} />
            <span>Imagen: Formato, Tamaño y Escala</span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-mode-removebg"
            aria-selected={mode === "remove-bg"}
            className={`mode-tab-btn ${mode === "remove-bg" ? "active" : ""}`}
            onClick={() => handleSwitchMode("remove-bg")}
          >
            <Scissors size={16} />
            <span>Quitar Fondo IA + Estudio</span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-mode-video"
            aria-selected={mode === "video"}
            className={`mode-tab-btn ${mode === "video" ? "active" : ""}`}
            onClick={() => handleSwitchMode("video")}
          >
            <Film size={16} />
            <span>Comprimir Video (@ffmpeg/wasm)</span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-mode-audio"
            aria-selected={mode === "audio"}
            className={`mode-tab-btn ${mode === "audio" ? "active" : ""}`}
            onClick={() => handleSwitchMode("audio")}
          >
            <Music size={16} />
            <span>Conversor Audio</span>
          </button>
        </div>

        {/* 1-Click Instant Demo Media Buttons */}
        <div className="demo-quick-bar">
          <button
            type="button"
            id="btn-demo-sneaker"
            className="icon-btn"
            disabled={isLoadingDemo}
            onClick={() => handleLoadDemoImage(mode === "remove-bg")}
            style={{
              borderColor: "var(--accent-primary)",
              color: "var(--text-primary)",
            }}
          >
            {isLoadingDemo ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} />}
            <span>Probar con Zapatilla Demo</span>
          </button>

          <button
            type="button"
            id="btn-demo-video"
            className="icon-btn"
            disabled={isLoadingDemo}
            onClick={handleLoadDemoVideo}
          >
            <Film size={14} />
            <span>Generar Clip Video Demo</span>
          </button>

          <button
            type="button"
            id="btn-demo-audio"
            className="icon-btn"
            disabled={isLoadingDemo}
            onClick={handleLoadDemoAudio}
          >
            <Music size={14} />
            <span>Generar Audio Demo</span>
          </button>
        </div>
      </div>

      {/* Hidden File Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        id="studio-file-upload-input"
        multiple
        accept="image/*,.heic,.heif,video/*,audio/*"
        style={{ display: "none" }}
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            ingestFiles(e.target.files);
            e.target.value = "";
          }
        }}
      />
      <input
        ref={bgFileInputRef}
        type="file"
        id="studio-custom-bg-input"
        accept="image/*"
        style={{ display: "none" }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) {
            const url = URL.createObjectURL(f);
            setImgOptions((prev) => {
              if (prev.background.customBgUrl) {
                URL.revokeObjectURL(prev.background.customBgUrl);
              }
              return {
                ...prev,
                background: {
                  ...prev.background,
                  enabled: true,
                  fillType: "custom-image",
                  customBgUrl: url,
                },
              };
            });
          }
          e.target.value = "";
        }}
      />

      {/* Main 2-Column Studio Workspace */}
      <div className="studio-workspace">
        {/* LEFT COLUMN: Canvas Stage, Before/After Curtain, Telemetry & Batch Queue */}
        <section className="studio-stage-panel" aria-label="Lienzo de Previsualización">
          {/* Stage Top Toolbar */}
          <div className="stage-toolbar">
            <div className="stage-file-meta">
              {selectedItem ? (
                <>
                  <span className="stage-file-name" title={selectedItem.name}>
                    {selectedItem.name}
                  </span>
                  <span className="dim-badge">{formatBytes(selectedItem.originalSize)}</span>
                  {selectedItem.naturalWidth && selectedItem.naturalHeight && (
                    <span className="dim-badge">
                      Orig: {selectedItem.naturalWidth}×{selectedItem.naturalHeight} px
                    </span>
                  )}
                  {selectedItem.result?.width && selectedItem.result?.height && (
                    <span
                      className="dim-badge"
                      style={{
                        borderColor: "var(--accent-primary)",
                        color: "var(--text-primary)",
                      }}
                    >
                      Salida: {selectedItem.result.width}×{selectedItem.result.height} px
                    </span>
                  )}
                </>
              ) : (
                <span style={{ color: "var(--text-secondary)" }}>
                  Lienzo listo • Procesamiento 100% en tu navegador (RAM local)
                </span>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
              <button
                type="button"
                id="btn-add-files-toolbar"
                className="icon-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={14} />
                <span>Subir Archivos / Lote</span>
              </button>
              {queue.length > 0 && (
                <button
                  type="button"
                  id="btn-clear-queue"
                  className="icon-btn"
                  onClick={() => {
                    queue.forEach(revokeItemUrls);
                    setQueue([]);
                    setSelectedId(null);
                  }}
                  title="Vaciar cola de archivos"
                >
                  <Trash2 size={14} />
                  <span>Limpiar</span>
                </button>
              )}
            </div>
          </div>

          {/* Center Checkerboard Viewport */}
          <div
            className="checkerboard-surface"
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingOver(true);
            }}
            onDragLeave={() => setIsDraggingOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingOver(false);
              if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                ingestFiles(e.dataTransfer.files);
              }
            }}
          >
            {!selectedItem ? (
              <div
                className={`dropzone-empty ${isDraggingOver ? "dragging" : ""}`}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="dropzone-icon-ring">
                  <Upload size={28} />
                </div>
                <div style={{ maxWidth: "460px" }}>
                  <h2 style={{ fontSize: "1.18rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                    Arrastra tus imágenes (WebP, AVIF, HEIC, PNG, JPG), videos o audios aquí
                  </h2>
                  <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>
                    O haz clic para explorar tus archivos. Procesamiento por lotes 100% local en
                    tu navegador sin subir ningún byte a servidores externos.
                  </p>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "0.6rem",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    marginTop: "0.5rem",
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    id="btn-empty-demo-image"
                    className="primary-action-btn"
                    style={{ width: "auto", padding: "0.62rem 1.15rem" }}
                    onClick={() => handleLoadDemoImage(mode === "remove-bg")}
                  >
                    <Sparkles size={16} />
                    <span>Cargar Zapatilla de Prueba (Demo Instantánea)</span>
                  </button>
                  <button
                    type="button"
                    id="btn-empty-select-file"
                    className="secondary-action-btn"
                    style={{ width: "auto", padding: "0.62rem 1.1rem" }}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={16} />
                    <span>Seleccionar desde mi dispositivo</span>
                  </button>
                </div>
              </div>
            ) : selectedItem.mediaType === "image" ? (
              <div style={{ width: "100%", position: "relative" }}>
                {selectedItem.status === "processing" && (
                  <div
                    style={{
                      position: "absolute",
                      top: 12,
                      left: 12,
                      zIndex: 30,
                      backgroundColor: "rgba(11, 12, 14, 0.88)",
                      color: "#ffffff",
                      padding: "0.4rem 0.75rem",
                      borderRadius: "8px",
                      fontSize: "0.78rem",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      border: "1px solid var(--accent-primary)",
                    }}
                  >
                    <Loader2 size={14} className="spin" />
                    <span>
                      {selectedItem.statusMessage || "Procesando..."} ({selectedItem.progress}%)
                    </span>
                  </div>
                )}

                {selectedItem.result ? (
                  <BeforeAfterCurtain
                    beforeUrl={selectedItem.originalUrl}
                    afterUrl={selectedItem.result.url}
                    beforeLabel={`ORIG (${formatBytes(selectedItem.originalSize)})`}
                    afterLabel={`${selectedItem.result.mimeType
                      .replace("image/", "")
                      .toUpperCase()} (${formatBytes(selectedItem.result.outputSize)})`}
                    altText={selectedItem.name}
                  />
                ) : (
                  <div className="comparison-container">
                    <div className="comparison-img-layer">
                      <img src={selectedItem.originalUrl} alt={selectedItem.name} />
                    </div>
                  </div>
                )}
              </div>
            ) : selectedItem.mediaType === "video" ? (
              <div
                style={{
                  width: "100%",
                  padding: "1.5rem",
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: "1rem",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    padding: "0.75rem",
                    borderRadius: "10px",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      color: "var(--text-secondary)",
                      marginBottom: "0.4rem",
                    }}
                  >
                    VIDEO ORIGINAL ({formatBytes(selectedItem.originalSize)})
                  </div>
                  <video
                    src={selectedItem.originalUrl}
                    controls
                    style={{ width: "100%", borderRadius: "6px", maxHeight: "280px" }}
                  />
                </div>

                <div
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    padding: "0.75rem",
                    borderRadius: "10px",
                    border: "1px solid var(--accent-primary)",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      color: "var(--accent-emerald)",
                      marginBottom: "0.4rem",
                    }}
                  >
                    {selectedItem.status === "processing"
                      ? `${selectedItem.statusMessage} (${selectedItem.progress}%)`
                      : selectedItem.result
                      ? `RESULTADO OPTIMIZADO (${formatBytes(selectedItem.result.outputSize)})`
                      : "Listo para comprimir"}
                  </div>
                  {selectedItem.result ? (
                    selectedItem.result.mimeType.startsWith("audio/") ? (
                      <audio
                        src={selectedItem.result.url}
                        controls
                        style={{ width: "100%", marginTop: "1rem" }}
                      />
                    ) : (
                      <video
                        src={selectedItem.result.url}
                        controls
                        style={{ width: "100%", borderRadius: "6px", maxHeight: "280px" }}
                      />
                    )
                  ) : (
                    <div
                      style={{
                        height: "200px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "var(--text-secondary)",
                        fontSize: "0.84rem",
                      }}
                    >
                      Ajusta las opciones a la derecha y pulsa &ldquo;Procesar Video&rdquo;
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Audio Preview Stage */
              <div
                style={{
                  width: "100%",
                  maxWidth: "640px",
                  padding: "2rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "1.25rem",
                }}
              >
                <div
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    padding: "1.15rem",
                    borderRadius: "12px",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      color: "var(--text-secondary)",
                      marginBottom: "0.5rem",
                    }}
                  >
                    PISTA DE AUDIO ORIGINAL • {formatBytes(selectedItem.originalSize)}
                  </div>
                  <audio src={selectedItem.originalUrl} controls style={{ width: "100%" }} />
                </div>

                {selectedItem.result && (
                  <div
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      padding: "1.15rem",
                      borderRadius: "12px",
                      border: "1px solid var(--accent-emerald)",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        color: "var(--accent-emerald)",
                        marginBottom: "0.5rem",
                      }}
                    >
                      PISTA OPTIMIZADA ({audioOptions.bitrate}) •{" "}
                      {formatBytes(selectedItem.result.outputSize)}
                    </div>
                    <audio src={selectedItem.result.url} controls style={{ width: "100%" }} />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Stage Telemetry Bar (Original Size vs Output Size + Savings % + Quick Download) */}
          {selectedItem?.result && (
            <div className="stage-telemetry-bar">
              <div className="telemetry-metrics">
                <div className="metric-item">
                  <span className="metric-label">Peso Original</span>
                  <span className="metric-value">
                    {formatBytes(selectedItem.result.originalSize)}
                  </span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">Peso Optimizado</span>
                  <span
                    className="metric-value"
                    style={{ color: "var(--accent-emerald)" }}
                  >
                    {formatBytes(selectedItem.result.outputSize)}
                  </span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">Tiempo Local</span>
                  <span className="metric-value">{selectedItem.result.durationMs} ms</span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">Motor Activo</span>
                  <span
                    style={{
                      fontSize: "0.78rem",
                      color: "var(--text-secondary)",
                      fontWeight: 600,
                    }}
                  >
                    {selectedItem.result.engineUsed}
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <span className="savings-pill">
                  <CheckCircle2 size={15} />
                  <span>
                    {selectedItem.result.savingsPercent >= 0
                      ? `-${selectedItem.result.savingsPercent}% Ahorro`
                      : `+${Math.abs(selectedItem.result.savingsPercent)}% (Sin pérdida)`}
                  </span>
                </span>

                <button
                  type="button"
                  id="btn-stage-download-active"
                  className="primary-action-btn"
                  style={{ width: "auto", padding: "0.55rem 1.1rem" }}
                  onClick={() => handleDownloadSingle(selectedItem)}
                >
                  <Download size={16} />
                  <span>Descargar {selectedItem.result.filename.split(".").pop()?.toUpperCase()}</span>
                </button>
              </div>
            </div>
          )}

          {/* Batch Queue Panel (when 1 or more files are loaded) */}
          {queue.length > 0 && (
            <div className="queue-list">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "0.35rem",
                  flexWrap: "wrap",
                  gap: "0.5rem",
                }}
              >
                <span
                  style={{
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "var(--text-secondary)",
                  }}
                >
                  Cola de Trabajo por Lotes ({queue.length}{" "}
                  {queue.length === 1 ? "archivo" : "archivos"})
                </span>

                <div style={{ display: "flex", gap: "0.5rem" }}>
                  {queue.length > 1 && (
                    <button
                      type="button"
                      id="btn-process-all-batch"
                      className="icon-btn"
                      onClick={handleProcessAllQueue}
                    >
                      <RefreshCw size={13} />
                      <span>Reprocesar Todo el Lote</span>
                    </button>
                  )}
                  {queue.filter((q) => q.result).length > 1 && (
                    <button
                      type="button"
                      id="btn-download-zip-batch"
                      className="icon-btn"
                      style={{
                        borderColor: "var(--accent-emerald)",
                        color: "var(--accent-emerald)",
                      }}
                      onClick={handleDownloadBatchZip}
                    >
                      <Archive size={13} />
                      <span>Descargar Lote en .ZIP ({queue.filter((q) => q.result).length})</span>
                    </button>
                  )}
                </div>
              </div>

              {queue.map((item) => (
                <div
                  key={item.id}
                  className={`queue-item ${item.id === selectedItem?.id ? "selected" : ""}`}
                  onClick={() => setSelectedId(item.id)}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", minWidth: 0 }}>
                    <span
                      style={{
                        fontSize: "0.82rem",
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {item.name}
                    </span>
                    <span className="dim-badge">{formatBytes(item.originalSize)}</span>
                    {item.result && (
                      <span
                        className="dim-badge"
                        style={{ color: "var(--accent-emerald)" }}
                      >
                        → {formatBytes(item.result.outputSize)} (
                        {item.result.savingsPercent >= 0
                          ? `-${item.result.savingsPercent}%`
                          : "Convertido"}
                        )
                      </span>
                    )}
                  </div>

                  <div
                    style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {item.result && (
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ padding: "0.3rem 0.6rem", fontSize: "0.75rem" }}
                        onClick={() => handleDownloadSingle(item)}
                      >
                        <Download size={13} />
                        <span>Guardar</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* RIGHT COLUMN: Precision Controls Inspector + High-Dwell-Time AdSense Slot */}
        <aside className="studio-inspector" aria-label="Controles de Optimización">
          {(mode === "image" || mode === "remove-bg") && (
            <>
              {/* CARD 1: AI BACKGROUND REMOVAL & STUDIO BACKDROP */}
              <div className="inspector-card">
                <div className="inspector-section-title">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                    <Scissors size={15} style={{ color: "var(--accent-primary)" }} />
                    <span>Recorte de Fondo IA & Estudio</span>
                  </span>
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.4rem",
                      cursor: "pointer",
                      fontSize: "0.78rem",
                      color: imgOptions.background.enabled
                        ? "var(--accent-emerald)"
                        : "var(--text-secondary)",
                    }}
                  >
                    <input
                      type="checkbox"
                      id="chk-enable-remove-bg"
                      checked={imgOptions.background.enabled}
                      onChange={(e) =>
                        setImgOptions((prev) => ({
                          ...prev,
                          outputFormat:
                            e.target.checked && prev.outputFormat === "image/jpeg"
                              ? "image/png"
                              : prev.outputFormat,
                          background: {
                            ...prev.background,
                            enabled: e.target.checked,
                          },
                        }))
                      }
                    />
                    <span>{imgOptions.background.enabled ? "IA Activa" : "Activar IA"}</span>
                  </label>
                </div>

                {imgOptions.background.enabled ? (
                  <>
                    <div className="control-group">
                      <span className="control-label">Tipo de Fondo Post-Recorte</span>
                      <div className="segmented-grid">
                        {(
                          [
                            { id: "transparent", label: "Transparente" },
                            { id: "solid", label: "Color Sólido" },
                            { id: "gradient", label: "Degradado" },
                            { id: "custom-image", label: "Subir Foto" },
                          ] as Array<{ id: BackgroundFillType; label: string }>
                        ).map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            className={`seg-btn ${
                              imgOptions.background.fillType === t.id ? "active" : ""
                            }`}
                            onClick={() => {
                              if (t.id === "custom-image") {
                                bgFileInputRef.current?.click();
                              } else {
                                setImgOptions((prev) => ({
                                  ...prev,
                                  background: { ...prev.background, fillType: t.id },
                                }));
                              }
                            }}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {imgOptions.background.fillType === "solid" && (
                      <div className="control-group">
                        <div className="control-label">
                          <span>Color de Estudio (Ej. Blanco #FFF E-commerce)</span>
                          <span className="control-value-mono">
                            {imgOptions.background.solidColor}
                          </span>
                        </div>
                        <div className="swatch-row">
                          {SOLID_COLOR_PRESETS.map((preset) => (
                            <button
                              key={preset.value}
                              type="button"
                              title={preset.label}
                              className={`color-swatch-btn ${
                                imgOptions.background.solidColor === preset.value ? "active" : ""
                              }`}
                              style={{ backgroundColor: preset.value }}
                              onClick={() =>
                                setImgOptions((prev) => ({
                                  ...prev,
                                  background: { ...prev.background, solidColor: preset.value },
                                }))
                              }
                            />
                          ))}
                          <input
                            type="color"
                            aria-label="Selector de color personalizado"
                            value={imgOptions.background.solidColor}
                            onChange={(e) =>
                              setImgOptions((prev) => ({
                                ...prev,
                                background: { ...prev.background, solidColor: e.target.value },
                              }))
                            }
                            style={{
                              width: "32px",
                              height: "28px",
                              border: "none",
                              background: "transparent",
                              cursor: "pointer",
                            }}
                          />
                        </div>
                      </div>
                    )}

                    {imgOptions.background.fillType === "gradient" && (
                      <div className="control-group">
                        <span className="control-label">Fondos Degradados de Estudio</span>
                        <div className="swatch-row">
                          {STUDIO_GRADIENTS.map((g) => (
                            <button
                              key={g.id}
                              type="button"
                              title={g.label}
                              className={`color-swatch-btn ${
                                imgOptions.background.gradientCss === g.css ? "active" : ""
                              }`}
                              style={{ background: g.css, width: "36px" }}
                              onClick={() =>
                                setImgOptions((prev) => ({
                                  ...prev,
                                  background: {
                                    ...prev.background,
                                    gradientCss: g.css,
                                    gradientColors: g.colors,
                                  },
                                }))
                              }
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    <label
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        fontSize: "0.82rem",
                        color: "var(--text-secondary)",
                        cursor: "pointer",
                      }}
                    >
                      <span>Añadir Sombra de Contacto (E-commerce)</span>
                      <input
                        type="checkbox"
                        checked={imgOptions.background.addDropShadow}
                        onChange={(e) =>
                          setImgOptions((prev) => ({
                            ...prev,
                            background: {
                              ...prev.background,
                              addDropShadow: e.target.checked,
                            },
                          }))
                        }
                      />
                    </label>
                  </>
                ) : (
                  <p style={{ fontSize: "0.79rem", color: "var(--text-secondary)" }}>
                    Activa el recorte con IA para aislar el objeto principal, dejar fondo
                    transparente o aplicar fondo blanco puro (#FFFFFF) para Shopify y Amazon.
                  </p>
                )}
              </div>

              {/* CARD 2: SIZE, SCALE (%) & SOCIAL PRESETS */}
              <div className="inspector-card">
                <div className="inspector-section-title">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                    <Maximize2 size={15} style={{ color: "var(--accent-primary)" }} />
                    <span>Tamaño, Escala y Medidas</span>
                  </span>
                </div>

                <div className="control-group">
                  <div className="segmented-grid">
                    {(
                      [
                        { id: "original", label: "Original" },
                        { id: "scale", label: "Escala %" },
                        { id: "pixels", label: "Píxeles" },
                        { id: "preset", label: "Presets" },
                      ] as Array<{ id: ResizeMode; label: string }>
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        className={`seg-btn ${imgOptions.resizeMode === m.id ? "active" : ""}`}
                        onClick={() =>
                          setImgOptions((prev) => ({ ...prev, resizeMode: m.id }))
                        }
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {imgOptions.resizeMode === "scale" && (
                  <div className="control-group">
                    <div className="control-label">
                      <span>Porcentaje de Escala</span>
                      <span className="control-value-mono">{imgOptions.scalePercent}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={200}
                      step={5}
                      value={imgOptions.scalePercent}
                      className="studio-range"
                      onChange={(e) =>
                        setImgOptions((prev) => ({
                          ...prev,
                          scalePercent: Number(e.target.value),
                        }))
                      }
                    />
                    <div className="segmented-grid">
                      {[25, 50, 75, 100, 150, 200].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          className={`seg-btn ${
                            imgOptions.scalePercent === pct ? "active" : ""
                          }`}
                          onClick={() =>
                            setImgOptions((prev) => ({ ...prev, scalePercent: pct }))
                          }
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {imgOptions.resizeMode === "pixels" && (
                  <div className="control-group">
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr auto 1fr",
                        gap: "0.5rem",
                        alignItems: "end",
                      }}
                    >
                      <div>
                        <label
                          htmlFor="input-px-width"
                          style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}
                        >
                          Ancho (px)
                        </label>
                        <input
                          id="input-px-width"
                          type="number"
                          min={16}
                          max={8000}
                          className="studio-input"
                          value={imgOptions.targetWidth}
                          onChange={(e) => handlePixelWidthChange(Number(e.target.value))}
                        />
                      </div>

                      <button
                        type="button"
                        className="icon-btn"
                        style={{ height: "36px" }}
                        onClick={() =>
                          setImgOptions((prev) => ({
                            ...prev,
                            lockAspectRatio: !prev.lockAspectRatio,
                          }))
                        }
                        title={
                          imgOptions.lockAspectRatio
                            ? "Proporción bloqueada"
                            : "Proporción libre"
                        }
                      >
                        {imgOptions.lockAspectRatio ? <Lock size={14} /> : <Unlock size={14} />}
                      </button>

                      <div>
                        <label
                          htmlFor="input-px-height"
                          style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}
                        >
                          Alto (px)
                        </label>
                        <input
                          id="input-px-height"
                          type="number"
                          min={16}
                          max={8000}
                          className="studio-input"
                          value={imgOptions.targetHeight}
                          onChange={(e) => handlePixelHeightChange(Number(e.target.value))}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {imgOptions.resizeMode === "preset" && (
                  <div className="control-group">
                    <label htmlFor="select-social-preset" className="control-label">
                      <span>Plantilla de Red Social / Tienda Online</span>
                    </label>
                    <select
                      id="select-social-preset"
                      className="studio-select"
                      value={imgOptions.presetId}
                      onChange={(e) =>
                        setImgOptions((prev) => ({ ...prev, presetId: e.target.value }))
                      }
                    >
                      {SOCIAL_PRESETS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.platform} — {p.label} ({p.width}×{p.height} px • {p.aspectLabel})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {(imgOptions.resizeMode === "pixels" ||
                  imgOptions.resizeMode === "preset") && (
                  <div className="control-group">
                    <span className="control-label">Modo de Encaje en el Lienzo</span>
                    <div className="segmented-grid">
                      {(
                        [
                          { id: "contain", label: "Encajar" },
                          { id: "cover", label: "Cubrir" },
                          { id: "stretch", label: "Estirar" },
                        ] as Array<{ id: FitMode; label: string }>
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          className={`seg-btn ${imgOptions.fitMode === f.id ? "active" : ""}`}
                          onClick={() =>
                            setImgOptions((prev) => ({ ...prev, fitMode: f.id }))
                          }
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* CARD 3: FORMAT & COMPRESSION QUALITY */}
              <div className="inspector-card">
                <div className="inspector-section-title">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                    <Sliders size={15} style={{ color: "var(--accent-primary)" }} />
                    <span>Formato de Salida y Calidad</span>
                  </span>
                </div>

                <div className="control-group">
                  <span className="control-label">Convertir a Formato</span>
                  <div className="segmented-grid">
                    {(
                      [
                        { id: "image/webp", label: "WebP" },
                        { id: "image/avif", label: "AVIF" },
                        { id: "image/jpeg", label: "JPG" },
                        { id: "image/png", label: "PNG" },
                      ] as Array<{ id: ImageOutputFormat; label: string }>
                    ).map((fmt) => (
                      <button
                        key={fmt.id}
                        type="button"
                        className={`seg-btn ${
                          imgOptions.outputFormat === fmt.id ? "active" : ""
                        }`}
                        onClick={() =>
                          setImgOptions((prev) => ({ ...prev, outputFormat: fmt.id }))
                        }
                      >
                        {fmt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {imgOptions.outputFormat !== "image/png" && (
                  <div className="control-group">
                    <div className="control-label">
                      <span>Calidad / Compresión</span>
                      <span className="control-value-mono">{imgOptions.quality}%</span>
                    </div>
                    <input
                      type="range"
                      id="slider-image-quality"
                      min={10}
                      max={100}
                      step={1}
                      value={imgOptions.quality}
                      className="studio-range"
                      onChange={(e) =>
                        setImgOptions((prev) => ({
                          ...prev,
                          quality: Number(e.target.value),
                        }))
                      }
                    />
                  </div>
                )}

                {selectedItem?.result && (
                  <button
                    type="button"
                    id="btn-inspector-download-image"
                    className="primary-action-btn"
                    onClick={() => handleDownloadSingle(selectedItem)}
                  >
                    <Download size={17} />
                    <span>
                      Descargar {selectedItem.result.filename} (
                      {formatBytes(selectedItem.result.outputSize)})
                    </span>
                  </button>
                )}
              </div>
            </>
          )}

          {mode === "video" && (
            <div className="inspector-card">
              <div className="inspector-section-title">
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                  <Film size={15} style={{ color: "var(--accent-primary)" }} />
                  <span>Compresión de Video (@ffmpeg/wasm)</span>
                </span>
              </div>

              <div className="control-group">
                <span className="control-label">Preset para Redes Sociales / Mensajería</span>
                <select
                  className="studio-select"
                  value={videoOptions.presetId}
                  onChange={(e) => handleSelectVideoPreset(e.target.value as VideoPresetId)}
                >
                  <option value="whatsapp">WhatsApp (&lt;16 MB • 720p H.264/WebM)</option>
                  <option value="discord">Discord Nitro-Free (&lt;10 MB Ligero)</option>
                  <option value="web-balanced">Web / Landing Page (Equilibrado CRF 26)</option>
                  <option value="tiktok-reels">TikTok / Reels / Shorts (1080p Alta Calidad)</option>
                  <option value="video-to-gif">Convertir Clip a GIF / Bucle Ligero</option>
                  <option value="extract-mp3">Extraer Pista de Audio a MP3 / WAV</option>
                </select>
              </div>

              <div className="control-group">
                <span className="control-label">Formato de Contenedor</span>
                <div className="segmented-grid">
                  {(["mp4", "webm", "gif", "mp3"] as VideoOutputFormat[]).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      className={`seg-btn ${
                        videoOptions.outputFormat === fmt ? "active" : ""
                      }`}
                      onClick={() =>
                        setVideoOptions((prev) => ({ ...prev, outputFormat: fmt }))
                      }
                    >
                      {fmt.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {videoOptions.outputFormat !== "mp3" && (
                <>
                  <div className="control-group">
                    <span className="control-label">Escala de Resolución</span>
                    <div className="segmented-grid">
                      {(["original", "1080p", "720p", "480p"] as VideoResolution[]).map((res) => (
                        <button
                          key={res}
                          type="button"
                          className={`seg-btn ${
                            videoOptions.resolution === res ? "active" : ""
                          }`}
                          onClick={() =>
                            setVideoOptions((prev) => ({ ...prev, resolution: res }))
                          }
                        >
                          {res.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="control-group">
                    <div className="control-label">
                      <span>Nivel de Compresión (CRF)</span>
                      <span className="control-value-mono">
                        CRF {videoOptions.crf}{" "}
                        {videoOptions.crf <= 22
                          ? "(Alta Calidad)"
                          : videoOptions.crf >= 30
                          ? "(Ultra Ligero)"
                          : "(Equilibrado)"}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={18}
                      max={36}
                      step={1}
                      value={videoOptions.crf}
                      className="studio-range"
                      onChange={(e) =>
                        setVideoOptions((prev) => ({
                          ...prev,
                          crf: Number(e.target.value),
                        }))
                      }
                    />
                  </div>
                </>
              )}

              <div className="control-group">
                <span className="control-label">Recortar Duración (Segundos Inicio / Fin)</span>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    placeholder="Inicio (0s)"
                    className="studio-input"
                    value={videoOptions.trimStart}
                    onChange={(e) =>
                      setVideoOptions((prev) => ({
                        ...prev,
                        trimStart: Number(e.target.value),
                      }))
                    }
                  />
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    placeholder="Fin (0 = Todo)"
                    className="studio-input"
                    value={videoOptions.trimEnd}
                    onChange={(e) =>
                      setVideoOptions((prev) => ({
                        ...prev,
                        trimEnd: Number(e.target.value),
                      }))
                    }
                  />
                </div>
              </div>

              <button
                type="button"
                className="secondary-action-btn"
                onClick={() =>
                  setVideoOptions((prev) => ({ ...prev, muteAudio: !prev.muteAudio }))
                }
              >
                {videoOptions.muteAudio ? <VolumeX size={16} /> : <Volume2 size={16} />}
                <span>
                  {videoOptions.muteAudio
                    ? "Audio Silenciado (Sin pista sonora)"
                    : "Mantener Pista de Audio Original"}
                </span>
              </button>

              {selectedItem && selectedItem.mediaType !== "video" && (
                <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                  El archivo seleccionado es de tipo {selectedItem.mediaType}. Sube un video o
                  prueba con el clip demo:
                </p>
              )}

              <button
                type="button"
                id="btn-run-video-compression"
                className="primary-action-btn"
                disabled={
                  (selectedItem?.mediaType === "video" && selectedItem.status === "processing") ||
                  isLoadingDemo
                }
                onClick={() => {
                  if (selectedItem?.mediaType === "video") {
                    runItemProcessing(selectedItem, imgOptions, videoOptions, audioOptions);
                  } else {
                    handleLoadDemoVideo();
                  }
                }}
              >
                <Play size={16} />
                <span>
                  {selectedItem?.mediaType === "video"
                    ? "Procesar y Comprimir Video Ahora"
                    : "Cargar Video Demo y Probar"}
                </span>
              </button>
            </div>
          )}

          {mode === "audio" && (
            <div className="inspector-card">
              <div className="inspector-section-title">
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                  <Music size={15} style={{ color: "var(--accent-primary)" }} />
                  <span>Conversor y Compresor de Audio</span>
                </span>
              </div>

              <div className="control-group">
                <span className="control-label">Formato de Salida</span>
                <div className="segmented-grid">
                  {(["mp3", "wav", "ogg", "aac"] as AudioOutputFormat[]).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      className={`seg-btn ${
                        audioOptions.outputFormat === fmt ? "active" : ""
                      }`}
                      onClick={() =>
                        setAudioOptions((prev) => ({ ...prev, outputFormat: fmt }))
                      }
                    >
                      {fmt.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-group">
                <span className="control-label">Calidad / Bitrate de Compresión</span>
                <div className="segmented-grid">
                  {(
                    [
                      { id: "64k", label: "64k Voz" },
                      { id: "128k", label: "128k Web" },
                      { id: "192k", label: "192k Alta" },
                      { id: "320k", label: "320k Pro" },
                    ] as Array<{ id: AudioBitrate; label: string }>
                  ).map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      className={`seg-btn ${audioOptions.bitrate === b.id ? "active" : ""}`}
                      onClick={() =>
                        setAudioOptions((prev) => ({ ...prev, bitrate: b.id }))
                      }
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: "0.82rem",
                  color: "var(--text-secondary)",
                  cursor: "pointer",
                }}
              >
                <span>Normalizar Picos de Volumen (-0.5 dB)</span>
                <input
                  type="checkbox"
                  checked={audioOptions.normalizeVolume}
                  onChange={(e) =>
                    setAudioOptions((prev) => ({
                      ...prev,
                      normalizeVolume: e.target.checked,
                    }))
                  }
                />
              </label>

              {selectedItem && selectedItem.mediaType !== "audio" && (
                <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                  El archivo seleccionado es de tipo {selectedItem.mediaType}. Sube un audio o
                  genera una pista demo:
                </p>
              )}

              <button
                type="button"
                id="btn-run-audio-compression"
                className="primary-action-btn"
                disabled={
                  (selectedItem?.mediaType === "audio" && selectedItem.status === "processing") ||
                  isLoadingDemo
                }
                onClick={() => {
                  if (selectedItem?.mediaType === "audio") {
                    runItemProcessing(selectedItem, imgOptions, videoOptions, audioOptions);
                  } else {
                    handleLoadDemoAudio();
                  }
                }}
              >
                <Layers size={16} />
                <span>
                  {selectedItem?.mediaType === "audio"
                    ? "Convertir y Optimizar Audio"
                    : "Generar Audio Demo y Probar"}
                </span>
              </button>
            </div>
          )}

          {/* Sidebar AdSense Slot (300x250 Medium Rectangle right next to controls) */}
          <AdSlot
            slotId="202-INSPECTOR-RECTANGLE"
            formatLabel="300×250 MEDIUM RECTANGLE"
            positionName="Panel de Ajustes en Tiempo Real"
            rationale="Máximo RPM: el usuario permanece 45s-120s junto a este bloque mientras ajusta el slider de calidad, medidas en píxeles y compara el Antes/Después."
            minHeight={135}
          />
        </aside>
      </div>
    </div>
  );
}
