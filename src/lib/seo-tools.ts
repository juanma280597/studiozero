import {
  AudioOutputFormat,
  ImageOutputFormat,
  ResizeMode,
  StudioMode,
  VideoOutputFormat,
  VideoPresetId,
} from "./processors/types";

export interface SeoToolConfig {
  slug: string;
  shortName: string;
  category: "Imagen" | "IA Fondos" | "Video" | "Audio";
  title: string;
  metaDescription: string;
  h1: string;
  subtitle: string;
  initialMode: StudioMode;
  initialImageFormat?: ImageOutputFormat;
  initialResizeMode?: ResizeMode;
  initialPresetId?: string;
  initialBgEnabled?: boolean;
  initialBgFill?: "transparent" | "solid" | "gradient";
  initialBgColor?: string;
  initialVideoPreset?: VideoPresetId;
  initialVideoFormat?: VideoOutputFormat;
  initialAudioFormat?: AudioOutputFormat;
  steps: Array<{ title: string; description: string }>;
  comparisonTitle: string;
  comparisonRows: Array<{
    metric: string;
    before: string;
    after: string;
    advantage: string;
  }>;
  faqs: Array<{ question: string; answer: string }>;
}

export const SEO_TOOLS: SeoToolConfig[] = [
  {
    slug: "webp-to-jpg",
    shortName: "WebP a JPG / PNG",
    category: "Imagen",
    title: "Convertir WebP a JPG y PNG Gratis en el Navegador | StudioZero",
    metaDescription:
      "Convierte imágenes WebP a JPG, PNG o AVIF al instante sin subir archivos a ningún servidor. Controla la calidad, el tamaño en píxeles y descarga por lotes en ZIP.",
    h1: "Conversor y Optimizador de WebP a JPG / PNG",
    subtitle:
      "Transforma archivos WebP a JPG o PNG universales (o comprime tus JPG a WebP de última generación) con previsualización Antes/Después en tiempo real.",
    initialMode: "image",
    initialImageFormat: "image/jpeg",
    steps: [
      {
        title: "1. Arrastra tus imágenes WebP, JPG o PNG",
        description:
          "Carga una imagen individual para usar la cortina interactiva Antes/Después, o suelta un lote completo de imágenes.",
      },
      {
        title: "2. Ajusta el formato de salida y la calidad",
        description:
          "Selecciona JPG (máxima compatibilidad), PNG (sin pérdida) o WebP/AVIF (máximo ahorro web) y calibra el porcentaje de compresión.",
      },
      {
        title: "3. Descarga al instante o en archivo ZIP",
        description:
          "Todo ocurre en el motor HTML5 Canvas de tu propio dispositivo con 0 segundos de espera en cola de servidor.",
      },
    ],
    comparisonTitle: "Comparativa Técnica: WebP vs. JPEG Estándar",
    comparisonRows: [
      {
        metric: "Peso medio (Foto 1920×1080)",
        before: "JPEG (Calidad 85): ~420 KB",
        after: "WebP (Calidad 82): ~165 KB",
        advantage: "Hasta 60% menos peso con nitidez idéntica",
      },
      {
        metric: "Compatibilidad con software antiguo",
        before: "WebP: Limitado en editores legacy",
        after: "JPG: 100% universal en cualquier sistema",
        advantage: "Ideal para imprenta, Office y portales gubernamentales",
      },
      {
        metric: "Soporte de Transparencia (Canal Alfa)",
        before: "JPG: No soporta transparencia",
        after: "WebP / PNG: Canal alfa de 8 bits completo",
        advantage: "Bordes limpios sobre cualquier color de web",
      },
    ],
    faqs: [
      {
        question: "¿Mis imágenes se suben a algún servidor al convertir de WebP a JPG?",
        answer:
          "No. StudioZero procesa el 100% de las imágenes localmente dentro de la memoria RAM de tu navegador utilizando la API nativa HTML5 Canvas. Tus fotos privadas o de clientes nunca abandonan tu dispositivo.",
      },
      {
        question: "¿Pierdo calidad al convertir un archivo WebP a JPG?",
        answer:
          "Con nuestro deslizador de calidad en tiempo real puedes fijar la compresión al 92%-95% e inspeccionar con zoom y cortina Antes/Después que no exista ningún artefacto visual.",
      },
      {
        question: "¿Puedo convertir decenas de archivos WebP al mismo tiempo?",
        answer:
          "Sí. Puedes arrastrar múltiples archivos simultáneamente, aplicar el mismo formato o escala a toda la cola y descargarlos juntos en un paquete .ZIP con un solo clic.",
      },
    ],
  },
  {
    slug: "heic-to-jpg",
    shortName: "HEIC de iPhone a JPG",
    category: "Imagen",
    title: "Convertir HEIC a JPG, PNG y WebP Online sin Subir Archivos | StudioZero",
    metaDescription:
      "Convierte fotos HEIC/HEIF de iPhone y iPad a JPG, PNG o WebP directamente en tu navegador. Privacidad 100% local, conversión por lotes y cambio de tamaño.",
    h1: "Conversor de Fotos HEIC (iPhone) a JPG y WebP",
    subtitle:
      "Decodifica archivos .HEIC y .HEIF de Apple directamente en tu navegador usando WebAssembly sin exponer tus fotografías personales en la nube.",
    initialMode: "image",
    initialImageFormat: "image/jpeg",
    steps: [
      {
        title: "1. Selecciona tus fotos .HEIC o .HEIF de iPhone",
        description:
          "Nuestro decodificador local heic2any interpreta el contenedor HEVC de Apple directamente en tu navegador.",
      },
      {
        title: "2. Elige salida JPG, PNG o WebP y redimensiona",
        description:
          "Convierte a JPG universal para subir a trámites o Windows, o pásalas directamente a WebP listas para tu tienda online.",
      },
      {
        title: "3. Exportación instantánea individual o por lotes",
        description:
          "Descarga tus fotografías convertidas con nombres limpios y el porcentaje exacto de ahorro de espacio.",
      },
    ],
    comparisonTitle: "Comparativa: Contenedor Apple HEIC vs. JPG / WebP",
    comparisonRows: [
      {
        metric: "Apertura en Windows y formularios web",
        before: "HEIC: Bloqueado en la mayoría de portales web",
        after: "JPG / WebP: Soportado en el 100% de navegadores y PCs",
        advantage: "Cero errores al adjuntar fotos en formularios o CMS",
      },
      {
        metric: "Privacidad de fotos personales",
        before: "Conversores tradicionales: Suben tus fotos a la nube",
        after: "StudioZero: Decodificación 100% en tu navegador",
        advantage: "Seguridad total para documentos e imágenes sensibles",
      },
    ],
    faqs: [
      {
        question: "¿Por qué mi iPhone guarda las fotos en formato HEIC?",
        answer:
          "Desde iOS 11, Apple utiliza el formato High Efficiency Image Container (HEIC) para ocupar menos espacio en el teléfono, pero muchos sitios web, plataformas de comercio electrónico y PCs con Windows requieren JPG, PNG o WebP.",
      },
      {
        question: "¿Cómo funciona la conversión HEIC sin servidor?",
        answer:
          "Empleamos una compilación en JavaScript/WebAssembly de libheif (heic2any) que transforma el contenedor de Apple en un lienzo de píxeles dentro de tu propio navegador.",
      },
    ],
  },
  {
    slug: "avif-to-png",
    shortName: "AVIF a PNG / WebP",
    category: "Imagen",
    title: "Convertir AVIF a PNG, JPG o WebP en el Navegador | StudioZero",
    metaDescription:
      "Convierte imágenes AVIF de última generación a PNG transparente, JPG o WebP. O comprime tus imágenes pesadas a formato AVIF/WebP para mejorar tu Core Web Vitals.",
    h1: "Conversor de Imágenes AVIF a PNG, JPG y WebP",
    subtitle:
      "Pasa de AVIF a formatos compatibles con cualquier editor de diseño (PNG/JPG), o genera archivos AVIF/WebP ultraligeros para acelerar la carga de tu web.",
    initialMode: "image",
    initialImageFormat: "image/png",
    steps: [
      {
        title: "1. Sube tu archivo AVIF, PNG o JPG",
        description:
          "Previsualiza al instante la imagen con soporte completo para canales de transparencia sobre cuadrícula de estudio.",
      },
      {
        title: "2. Selecciona PNG sin pérdida o compresión WebP/AVIF",
        description:
          "Compara en vivo el peso en kilobytes antes de exportar tu archivo definitivo.",
      },
      {
        title: "3. Descarga inmediata sin marcas de agua",
        description:
          "Sin límites artificiales de cantidad de archivos ni registros obligatorios.",
      },
    ],
    comparisonTitle: "Formatos Modernos para Core Web Vitals (LCP)",
    comparisonRows: [
      {
        metric: "Compresión con transparencia",
        before: "PNG-24: 850 KB",
        after: "WebP / AVIF: ~110 KB",
        advantage: "Mejora directa en la puntuación de Google PageSpeed Insights",
      },
      {
        metric: "Edición en Photoshop / Canva / Figma",
        before: "AVIF: A veces requiere plugins adicionales",
        after: "PNG: Importación directa sin pérdida de canal alfa",
        advantage: "Flujo de trabajo fluido para diseñadores y agencias",
      },
    ],
    faqs: [
      {
        question: "¿Se mantiene el fondo transparente al convertir AVIF a PNG?",
        answer:
          "Sí, el canal alfa original se preserva íntegramente al exportar tanto a PNG como a WebP.",
      },
    ],
  },
  {
    slug: "resize-image",
    shortName: "Redimensionar y Escalar",
    category: "Imagen",
    title: "Cambiar Tamaño y Escala de Imágenes a Medida (Píxeles, % y Redes) | StudioZero",
    metaDescription:
      "Cambia el tamaño, escala en porcentaje y formato de tus imágenes con medidas personalizables o presets para Shopify, Instagram, TikTok y YouTube.",
    h1: "Cambiar Tamaño, Escala y Formato de Imágenes a Medida",
    subtitle:
      "Ajusta dimensiones exactas en píxeles, escala por porcentaje (25%, 50%, 75%, 200%) o aplica plantillas oficiales de Instagram, YouTube, TikTok y Shopify.",
    initialMode: "image",
    initialImageFormat: "image/webp",
    initialResizeMode: "preset",
    initialPresetId: "ig-post",
    steps: [
      {
        title: "1. Elige modo Píxeles, Escala (%) o Preset de Plataforma",
        description:
          "Bloquea o desbloquea la proporción original según necesites un encuadre libre o exacto.",
      },
      {
        title: "2. Define el modo de encaje (Encajar, Cubrir o Estirar)",
        description:
          "Centra automáticamente tu foto con recorte inteligente (Cover) o añade márgenes limpios del color que prefieras (Contain).",
      },
      {
        title: "3. Exporta al formato y peso exactos",
        description:
          "Combina el redimensionado con la compresión WebP/JPG en un solo paso.",
      },
    ],
    comparisonTitle: "Medidas Oficiales Recomendadas para Redes y E-commerce",
    comparisonRows: [
      {
        metric: "Shopify / Amazon Producto",
        before: "Foto cruda de cámara: 6000×4000 px (9.5 MB)",
        after: "Preset 2048×2048 px WebP (~180 KB)",
        advantage: "Zoom cristalino en tienda con carga instantánea en móvil",
      },
      {
        metric: "Instagram / TikTok Story & Reel",
        before: "Horizontal 16:9 con bordes mal cortados",
        after: "Preset 1080×1920 px (9:16 exacto)",
        advantage: "Ocupa el 100% de la pantalla vertical sin pérdida de calidad",
      },
    ],
    faqs: [
      {
        question: "¿Qué diferencia hay entre Encajar (Contain) y Cubrir (Cover)?",
        answer:
          "Encajar muestra el 100% de tu imagen dentro de las nuevas medidas rellenando el espacio sobrante con transparencia o color sólido. Cubrir llena todo el lienzo recortando suavemente los extremos sobrantes desde el centro.",
      },
    ],
  },
  {
    slug: "remove-bg",
    shortName: "Quitar Fondo con IA",
    category: "IA Fondos",
    title: "Quitar Fondo de Imágenes con IA Gratis en el Navegador | StudioZero",
    metaDescription:
      "Elimina el fondo de fotos de productos, retratos y logos 100% en tu navegador con IA local. Descarga en PNG/WebP transparente o cambia el fondo al instante.",
    h1: "Quitar Fondo de Imágenes con IA Local (100% Privado)",
    subtitle:
      "Recorta objetos, zapatillas, productos y retratos directamente en tu navegador sin pagar créditos por imagen. Incluye editor de fondos y sombra de estudio.",
    initialMode: "remove-bg",
    initialImageFormat: "image/png",
    initialBgEnabled: true,
    initialBgFill: "transparent",
    steps: [
      {
        title: "1. Carga tu foto o prueba con nuestra Zapatilla Demo",
        description:
          "El motor de segmentación analiza los bordes del sujeto directamente en tu navegador.",
      },
      {
        title: "2. Deja el fondo transparente o cámbialo con 1 clic",
        description:
          "Aplica fondo blanco puro de e-commerce, degradados editoriales o activa la sombra de apoyo realista.",
      },
      {
        title: "3. Encadena con redimensionado y descarga en PNG o WebP",
        description:
          "Exporta tu recorte listo para usar en banners, miniaturas de YouTube o catálogos.",
      },
    ],
    comparisonTitle: "Recorte de Fondo Local en Navegador vs. APIs de Pago por Crédito",
    comparisonRows: [
      {
        metric: "Costo por cada 1,000 imágenes",
        before: "APIs tradicionales: $90 a $199 USD",
        after: "StudioZero: $0.00 (ejecutado en tu GPU/CPU local)",
        advantage: "Ilimitado y sin suscripciones obligatorias",
      },
      {
        metric: "Encadenamiento de herramientas",
        before: "Descargar PNG -> Abrir otra web para redimensionar -> Otra para WebP",
        after: "Todo en el mismo lienzo en un solo paso",
        advantage: "Ahorra hasta 4 minutos por cada ficha de producto",
      },
    ],
    faqs: [
      {
        question: "¿Por qué quitar el fondo aquí es gratis y sin límite de créditos?",
        answer:
          "Porque no alquilamos servidores GPU costosos por cada foto que subes: el modelo de segmentación se ejecuta en tu propio navegador web usando WebAssembly y HTML5 Canvas.",
      },
    ],
  },
  {
    slug: "fondo-blanco-ecommerce",
    shortName: "Fondo Blanco Shopify/Amazon",
    category: "IA Fondos",
    title: "Poner Fondo Blanco a Fotos de Productos (Amazon, Shopify, MercadoLibre) | StudioZero",
    metaDescription:
      "Quita el fondo original de tus fotos de producto y coloca fondo blanco puro (#FFFFFF) con sombra de estudio y tamaño 2048x2048 o 1200x1200 listo para vender.",
    h1: "Generador de Fotos de Producto con Fondo Blanco (#FFFFFF)",
    subtitle:
      "Cumple al 100% las normativas de imagen principal de Amazon, MercadoLibre y Shopify: recorte automático + fondo blanco puro + sombra de contacto + cuadrado 1:1.",
    initialMode: "remove-bg",
    initialImageFormat: "image/webp",
    initialResizeMode: "preset",
    initialPresetId: "shopify-product",
    initialBgEnabled: true,
    initialBgFill: "solid",
    initialBgColor: "#FFFFFF",
    steps: [
      {
        title: "1. Sube la foto de tu producto",
        description:
          "Incluso si tomaste la foto sobre una mesa o pared gris, el motor aísla el producto automáticamente.",
      },
      {
        title: "2. Fondo blanco puro (#FFFFFF) + Sombra de estudio preactivados",
        description:
          "Esta ruta configura automáticamente el lienzo cuadrado con fondo blanco RGB(255,255,255) y sombra suave inferior.",
      },
      {
        title: "3. Exporta a 2048×2048 px o 1200×1200 px en WebP/JPG",
        description:
          "Tus fichas de producto lucirán como fotografiadas en caja de luz profesional.",
      },
    ],
    comparisonTitle: "Requisitos Oficiales de Marketplaces",
    comparisonRows: [
      {
        metric: "Amazon & MercadoLibre (Imagen Principal)",
        before: "Rechazo de publicación por fondo gris o crema",
        after: "Blanco puro hexadecimal #FFFFFF garantizado",
        advantage: "Aprobación inmediata en el catálogo del marketplace",
      },
    ],
    faqs: [
      {
        question: "¿El color blanco generado es realmente RGB(255, 255, 255)?",
        answer:
          "Sí. El lienzo se rellena matemáticamente con #FFFFFF antes de posicionar el recorte del producto, cumpliendo la validación automática de Amazon Seller Central y MercadoLibre.",
      },
    ],
  },
  {
    slug: "compress-video",
    shortName: "Comprimir Video (WhatsApp/Web)",
    category: "Video",
    title: "Comprimir Video MP4 y WebM para WhatsApp, Discord y Web | StudioZero",
    metaDescription:
      "Reduce el peso de tus videos MP4, WebM y MOV directamente en el navegador con @ffmpeg/wasm. Presets para WhatsApp (<16MB), Discord (<10MB), TikTok y Web.",
    h1: "Compresor de Video para Redes Sociales, WhatsApp y Web",
    subtitle:
      "Comprime clips de video sin subir gigabytes a la nube: ajusta el factor de calidad CRF, cambia la resolución (1080p, 720p, 480p), recorta segundos y silencia el audio.",
    initialMode: "video",
    initialVideoPreset: "whatsapp",
    initialVideoFormat: "mp4",
    steps: [
      {
        title: "1. Selecciona tu video o genera nuestro Clip Demo HD",
        description:
          "El archivo se lee directamente desde tu disco local sin tiempos de subida.",
      },
      {
        title: "2. Elige un preset (WhatsApp, Discord, Web) o ajusta CRF y Resolución",
        description:
          "También puedes recortar el inicio/fin del clip o quitar el audio si va a ser un video de fondo para tu web.",
      },
      {
        title: "3. Previsualiza el video resultante y comprueba los MB ahorrados",
        description:
          "Descarga el clip optimizado listo para compartir o incrustar en tu landing page.",
      },
    ],
    comparisonTitle: "Impacto de la Compresión de Video por Escenario",
    comparisonRows: [
      {
        metric: "Video de fondo para Hero Web (6 seg)",
        before: "MP4 original 1080p con audio: 14.2 MB",
        after: "720p CRF 28 sin audio (Mute): 1.1 MB",
        advantage: "88% menos ancho de banda y reproducción instantánea en 4G",
      },
      {
        metric: "Envío por Discord / WhatsApp",
        before: "Error: 'El archivo supera el límite permitido'",
        after: "Preset Discord/WhatsApp optimizado",
        advantage: "Pasa siempre bajo el límite sin pixelar el contenido",
      },
    ],
    faqs: [
      {
        question: "¿Qué significa el control CRF en la compresión de video?",
        answer:
          "Constant Rate Factor (CRF) es la escala de calidad perceptual: valores cercanos a 20 mantienen calidad casi idéntica al original, 26 es el equilibrio ideal para web y 32 logra la máxima reducción de megabytes.",
      },
    ],
  },
  {
    slug: "video-to-gif",
    shortName: "Video a GIF Animado",
    category: "Video",
    title: "Convertir Video MP4/WebM a GIF o Clip Ligero en el Navegador | StudioZero",
    metaDescription:
      "Recorta cualquier fragmento de un video MP4 o WebM y conviértelo en un GIF o animación web ultraligera sin marcas de agua.",
    h1: "Convertidor de Clips de Video a GIF y Animación Web",
    subtitle:
      "Recorta los mejores segundos de tu video, ajusta la escala a 480p o 720p y genera animaciones ligeras para documentación de software, GitHub o redes.",
    initialMode: "video",
    initialVideoPreset: "video-to-gif",
    initialVideoFormat: "gif",
    steps: [
      {
        title: "1. Carga tu grabación de pantalla o video",
        description: "Ideal para demostraciones de producto, tutoriales y reacciones.",
      },
      {
        title: "2. Define el segundo de inicio y fin (Trim)",
        description: "Quédate solo con la acción clave para mantener el peso en pocos kilobytes.",
      },
      {
        title: "3. Descarga tu animación lista para insertar",
        description: "Sin marcas de agua ni logotipos impuestos sobre tu contenido.",
      },
    ],
    comparisonTitle: "Recomendaciones para Animaciones en Documentación y Emails",
    comparisonRows: [
      {
        metric: "Duración óptima",
        before: "Clip de 25 segundos sin recortar (>20 MB)",
        after: "Bucle recortado de 3 a 5 segundos (480p)",
        advantage: "Carga inmediata en correos electrónicos y READMEs",
      },
    ],
    faqs: [
      {
        question: "¿Añade StudioZero alguna marca de agua a los GIFs o videos?",
        answer:
          "Jamás. Todos los archivos generados son 100% limpios y libres para uso personal o comercial.",
      },
    ],
  },
  {
    slug: "mp4-to-mp3",
    shortName: "Extraer Audio MP3 de Video",
    category: "Audio",
    title: "Convertir MP4 a MP3 y Extraer Audio de Videos en el Navegador | StudioZero",
    metaDescription:
      "Extrae la pista de audio de cualquier video MP4, MOV o WebM y guárdala en MP3 o WAV con el bitrate que elijas, 100% en tu navegador.",
    h1: "Extractor de Audio: Convertir Video MP4 a MP3 / WAV",
    subtitle:
      "Separa el audio de entrevistas, clases grabadas, conferencias o reels y descárgalo como archivo de audio ligero con normalización de volumen.",
    initialMode: "video",
    initialVideoPreset: "extract-mp3",
    initialVideoFormat: "mp3",
    steps: [
      {
        title: "1. Suelta tu archivo de video MP4, WebM o MOV",
        description: "No necesitas subir el video completo a internet; se lee localmente.",
      },
      {
        title: "2. Recorta opcionalmente los segundos que te interesan",
        description: "Extrae toda la pista sonora o únicamente un fragmento específico.",
      },
      {
        title: "3. Descarga el archivo de audio limpio",
        description: "Ideal para podcasts, transcripciones con IA o reproductores móviles.",
      },
    ],
    comparisonTitle: "Ahorro de Almacenamiento al Extraer Solo la Voz",
    comparisonRows: [
      {
        metric: "Grabación de reunión o clase de 30 min",
        before: "Video MP4 1080p: ~480 MB",
        after: "Audio extraído optimizado: ~14 MB",
        advantage: "97% de ahorro de espacio conservando toda la conversación",
      },
    ],
    faqs: [
      {
        question: "¿Puedo extraer audio de videos grabados con mi móvil?",
        answer:
          "Sí, soporta grabaciones estándar en MP4 y WebM directamente desde tu dispositivo.",
      },
    ],
  },
  {
    slug: "compress-audio",
    shortName: "Comprimir y Convertir Audio",
    category: "Audio",
    title: "Comprimir y Convertir Audio MP3, WAV, OGG y AAC Online | StudioZero",
    metaDescription:
      "Reduce el tamaño de archivos de audio WAV y MP3, cambia el bitrate (64k, 128k, 192k, 320k), recorta silencios y normaliza el volumen en tu navegador.",
    h1: "Optimizador y Conversor de Audio (MP3, WAV, OGG, AAC)",
    subtitle:
      "Comprime grabaciones de voz, podcasts o efectos de sonido para web y videojuegos con ajuste de bitrate, recorte de tiempo y normalización automática de picos.",
    initialMode: "audio",
    initialAudioFormat: "mp3",
    steps: [
      {
        title: "1. Carga tu archivo de audio o prueba con nuestro Audio Demo",
        description: "Compatible con WAV sin comprimir, MP3, OGG, M4A y AAC.",
      },
      {
        title: "2. Elige el Bitrate según tu uso (64k Voz, 128k Web, 320k Estudio)",
        description: "Activa la normalización de volumen para nivelar grabaciones bajas.",
      },
      {
        title: "3. Escucha el resultado en el reproductor integrado y descarga",
        description: "Compara el tamaño original frente al archivo optimizado antes de guardar.",
      },
    ],
    comparisonTitle: "Guía de Bitrates Recomendados para Audio Digital",
    comparisonRows: [
      {
        metric: "Notas de voz, entrevistas y transcripción IA",
        before: "WAV PCM 44.1kHz Estéreo: ~10.5 MB por minuto",
        after: "64 kbps Optimizado: ~0.48 MB por minuto",
        advantage: "Reducción de más del 90% del peso manteniendo claridad vocal",
      },
      {
        metric: "Podcasts y efectos de sonido para Web",
        before: "Archivo maestro pesado",
        after: "128 kbps / 192 kbps con volumen normalizado",
        advantage: "Carga instantánea en reproductores web sin saturación",
      },
    ],
    faqs: [
      {
        question: "¿Para qué sirve la opción de Normalizar Volumen?",
        answer:
          "Analiza el pico máximo de amplitud de tu grabación y ajusta la ganancia automáticamente para que el audio se escuche claro y potente sin llegar a distorsionar (clipping).",
      },
    ],
  },
];

export function getSeoToolBySlug(slug: string): SeoToolConfig | undefined {
  return SEO_TOOLS.find((t) => t.slug === slug);
}
