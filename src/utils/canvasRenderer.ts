import {
  EnvBadge,
  FaviconConfig,
  FONT_OPTIONS,
  GRADIENT_PRESETS,
} from '../types/favicon';

const imageCache = new Map<string, Promise<HTMLImageElement>>();

export function loadCachedImage(src: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      imageCache.delete(src);
      reject(new Error('Failed to decode image asset.'));
    };
    img.src = src;
  });

  imageCache.set(src, promise);
  return promise;
}

const ACCEPTED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/svg+xml',
]);

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB

export function validateAndReadImageFile(
  file: File
): Promise<{ dataUrl: string; name: string; isSvg: boolean }> {
  return new Promise((resolve, reject) => {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const isAllowedExt = ['png', 'jpg', 'jpeg', 'webp', 'svg'].includes(ext);
    if (!ACCEPTED_MIME_TYPES.has(file.type) && !isAllowedExt) {
      reject(new Error('Unsupported file format. Please upload PNG, JPG, WebP, or SVG.'));
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      reject(new Error('File exceeds 10 MB limit. Please choose a smaller image.'));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Unable to read image file.'));
        return;
      }
      const isSvg = file.type === 'image/svg+xml' || ext === 'svg';
      resolve({
        dataUrl: reader.result,
        name: file.name,
        isSvg,
      });
    };
    reader.onerror = () => reject(new Error('Failed to read file from disk.'));
    reader.readAsDataURL(file);
  });
}

function traceShapePath(
  ctx: CanvasRenderingContext2D,
  size: number,
  shape: FaviconConfig['shape'],
  borderRadiusPct: number
): void {
  ctx.beginPath();
  if (shape === 'circle') {
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.closePath();
    return;
  }

  if (shape === 'squircle') {
    const half = size / 2;
    const n = 4.6;
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const theta = (i / steps) * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const x = half + half * Math.sign(cosT) * Math.pow(Math.abs(cosT), 2 / n);
      const y = half + half * Math.sign(sinT) * Math.pow(Math.abs(sinT), 2 / n);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    return;
  }

  if (shape === 'rounded') {
    const r = Math.max(0, Math.min(size / 2, (borderRadiusPct / 100) * size));
    ctx.roundRect(0, 0, size, size, r);
    return;
  }

  // Square
  ctx.rect(0, 0, size, size);
}

function fillBackground(
  ctx: CanvasRenderingContext2D,
  size: number,
  config: FaviconConfig,
  simulateDarkMode: boolean
): void {
  if (config.bgMode === 'transparent') return;

  if (
    simulateDarkMode &&
    config.darkModeAdaptive &&
    config.darkModeStrategy === 'custom'
  ) {
    ctx.fillStyle = config.darkModeCustomBg;
    ctx.fillRect(0, 0, size, size);
    return;
  }

  if (config.bgMode === 'solid') {
    ctx.fillStyle = config.bgColor;
    ctx.fillRect(0, 0, size, size);
    return;
  }

  const preset =
    GRADIENT_PRESETS.find((g) => g.id === config.gradientId) ?? GRADIENT_PRESETS[0];

  if (preset.type === 'radial') {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size * 0.58
    );
    for (const stop of preset.stops) {
      grad.addColorStop(stop.offset, stop.color);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return;
  }

  const angle = ((preset.angle ?? 135) * Math.PI) / 180;
  const cx = size / 2;
  const cy = size / 2;
  const dx = Math.cos(angle) * (size / 2);
  const dy = Math.sin(angle) * (size / 2);
  const grad = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
  for (const stop of preset.stops) {
    grad.addColorStop(stop.offset, stop.color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
}

function drawEnvBadge(
  ctx: CanvasRenderingContext2D,
  size: number,
  badge: EnvBadge
): void {
  if (badge === 'none') return;

  const palette: Record<Exclude<EnvBadge, 'none'>, { bg: string; fg: string }> = {
    DEV: { bg: '#D1FE17', fg: '#1A1A1A' },
    STG: { bg: '#B4CDFF', fg: '#0F1113' },
    BETA: { bg: '#F59E0B', fg: '#1A1A1A' },
  };

  const { bg, fg } = palette[badge];

  // For ultra-small 16x16 sizes, render a crisp high-contrast corner dot/pill
  if (size <= 20) {
    const r = Math.max(2.5, size * 0.19);
    const cx = size - r - 0.5;
    const cy = size - r - 0.5;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#000000';
    ctx.stroke();
    ctx.restore();
    return;
  }

  const badgeW = badge === 'BETA' ? size * 0.44 : size * 0.38;
  const badgeH = size * 0.21;
  const margin = size * 0.03;
  const x = size - badgeW - margin;
  const y = size - badgeH - margin;
  const radius = badgeH / 2;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, badgeW, badgeH, radius);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = Math.max(1, size * 0.02);
  ctx.strokeStyle = '#000000';
  ctx.stroke();

  const fontSize = Math.max(6, Math.round(badgeH * 0.56));
  ctx.fillStyle = fg;
  ctx.font = `700 ${fontSize}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badge, x + badgeW / 2, y + badgeH / 2 + size * 0.005);
  ctx.restore();
}

export interface RenderOptions {
  size: number;
  simulateDarkMode?: boolean;
}

export async function renderFaviconToCanvas(
  canvas: HTMLCanvasElement,
  config: FaviconConfig,
  options: RenderOptions
): Promise<void> {
  const { size, simulateDarkMode = false } = options;
  if (canvas.width !== size || canvas.height !== size) {
    canvas.width = size;
    canvas.height = size;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const shouldInvert =
    simulateDarkMode &&
    config.darkModeAdaptive &&
    config.darkModeStrategy === 'invert';

  ctx.save();
  if (shouldInvert) {
    ctx.filter = 'invert(1) hue-rotate(180deg)';
  }

  // 1. Shape Mask
  ctx.save();
  traceShapePath(ctx, size, config.shape, config.borderRadius);
  ctx.clip();

  // 2. Background Fill
  fillBackground(ctx, size, config, simulateDarkMode);

  // 3. Transform & Foreground
  const padPx = (config.padding / 100) * size;
  const innerSize = Math.max(size * 0.1, size - padPx * 2);
  const cx = size / 2 + (config.offsetX / 100) * size;
  const cy = size / 2 + (config.offsetY / 100) * size;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((config.rotation * Math.PI) / 180);

  if (config.mode === 'image' && config.imageDataUrl) {
    try {
      const img = await loadCachedImage(config.imageDataUrl);
      const iw = img.naturalWidth || innerSize;
      const ih = img.naturalHeight || innerSize;
      const ratio = Math.min(innerSize / iw, innerSize / ih);
      const drawW = iw * ratio;
      const drawH = ih * ratio;
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    } catch {
      // Fallback: leave transparent foreground if decode fails
    }
  } else if (config.mode === 'text') {
    const displayText = (config.text || 'IF').slice(0, 3);
    const fontMeta =
      FONT_OPTIONS.find((f) => f.id === config.fontFamily) ?? FONT_OPTIONS[0];
    const pxFontSize = (config.fontSize / 100) * innerSize * 0.85;
    const fgColor =
      simulateDarkMode &&
      config.darkModeAdaptive &&
      config.darkModeStrategy === 'custom'
        ? config.darkModeCustomFg
        : config.textColor;

    ctx.fillStyle = fgColor;
    ctx.font = `${config.fontWeight} ${pxFontSize}px ${fontMeta.cssFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Apply letter spacing manually when non-zero for cross-browser canvas fidelity
    if (config.letterSpacing !== 0 && displayText.length > 1) {
      const spacingPx = (config.letterSpacing / 100) * pxFontSize;
      const chars = [...displayText];
      const widths = chars.map((ch) => ctx.measureText(ch).width);
      const totalWidth =
        widths.reduce((a, b) => a + b, 0) + spacingPx * (chars.length - 1);
      let cursorX = -totalWidth / 2;
      for (let i = 0; i < chars.length; i++) {
        const w = widths[i];
        ctx.fillText(chars[i], cursorX + w / 2, pxFontSize * 0.04);
        cursorX += w + spacingPx;
      }
    } else {
      ctx.fillText(displayText, 0, pxFontSize * 0.04);
    }
  } else if (config.mode === 'emoji') {
    const emojiChar = config.emoji || '⚡';
    const pxSize = innerSize * 0.82;
    ctx.font = `${pxSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emojiChar, 0, pxSize * 0.06);
  }

  ctx.restore();
  ctx.restore(); // end clip
  ctx.restore(); // end filter

  // 4. Environment badge is stamped crisp above mask
  drawEnvBadge(ctx, size, config.envBadge);
}

export async function renderConfigToPngBytes(
  config: FaviconConfig,
  size: number
): Promise<Uint8Array> {
  const canvas = document.createElement('canvas');
  await renderFaviconToCanvas(canvas, config, { size });
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error(`Failed to encode ${size}x${size} PNG.`));
    }, 'image/png');
  });
  const buf = await blob.arrayBuffer();
  return new Uint8Array(buf);
}
