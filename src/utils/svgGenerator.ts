import {
  FaviconConfig,
  FONT_OPTIONS,
  GRADIENT_PRESETS,
} from '../types/favicon';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Computes an Apple-style superellipse squircle SVG path inside a 100x100 viewBox.
 */
export function getSquircleSvgPath(size = 100): string {
  const half = size / 2;
  const r = half;
  const points: string[] = [];
  const steps = 64;
  const n = 4.6; // Apple-like superellipse exponent

  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const x = half + r * Math.sign(cosT) * Math.pow(Math.abs(cosT), 2 / n);
    const y = half + r * Math.sign(sinT) * Math.pow(Math.abs(sinT), 2 / n);
    points.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`);
  }
  points.push('Z');
  return points.join(' ');
}

function buildClipPathElement(config: FaviconConfig, clipId: string): string {
  switch (config.shape) {
    case 'circle':
      return `<clipPath id="${clipId}"><circle cx="50" cy="50" r="50" /></clipPath>`;
    case 'rounded': {
      const rx = Math.max(0, Math.min(50, config.borderRadius));
      return `<clipPath id="${clipId}"><rect x="0" y="0" width="100" height="100" rx="${rx}" ry="${rx}" /></clipPath>`;
    }
    case 'squircle':
      return `<clipPath id="${clipId}"><path d="${getSquircleSvgPath(100)}" /></clipPath>`;
    case 'square':
    default:
      return `<clipPath id="${clipId}"><rect x="0" y="0" width="100" height="100" /></clipPath>`;
  }
}

function buildBackgroundDefsAndFill(
  config: FaviconConfig,
  gradId: string
): { defs: string; rect: string } {
  if (config.bgMode === 'transparent') {
    return { defs: '', rect: '' };
  }

  if (config.bgMode === 'solid') {
    return {
      defs: '',
      rect: `<rect class="if-bg" x="0" y="0" width="100" height="100" fill="${escapeXml(config.bgColor)}" />`,
    };
  }

  const preset = GRADIENT_PRESETS.find((g) => g.id === config.gradientId) ?? GRADIENT_PRESETS[0];
  const stopsXml = preset.stops
    .map((s) => `<stop offset="${Math.round(s.offset * 100)}%" stop-color="${s.color}" />`)
    .join('');

  if (preset.type === 'radial') {
    return {
      defs: `<radialGradient id="${gradId}" cx="50%" cy="50%" r="55%">${stopsXml}</radialGradient>`,
      rect: `<rect class="if-bg" x="0" y="0" width="100" height="100" fill="url(#${gradId})" />`,
    };
  }

  const angle = ((preset.angle ?? 135) * Math.PI) / 180;
  const x1 = (50 - Math.cos(angle) * 50).toFixed(1);
  const y1 = (50 - Math.sin(angle) * 50).toFixed(1);
  const x2 = (50 + Math.cos(angle) * 50).toFixed(1);
  const y2 = (50 + Math.sin(angle) * 50).toFixed(1);

  return {
    defs: `<linearGradient id="${gradId}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%">${stopsXml}</linearGradient>`,
    rect: `<rect class="if-bg" x="0" y="0" width="100" height="100" fill="url(#${gradId})" />`,
  };
}

function buildEnvBadgeSvg(envBadge: FaviconConfig['envBadge']): string {
  if (envBadge === 'none') return '';

  const palette: Record<Exclude<FaviconConfig['envBadge'], 'none'>, { bg: string; fg: string }> = {
    DEV: { bg: '#D1FE17', fg: '#1A1A1A' },
    STG: { bg: '#B4CDFF', fg: '#0F1113' },
    BETA: { bg: '#F59E0B', fg: '#1A1A1A' },
  };
  const { bg, fg } = palette[envBadge];
  const width = envBadge === 'BETA' ? 42 : 36;
  const x = 100 - width - 3;
  const y = 76;

  return `
  <g class="if-badge">
    <rect x="${x}" y="${y}" width="${width}" height="21" rx="10.5" fill="${bg}" stroke="#000000" stroke-width="2" />
    <text x="${x + width / 2}" y="${y + 14.5}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="${fg}">${envBadge}</text>
  </g>`;
}

export function generateFaviconSvg(config: FaviconConfig): string {
  const clipId = 'if-clip';
  const gradId = 'if-grad';
  const clipDef = buildClipPathElement(config, clipId);
  const { defs: bgDefs, rect: bgRect } = buildBackgroundDefsAndFill(config, gradId);

  const scale = Math.max(0.1, (100 - config.padding * 2) / 100);
  const cx = 50 + config.offsetX;
  const cy = 50 + config.offsetY;
  const transformAttr = `translate(${cx.toFixed(2)}, ${cy.toFixed(2)}) rotate(${config.rotation}) scale(${scale.toFixed(4)}) translate(-50, -50)`;

  let foregroundSvg = '';

  if (config.mode === 'text') {
    const fontMeta = FONT_OPTIONS.find((f) => f.id === config.fontFamily) ?? FONT_OPTIONS[0];
    const displayText = (config.text || 'IF').slice(0, 3);
    const fontSize = Math.round(config.fontSize * 0.85);
    const letterSpacingEm = (config.letterSpacing / 100).toFixed(2);
    foregroundSvg = `<text class="if-fg-text" x="50" y="52" text-anchor="middle" dominant-baseline="central" font-family="${escapeXml(fontMeta.cssFamily)}" font-weight="${config.fontWeight}" font-size="${fontSize}" letter-spacing="${letterSpacingEm}em" fill="${escapeXml(config.textColor)}">${escapeXml(displayText)}</text>`;
  } else if (config.mode === 'emoji') {
    const emojiChar = config.emoji || '⚡';
    foregroundSvg = `<text x="50" y="53" text-anchor="middle" dominant-baseline="central" font-size="72" font-family="'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif">${escapeXml(emojiChar)}</text>`;
  } else if (config.imageDataUrl) {
    foregroundSvg = `<image class="if-fg-image" href="${escapeXml(config.imageDataUrl)}" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid meet" />`;
  }

  let darkModeStyle = '';
  if (config.darkModeAdaptive) {
    if (config.darkModeStrategy === 'invert') {
      darkModeStyle = `
  <style>
    @media (prefers-color-scheme: dark) {
      .if-root { filter: invert(1) hue-rotate(180deg); }
    }
  </style>`;
    } else {
      const customBg = escapeXml(config.darkModeCustomBg);
      const customFg = escapeXml(config.darkModeCustomFg);
      darkModeStyle = `
  <style>
    @media (prefers-color-scheme: dark) {
      .if-bg { fill: ${customBg} !important; }
      .if-fg-text { fill: ${customFg} !important; }
    }
  </style>`;
    }
  }

  const badgeSvg = buildEnvBadgeSvg(config.envBadge);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">${darkModeStyle}
  <defs>
    ${clipDef}
    ${bgDefs}
  </defs>
  <g class="if-root">
    <g clip-path="url(#${clipId})">
      ${bgRect}
      <g transform="${transformAttr}">
        ${foregroundSvg}
      </g>
    </g>
    ${badgeSvg}
  </g>
</svg>
`;
}
