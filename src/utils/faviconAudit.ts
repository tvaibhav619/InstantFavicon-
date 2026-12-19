export type AuditStatus = 'pass' | 'warn' | 'fail';

export interface ParsedHtmlHead {
  title: string;
  themeColor: string | null;
  manifestHref: string | null;
  links: {
    rel: string;
    href: string;
    sizes: string | null;
    type: string | null;
  }[];
}

export interface InspectedIconAsset {
  url: string;
  rel: string;
  declaredSizes: string | null;
  ok: boolean;
  status: number;
  contentType: string | null;
  byteLength: number;
  format: 'ico' | 'svg' | 'png' | 'webp' | 'jpeg' | 'gif' | 'unknown';
  dimensions: { width: number; height: number }[];
  hasDarkModeCss?: boolean;
  previewDataUrl?: string;
}

export interface AuditCheckItem {
  id: string;
  category: 'Desktop & Browser' | 'Dark Mode & SVG' | 'Apple iOS' | 'Android & PWA' | 'Google Search';
  title: string;
  status: AuditStatus;
  detail: string;
  improvement: string | null;
}

export interface ManifestAuditResult {
  found: boolean;
  url: string | null;
  validJson: boolean;
  name: string | null;
  shortName: string | null;
  themeColor: string | null;
  backgroundColor: string | null;
  has192: boolean;
  has512: boolean;
  hasMaskable: boolean;
}

export interface FaviconAuditReport {
  submittedUrl: string;
  finalUrl: string;
  pageTitle: string;
  themeColor: string | null;
  checkedAt: string;
  passedCount: number;
  totalCount: number;
  checks: AuditCheckItem[];
  assets: InspectedIconAsset[];
  manifest: ManifestAuditResult;
  primaryPreviewDataUrl: string | null;
  primarySvgOrPngDataUrl: string | null;
}

const IPV4_REGEX = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

export function isPrivateOrReservedIp(ip: string): boolean {
  const normalized = ip.trim().toLowerCase();
  if (!normalized) return true;

  // Handle IPv4-mapped IPv6 addresses like ::ffff:127.0.0.1
  if (normalized.startsWith('::ffff:')) {
    const mappedV4 = normalized.slice(7);
    if (IPV4_REGEX.test(mappedV4)) {
      return isPrivateOrReservedIp(mappedV4);
    }
  }

  const v4Match = normalized.match(IPV4_REGEX);
  if (v4Match) {
    const a = Number(v4Match[1]);
    const b = Number(v4Match[2]);
    const c = Number(v4Match[3]);
    const d = Number(v4Match[4]);
    if ([a, b, c, d].some((n) => n < 0 || n > 255)) return true;

    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 0 && c === 0) return true; // 192.0.0.0/24
    if (a === 192 && b === 0 && c === 2) return true; // TEST-NET-1
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15
    if (a >= 224) return true; // Multicast & reserved
    return false;
  }

  // IPv6 reserved ranges
  if (
    normalized === '::' ||
    normalized === '::1' ||
    normalized.startsWith('fe80:') ||
    normalized.startsWith('fe9') ||
    normalized.startsWith('fea') ||
    normalized.startsWith('feb') ||
    normalized.startsWith('fc') ||
    normalized.startsWith('fd') ||
    normalized.startsWith('ff')
  ) {
    return true;
  }

  return false;
}

export function normalizeAndValidateHttpUrl(rawInput: string): URL {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Please enter a website URL (e.g. https://stripe.com).');
  }
  if (trimmed.length > 512) {
    throw new Error('URL is too long.');
  }

  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    throw new Error('Only http:// and https:// URLs are supported.');
  }

  const hasExplicitScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
  const withScheme = hasExplicitScheme ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    throw new Error('Invalid URL format. Try a domain like https://github.com.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// and https:// URLs are supported.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('URLs with embedded credentials are not allowed.');
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    throw new Error('Local or private hostnames cannot be checked.');
  }

  if (IPV4_REGEX.test(host) || host.includes(':')) {
    const cleanIp = host.replace(/^\[|\]$/g, '');
    if (isPrivateOrReservedIp(cleanIp)) {
      throw new Error('Private or reserved IP addresses are not allowed.');
    }
  }

  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    throw new Error('Only standard ports (80 and 443) are supported.');
  }

  return parsed;
}

function parseAttributes(tagStr: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRegex = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(tagStr)) !== null) {
    const key = match[1].toLowerCase();
    const val = (match[2] ?? match[3] ?? match[4] ?? '').trim();
    attrs[key] = val;
  }
  return attrs;
}

function decodeBasicHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

export function parseHtmlHead(html: string): ParsedHtmlHead {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeBasicHtmlEntities(titleMatch[1].replace(/\s+/g, ' ').trim()) : '';

  let themeColor: string | null = null;
  let manifestHref: string | null = null;
  const links: ParsedHtmlHead['links'] = [];

  const metaRegex = /<meta\b[^>]*>/gi;
  let metaMatch: RegExpExecArray | null;
  while ((metaMatch = metaRegex.exec(html)) !== null) {
    const attrs = parseAttributes(metaMatch[0]);
    if (attrs.name?.toLowerCase() === 'theme-color' && attrs.content) {
      themeColor = attrs.content;
    }
    if (attrs.name?.toLowerCase() === 'msapplication-tileimage' && attrs.content) {
      links.push({
        rel: 'msapplication-TileImage',
        href: attrs.content,
        sizes: null,
        type: null,
      });
    }
  }

  const linkRegex = /<link\b[^>]*>/gi;
  let linkMatch: RegExpExecArray | null;
  while ((linkMatch = linkRegex.exec(html)) !== null) {
    const attrs = parseAttributes(linkMatch[0]);
    if (!attrs.rel || !attrs.href) continue;
    const relLower = attrs.rel.toLowerCase();
    const tokens = relLower.split(/\s+/);

    if (tokens.includes('manifest') && !manifestHref) {
      manifestHref = attrs.href;
    }

    const isIconRel =
      tokens.includes('icon') ||
      tokens.includes('apple-touch-icon') ||
      tokens.includes('apple-touch-icon-precomposed') ||
      tokens.includes('mask-icon') ||
      relLower === 'shortcut icon';

    if (isIconRel) {
      links.push({
        rel: attrs.rel,
        href: attrs.href,
        sizes: attrs.sizes ?? null,
        type: attrs.type ?? null,
      });
    }
  }

  return { title, themeColor, manifestHref, links };
}

export function inspectBinaryDimensions(
  bytes: Uint8Array,
  contentType: string | null,
  url: string
): {
  format: InspectedIconAsset['format'];
  dimensions: { width: number; height: number }[];
  hasDarkModeCss?: boolean;
} {
  const lowerCt = (contentType ?? '').toLowerCase();
  const lowerUrl = url.toLowerCase();

  // PNG signature: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 24 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const width = view.getUint32(16, false);
    const height = view.getUint32(20, false);
    return { format: 'png', dimensions: [{ width, height }] };
  }

  // ICO signature: 00 00 01 00
  if (
    bytes.length >= 6 &&
    bytes[0] === 0x00 &&
    bytes[1] === 0x00 &&
    bytes[2] === 0x01 &&
    bytes[3] === 0x00
  ) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const count = Math.min(view.getUint16(4, true), 16);
    const dims: { width: number; height: number }[] = [];
    for (let i = 0; i < count; i++) {
      const offset = 6 + i * 16;
      if (offset + 16 > bytes.length) break;
      const w = bytes[offset] === 0 ? 256 : bytes[offset];
      const h = bytes[offset + 1] === 0 ? 256 : bytes[offset + 1];
      dims.push({ width: w, height: h });
    }
    return { format: 'ico', dimensions: dims };
  }

  // SVG check
  if (lowerCt.includes('svg') || lowerUrl.endsWith('.svg')) {
    const text = new TextDecoder().decode(bytes.slice(0, 32768));
    if (/<svg[\s>]/i.test(text)) {
      const hasDarkModeCss = /prefers-color-scheme\s*:\s*dark/i.test(text);
      return { format: 'svg', dimensions: [], hasDarkModeCss };
    }
  }

  if (lowerCt.includes('webp') || lowerUrl.endsWith('.webp')) {
    return { format: 'webp', dimensions: [] };
  }
  if (lowerCt.includes('jpeg') || lowerCt.includes('jpg')) {
    return { format: 'jpeg', dimensions: [] };
  }
  if (lowerCt.includes('gif')) {
    return { format: 'gif', dimensions: [] };
  }

  return { format: 'unknown', dimensions: [] };
}

export function buildFaviconAuditReport(params: {
  submittedUrl: string;
  finalUrl: string;
  head: ParsedHtmlHead;
  assets: InspectedIconAsset[];
  manifest: ManifestAuditResult;
}): FaviconAuditReport {
  const { submittedUrl, finalUrl, head, assets, manifest } = params;
  const okAssets = assets.filter((a) => a.ok);

  const icoAsset = okAssets.find(
    (a) => a.format === 'ico' || a.url.toLowerCase().includes('.ico')
  );
  const svgAsset = okAssets.find(
    (a) => a.format === 'svg' || a.rel.toLowerCase().includes('mask-icon')
  );
  const appleAsset = okAssets.find((a) =>
    a.rel.toLowerCase().includes('apple-touch-icon')
  );

  const checks: AuditCheckItem[] = [];

  // 1. Classic favicon.ico
  if (!icoAsset) {
    checks.push({
      id: 'ico',
      category: 'Desktop & Browser',
      title: 'Classic favicon.ico',
      status: 'fail',
      detail: 'No valid /favicon.ico was found or returned HTTP 200.',
      improvement:
        'Generate a multi-size favicon.ico (16×16, 32×32, 48×48) and place it in your site root or public/ folder.',
    });
  } else {
    const hasMultiSize = icoAsset.dimensions.length >= 2;
    const sizeSummary = icoAsset.dimensions.length
      ? icoAsset.dimensions.map((d) => `${d.width}×${d.height}`).join(', ')
      : 'detected';
    checks.push({
      id: 'ico',
      category: 'Desktop & Browser',
      title: 'Classic favicon.ico',
      status: hasMultiSize ? 'pass' : 'warn',
      detail: hasMultiSize
        ? `Multi-resolution ICO found (${sizeSummary}).`
        : `ICO found (${sizeSummary}), but only 1 frame is embedded.`,
      improvement: hasMultiSize
        ? null
        : 'Pack 16×16, 32×32, and 48×48 frames into favicon.ico so Windows shortcuts and older browsers stay sharp.',
    });
  }

  // 2. Modern SVG & Dark Mode Adaptation
  if (!svgAsset) {
    checks.push({
      id: 'svg-dark',
      category: 'Dark Mode & SVG',
      title: 'Scalable SVG & Dark Mode CSS',
      status: 'warn',
      detail: 'No SVG favicon (<link rel="icon" type="image/svg+xml">) declared.',
      improvement:
        'Add a vector favicon.svg with @media (prefers-color-scheme: dark) CSS so your icon stays legible on dark browser tabs.',
    });
  } else if (!svgAsset.hasDarkModeCss) {
    checks.push({
      id: 'svg-dark',
      category: 'Dark Mode & SVG',
      title: 'Scalable SVG & Dark Mode CSS',
      status: 'warn',
      detail: 'SVG favicon found, but it lacks @media (prefers-color-scheme: dark) adaptation.',
      improvement:
        'Enable "Adaptive Dark SVG" in InstantFavicon to embed automatic light/dark theme styling inside favicon.svg.',
    });
  } else {
    checks.push({
      id: 'svg-dark',
      category: 'Dark Mode & SVG',
      title: 'Scalable SVG & Dark Mode CSS',
      status: 'pass',
      detail: 'Scalable SVG with @media (prefers-color-scheme: dark) detected.',
      improvement: null,
    });
  }

  // 3. Google Search Readiness (>= 48x48 square or SVG)
  const allDims = okAssets.flatMap((a) => a.dimensions);
  const maxSquareDim = allDims.reduce((max, d) => {
    if (d.width === d.height && d.width > max) return d.width;
    return max;
  }, 0);
  const googleReady = Boolean(svgAsset) || maxSquareDim >= 48;
  checks.push({
    id: 'google-serp',
    category: 'Google Search',
    title: 'Google Search Result (SERP)',
    status: googleReady ? 'pass' : okAssets.length > 0 ? 'warn' : 'fail',
    detail: googleReady
      ? svgAsset
        ? 'SVG icon satisfies Google Search high-DPI scaling.'
        : `High-resolution square icon (${maxSquareDim}×${maxSquareDim}px) meets Google's ≥48px rule.`
      : maxSquareDim > 0
        ? `Largest detected square icon is only ${maxSquareDim}×${maxSquareDim}px (Google requires ≥48×48px).`
        : 'No crawlable ≥48×48px icon detected for Google Search snippets.',
    improvement: googleReady
      ? null
      : 'Export a 48×48+ PNG or SVG icon so Google Search displays your brand badge beside search results.',
  });

  // 4. Apple iOS Touch Icon
  if (!appleAsset) {
    checks.push({
      id: 'apple-touch',
      category: 'Apple iOS',
      title: 'Apple Touch Icon (iOS)',
      status: 'fail',
      detail: 'Missing <link rel="apple-touch-icon" href="/apple-touch-icon.png">.',
      improvement:
        'Include a 180×180px apple-touch-icon.png so iOS Safari bookmarks and Home Screen pins look crisp.',
    });
  } else {
    const dim = appleAsset.dimensions[0];
    const is180 = dim ? dim.width >= 180 && dim.height >= 180 : true;
    checks.push({
      id: 'apple-touch',
      category: 'Apple iOS',
      title: 'Apple Touch Icon (iOS)',
      status: is180 ? 'pass' : 'warn',
      detail: dim
        ? `apple-touch-icon found (${dim.width}×${dim.height}px).`
        : 'apple-touch-icon link tag declared and reachable.',
      improvement: is180
        ? null
        : 'Upgrade apple-touch-icon.png to 180×180px for modern Retina iPhones and iPads.',
    });
  }

  // 5. Android & PWA Manifest + theme-color
  if (!manifest.found || !manifest.validJson) {
    checks.push({
      id: 'pwa-manifest',
      category: 'Android & PWA',
      title: 'Web Manifest & Android Icons',
      status: 'fail',
      detail: manifest.found
        ? 'Web manifest link found, but JSON could not be fetched or parsed.'
        : 'Missing <link rel="manifest" href="/site.webmanifest">.',
      improvement:
        'Add site.webmanifest with 192×192 and 512×512 maskable PNG icons plus <meta name="theme-color">.',
    });
  } else {
    const missingParts: string[] = [];
    if (!manifest.has192) missingParts.push('192×192 icon');
    if (!manifest.has512) missingParts.push('512×512 icon');
    if (!manifest.hasMaskable) missingParts.push('maskable purpose');
    if (!head.themeColor && !manifest.themeColor) missingParts.push('theme-color');

    checks.push({
      id: 'pwa-manifest',
      category: 'Android & PWA',
      title: 'Web Manifest & Android Icons',
      status: missingParts.length === 0 ? 'pass' : 'warn',
      detail:
        missingParts.length === 0
          ? `Valid manifest with 192px, 512px, maskable icon & theme color.`
          : `Manifest found, missing: ${missingParts.join(', ')}.`,
      improvement:
        missingParts.length === 0
          ? null
          : `Update site.webmanifest to include ${missingParts.join(', ')} for Android adaptive icons.`,
    });
  }

  const passedCount = checks.filter((c) => c.status === 'pass').length;

  const bestPreview =
    svgAsset?.previewDataUrl ??
    okAssets.find((a) => a.format === 'png' && a.previewDataUrl)?.previewDataUrl ??
    icoAsset?.previewDataUrl ??
    okAssets.find((a) => a.previewDataUrl)?.previewDataUrl ??
    null;

  const importablePreview =
    svgAsset?.previewDataUrl ??
    okAssets.find((a) => a.format === 'png' && a.previewDataUrl)?.previewDataUrl ??
    bestPreview;

  return {
    submittedUrl,
    finalUrl,
    pageTitle: head.title || new URL(finalUrl).hostname,
    themeColor: head.themeColor || manifest.themeColor || null,
    checkedAt: new Date().toISOString(),
    passedCount,
    totalCount: checks.length,
    checks,
    assets,
    manifest,
    primaryPreviewDataUrl: bestPreview,
    primarySvgOrPngDataUrl: importablePreview,
  };
}
