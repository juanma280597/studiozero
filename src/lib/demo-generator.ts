/**
 * Generates or fetches instant demonstration media files so the user can test
 * Image Optimization, AI Background Removal, Video Compression, and Audio Conversion
 * with a single click without needing local test files on hand.
 */

export async function loadDemoProductImage(): Promise<File> {
  const response = await fetch("/samples/demo-sneaker.jpg");
  if (!response.ok) {
    throw new Error("No se pudo cargar la imagen de demostración.");
  }
  const blob = await response.blob();
  return new File([blob], "zapatilla-titanio-studio.jpg", { type: "image/jpeg" });
}

export async function generateDemoVideoClip(): Promise<File> {
  const width = 1280;
  const height = 720;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  const stream = canvas.captureStream(30);
  const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
    ? "video/webm;codecs=vp9"
    : MediaRecorder.isTypeSupported("video/webm")
    ? "video/webm"
    : "video/mp4";

  // Intentionally record at high bitrate (6.5 Mbps) so compression savings are clearly measurable
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 6500000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  recorder.start(80);

  const totalFrames = 60; // ~2.0 seconds at 30fps
  for (let f = 0; f < totalFrames; f++) {
    const t = f / totalFrames;
    // Studio gradient background
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "#111318");
    grad.addColorStop(1, "#1F242D");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Animated geometric studio rings & motion graphic bar
    const cx = width * (0.28 + 0.44 * Math.sin(t * Math.PI));
    const cy = height * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 150, 0, Math.PI * 2);
    ctx.fillStyle = "#FF5A1F";
    ctx.fill();

    ctx.lineWidth = 8;
    ctx.strokeStyle = "#10B981";
    ctx.strokeRect(width * 0.12, height * 0.15, width * 0.76, height * 0.7);

    // Telemetry overlay text
    ctx.fillStyle = "#F8FAFC";
    ctx.font = "bold 44px system-ui, sans-serif";
    ctx.fillText("STUDIOZERO HD 720P TEST CLIP", width * 0.16, height * 0.34);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "28px monospace";
    ctx.fillText(
      `FRAME ${String(f + 1).padStart(2, "0")}/${totalFrames}  •  BITRATE 6.5 MBPS  •  1280x720`,
      width * 0.16,
      height * 0.44
    );
    ctx.restore();

    await new Promise((r) => setTimeout(r, 22));
  }

  const blob: Blob = await new Promise((resolve) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: mimeType.split(";")[0] }));
    };
    recorder.stop();
  });

  const ext = mimeType.includes("mp4") ? "mp4" : "webm";
  return new File([blob], `promo-redes-sociales-1280x720.${ext}`, {
    type: blob.type,
  });
}

export async function generateDemoAudioClip(): Promise<File> {
  const sampleRate = 44100;
  const durationSeconds = 4;
  const numChannels = 2;
  const numFrames = sampleRate * durationSeconds;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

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
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  // Synthesize a warm studio chord progression (A minor 9th arpeggio)
  const notes = [220.0, 261.63, 329.63, 392.0, 493.88];
  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    const t = i / sampleRate;
    const noteIdx = Math.floor(t * 2.5) % notes.length;
    const freq = notes[noteIdx];
    const env = Math.exp(-((t * 2.5) % 1) * 3.2);
    const lSample =
      (Math.sin(2 * Math.PI * freq * t) * 0.55 +
        Math.sin(2 * Math.PI * (freq * 0.5) * t) * 0.25) *
      env;
    const rSample =
      (Math.sin(2 * Math.PI * (freq * 1.003) * t) * 0.55 +
        Math.cos(2 * Math.PI * (freq * 0.5) * t) * 0.25) *
      env;

    view.setInt16(offset, Math.max(-1, Math.min(1, lSample)) * 0x7fff, true);
    view.setInt16(offset + 2, Math.max(-1, Math.min(1, rSample)) * 0x7fff, true);
    offset += 4;
  }

  const blob = new Blob([buffer], { type: "audio/wav" });
  return new File([blob], "podcast-intro-master-44khz.wav", { type: "audio/wav" });
}
