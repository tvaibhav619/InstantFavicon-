import dns from 'node:dns/promises';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  buildFaviconAuditReport,
  inspectBinaryDimensions,
  isPrivateOrReservedIp,
  normalizeAndValidateHttpUrl,
  parseHtmlHead,
} from './src/utils/faviconAudit.ts';
import type {
  InspectedIconAsset,
  ManifestAuditResult,
} from './src/utils/faviconAudit.ts';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function assertPublicHost(url: URL): Promise<void> {
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (isPrivateOrReservedIp(host)) {
    // Only skip if it's a domain name (not an IP literal)
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host) || host.includes(':')) {
      throw new Error('Private or reserved IP addresses are not allowed.');
    }
  }

  let records: { address: string; family: number }[];
  try {
    records = await dns.lookup(host, { all: true });
  } catch {
    throw new Error(`Could not resolve domain "${host}". Check the URL and try again.`);
  }

  if (!records || records.length === 0) {
    throw new Error(`No DNS records found for "${host}".`);
  }

  for (const rec of records) {
    if (isPrivateOrReservedIp(rec.address)) {
      throw new Error('Target domain resolves to a private or reserved network address.');
    }
  }
}

async function readResponseWithLimit(
  res: Response,
  maxBytes: number,
  options?: { truncateAtLimit?: boolean; stopAtHeadClose?: boolean }
): Promise<Uint8Array> {
  if (!res.body) {
    return new Uint8Array(0);
  }
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  const decoder = new TextDecoder();
  let headBuffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      if (total + value.byteLength > maxBytes) {
        if (options?.truncateAtLimit) {
          const remaining = maxBytes - total;
          if (remaining > 0) {
            chunks.push(value.slice(0, remaining));
            total += remaining;
          }
          await reader.cancel();
          break;
        }
        await reader.cancel();
        throw new Error('Response exceeded maximum allowed size.');
      }

      chunks.push(value);
      total += value.byteLength;

      if (options?.stopAtHeadClose) {
        headBuffer += decoder.decode(value, { stream: true });
        if (/<\/head>/i.test(headBuffer)) {
          await reader.cancel();
          break;
        }
        if (headBuffer.length > 64) {
          headBuffer = headBuffer.slice(-64);
        }
      }
    }
  }

  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

async function safeFetch(
  rawUrl: string,
  options: {
    timeoutMs: number;
    maxBytes: number;
    accept?: string;
    truncateAtLimit?: boolean;
    stopAtHeadClose?: boolean;
  }
): Promise<{ finalUrl: string; status: number; contentType: string | null; bytes: Uint8Array }> {
  let currentUrl = normalizeAndValidateHttpUrl(rawUrl);

  for (let hop = 0; hop <= 3; hop++) {
    await assertPublicHost(currentUrl);

    const res = await fetch(currentUrl.href, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(options.timeoutMs),
      headers: {
        'User-Agent': 'InstantFavicon-Checker/1.0 (+https://instantfavicon.dev)',
        Accept: options.accept ?? '*/*',
      },
    });

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      if (!location) {
        throw new Error(`Redirect response (${res.status}) missing Location header.`);
      }
      if (hop === 3) {
        throw new Error('Too many redirects while fetching URL.');
      }
      const nextUrl = new URL(location, currentUrl);
      currentUrl = normalizeAndValidateHttpUrl(nextUrl.href);
      continue;
    }

    const bytes = await readResponseWithLimit(res, options.maxBytes, {
      truncateAtLimit: options.truncateAtLimit,
      stopAtHeadClose: options.stopAtHeadClose,
    });
    return {
      finalUrl: currentUrl.href,
      status: res.status,
      contentType: res.headers.get('content-type'),
      bytes,
    };
  }

  throw new Error('Unable to fetch URL.');
}

function decodeDataIconUri(
  dataUrl: string,
  rel: string,
  declaredSizes: string | null
): InspectedIconAsset | null {
  const match = dataUrl.match(/^data:(image\/(?:png|x-icon|vnd\.microsoft\.icon|svg\+xml|webp|jpeg))(?:;charset=[^;,]+)?(;base64)?,(.*)$/i);
  if (!match) return null;
  const mime = match[1].toLowerCase();
  const isBase64 = Boolean(match[2]);
  const payload = match[3];
  if (payload.length > 200_000) return null;

  const bytes = isBase64
    ? new Uint8Array(Buffer.from(payload, 'base64'))
    : new Uint8Array(Buffer.from(decodeURIComponent(payload), 'utf8'));

  const inspected = inspectBinaryDimensions(bytes, mime, dataUrl);
  const b64 = Buffer.from(bytes).toString('base64');
  const safeMime = inspected.format === 'svg' ? 'image/svg+xml' : mime;

  return {
    url: `inline:${safeMime}`,
    rel,
    declaredSizes,
    ok: true,
    status: 200,
    contentType: safeMime,
    byteLength: bytes.byteLength,
    format: inspected.format,
    dimensions: inspected.dimensions,
    hasDarkModeCss: inspected.hasDarkModeCss,
    previewDataUrl: `data:${safeMime};base64,${b64}`,
  };
}

function toSafePreviewDataUrl(
  format: InspectedIconAsset['format'],
  contentType: string | null,
  bytes: Uint8Array
): string | undefined {
  if (bytes.byteLength === 0 || bytes.byteLength > 256_000) return undefined;
  const mimeMap: Record<string, string> = {
    png: 'image/png',
    ico: 'image/x-icon',
    svg: 'image/svg+xml',
    webp: 'image/webp',
    jpeg: 'image/jpeg',
    gif: 'image/gif',
  };
  const mime = mimeMap[format] ?? (contentType?.split(';')[0] || '');
  if (!mime.startsWith('image/')) return undefined;
  return `data:${mime};base64,${Buffer.from(bytes).toString('base64')}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/check-favicon', async (req, res) => {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url : '';
    let validated: URL;
    try {
      validated = normalizeAndValidateHttpUrl(rawUrl);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Invalid URL provided.',
      });
      return;
    }

    try {
      const page = await safeFetch(validated.href, {
        timeoutMs: 8000,
        maxBytes: 512 * 1024,
        accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        truncateAtLimit: true,
        stopAtHeadClose: true,
      });

      if (page.status >= 400) {
        res.status(502).json({
          error: `Site returned HTTP ${page.status}. Make sure the URL is publicly accessible.`,
        });
        return;
      }

      const htmlText = new TextDecoder().decode(page.bytes);
      const head = parseHtmlHead(htmlText);
      const baseUrl = new URL(page.finalUrl);

      // Collect candidate icon URLs (declared links + root /favicon.ico fallback)
      const seenUrls = new Set<string>();
      const candidates: {
        url: string;
        rel: string;
        declaredSizes: string | null;
        isDataUri?: boolean;
      }[] = [];

      for (const link of head.links) {
        if (link.href.startsWith('data:')) {
          candidates.push({
            url: link.href,
            rel: link.rel,
            declaredSizes: link.sizes,
            isDataUri: true,
          });
          continue;
        }
        try {
          const resolved = new URL(link.href, baseUrl);
          if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') continue;
          if (!seenUrls.has(resolved.href)) {
            seenUrls.add(resolved.href);
            candidates.push({
              url: resolved.href,
              rel: link.rel,
              declaredSizes: link.sizes,
            });
          }
        } catch {
          // Skip malformed href
        }
      }

      const rootIcoUrl = new URL('/favicon.ico', baseUrl.origin).href;
      if (!seenUrls.has(rootIcoUrl)) {
        seenUrls.add(rootIcoUrl);
        candidates.push({
          url: rootIcoUrl,
          rel: 'icon (root fallback)',
          declaredSizes: null,
        });
      }

      const limitedCandidates = candidates.slice(0, 10);

      const assetResults = await Promise.all(
        limitedCandidates.map(async (item): Promise<InspectedIconAsset> => {
          if (item.isDataUri) {
            const decoded = decodeDataIconUri(item.url, item.rel, item.declaredSizes);
            if (decoded) return decoded;
            return {
              url: 'inline:data',
              rel: item.rel,
              declaredSizes: item.declaredSizes,
              ok: false,
              status: 400,
              contentType: null,
              byteLength: 0,
              format: 'unknown',
              dimensions: [],
            };
          }

          try {
            const fetched = await safeFetch(item.url, {
              timeoutMs: 4500,
              maxBytes: 512 * 1024,
              accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
            });
            const ok = fetched.status >= 200 && fetched.status < 300 && fetched.bytes.byteLength > 0;
            const inspected = ok
              ? inspectBinaryDimensions(fetched.bytes, fetched.contentType, fetched.finalUrl)
              : { format: 'unknown' as const, dimensions: [] };
            const isActualImage = inspected.format !== 'unknown';

            return {
              url: fetched.finalUrl,
              rel: item.rel,
              declaredSizes: item.declaredSizes,
              ok: ok && isActualImage,
              status: fetched.status,
              contentType: fetched.contentType,
              byteLength: fetched.bytes.byteLength,
              format: inspected.format,
              dimensions: inspected.dimensions,
              hasDarkModeCss: inspected.hasDarkModeCss,
              previewDataUrl:
                ok && isActualImage
                  ? toSafePreviewDataUrl(inspected.format, fetched.contentType, fetched.bytes)
                  : undefined,
            };
          } catch {
            return {
              url: item.url,
              rel: item.rel,
              declaredSizes: item.declaredSizes,
              ok: false,
              status: 0,
              contentType: null,
              byteLength: 0,
              format: 'unknown',
              dimensions: [],
            };
          }
        })
      );

      // Inspect Web Manifest if declared (or try /site.webmanifest fallback)
      let manifest: ManifestAuditResult = {
        found: false,
        url: null,
        validJson: false,
        name: null,
        shortName: null,
        themeColor: null,
        backgroundColor: null,
        has192: false,
        has512: false,
        hasMaskable: false,
      };

      const manifestCandidateUrl = head.manifestHref
        ? (() => {
            try {
              return new URL(head.manifestHref, baseUrl).href;
            } catch {
              return null;
            }
          })()
        : null;

      if (manifestCandidateUrl) {
        manifest.found = true;
        manifest.url = manifestCandidateUrl;
        try {
          const mRes = await safeFetch(manifestCandidateUrl, {
            timeoutMs: 4500,
            maxBytes: 128 * 1024,
            accept: 'application/manifest+json,application/json,*/*;q=0.8',
          });
          if (mRes.status >= 200 && mRes.status < 300) {
            const parsed = JSON.parse(new TextDecoder().decode(mRes.bytes)) as {
              name?: string;
              short_name?: string;
              theme_color?: string;
              background_color?: string;
              icons?: { sizes?: string; purpose?: string }[];
            };
            manifest.validJson = true;
            manifest.name = typeof parsed.name === 'string' ? parsed.name : null;
            manifest.shortName =
              typeof parsed.short_name === 'string' ? parsed.short_name : null;
            manifest.themeColor =
              typeof parsed.theme_color === 'string' ? parsed.theme_color : null;
            manifest.backgroundColor =
              typeof parsed.background_color === 'string' ? parsed.background_color : null;

            const icons = Array.isArray(parsed.icons) ? parsed.icons : [];
            manifest.has192 = icons.some((ic) =>
              String(ic.sizes ?? '').includes('192x192')
            );
            manifest.has512 = icons.some((ic) =>
              String(ic.sizes ?? '').includes('512x512')
            );
            manifest.hasMaskable = icons.some((ic) =>
              String(ic.purpose ?? '')
                .toLowerCase()
                .includes('maskable')
            );
          }
        } catch {
          manifest.validJson = false;
        }
      }

      const report = buildFaviconAuditReport({
        submittedUrl: validated.href,
        finalUrl: page.finalUrl,
        head,
        assets: assetResults,
        manifest,
      });

      res.json(report);
    } catch (err) {
      res.status(502).json({
        error:
          err instanceof Error
            ? err.message
            : 'Unable to fetch and audit the requested URL.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`InstantFavicon server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
