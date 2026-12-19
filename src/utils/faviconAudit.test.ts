import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFaviconAuditReport,
  inspectBinaryDimensions,
  isPrivateOrReservedIp,
  normalizeAndValidateHttpUrl,
  parseHtmlHead,
} from './faviconAudit';

test('normalizeAndValidateHttpUrl accepts public domains and rejects private/non-HTTP URLs', () => {
  const valid = normalizeAndValidateHttpUrl('stripe.com');
  assert.equal(valid.href, 'https://stripe.com/');

  assert.throws(() => normalizeAndValidateHttpUrl(''), /enter a website URL/);
  assert.throws(() => normalizeAndValidateHttpUrl('ftp://example.com'), /http:\/\/ and https:\/\//);
  assert.throws(() => normalizeAndValidateHttpUrl('http://localhost:3000'), /Local or private/);
  assert.throws(() => normalizeAndValidateHttpUrl('http://127.0.0.1/admin'), /Private or reserved IP/);
  assert.throws(() => normalizeAndValidateHttpUrl('http://169.254.169.254/latest/meta-data/'), /Private or reserved IP/);
  assert.throws(() => normalizeAndValidateHttpUrl('https://user:pass@example.com'), /embedded credentials/);
});

test('isPrivateOrReservedIp detects IPv4 private, CGNAT, loopback, metadata, and IPv6 loopback/ULA', () => {
  assert.equal(isPrivateOrReservedIp('127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('10.20.0.5'), true);
  assert.equal(isPrivateOrReservedIp('172.16.0.1'), true);
  assert.equal(isPrivateOrReservedIp('192.168.1.10'), true);
  assert.equal(isPrivateOrReservedIp('169.254.169.254'), true);
  assert.equal(isPrivateOrReservedIp('100.64.0.1'), true);
  assert.equal(isPrivateOrReservedIp('::1'), true);
  assert.equal(isPrivateOrReservedIp('fe80::1'), true);
  assert.equal(isPrivateOrReservedIp('::ffff:127.0.0.1'), true);

  assert.equal(isPrivateOrReservedIp('8.8.8.8'), false);
  assert.equal(isPrivateOrReservedIp('140.82.121.4'), false);
  assert.equal(isPrivateOrReservedIp('2606:4700:4700::1111'), false);
});

test('parseHtmlHead extracts title, theme-color, manifest, and icon link tags', () => {
  const html = `
    <html><head>
      <title>Acme &amp; Co</title>
      <meta name="theme-color" content="#0F1113" />
      <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
      <link rel="manifest" href="/site.webmanifest" />
    </head></html>
  `;

  const head = parseHtmlHead(html);
  assert.equal(head.title, 'Acme & Co');
  assert.equal(head.themeColor, '#0F1113');
  assert.equal(head.manifestHref, '/site.webmanifest');
  assert.equal(head.links.length, 2);
  assert.equal(head.links[0].href, '/favicon.svg');
  assert.equal(head.links[1].sizes, '180x180');
});

test('inspectBinaryDimensions parses PNG IHDR, ICO directory frames, and SVG dark-mode CSS', () => {
  // Minimal 24-byte PNG header with 180x180 IHDR
  const png = new Uint8Array(24);
  png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  const pngView = new DataView(png.buffer);
  pngView.setUint32(16, 180, false);
  pngView.setUint32(20, 180, false);
  const pngInfo = inspectBinaryDimensions(png, 'image/png', '/apple-touch-icon.png');
  assert.equal(pngInfo.format, 'png');
  assert.deepEqual(pngInfo.dimensions, [{ width: 180, height: 180 }]);

  // Minimal 2-frame ICO (16x16 and 32x32)
  const ico = new Uint8Array(6 + 32);
  const icoView = new DataView(ico.buffer);
  icoView.setUint16(2, 1, true);
  icoView.setUint16(4, 2, true);
  ico[6] = 16;
  ico[7] = 16;
  ico[22] = 32;
  ico[23] = 32;
  const icoInfo = inspectBinaryDimensions(ico, 'image/x-icon', '/favicon.ico');
  assert.equal(icoInfo.format, 'ico');
  assert.deepEqual(icoInfo.dimensions, [
    { width: 16, height: 16 },
    { width: 32, height: 32 },
  ]);

  // SVG with dark-mode CSS
  const svgBytes = new TextEncoder().encode(
    '<svg xmlns="http://www.w3.org/2000/svg"><style>@media (prefers-color-scheme: dark) {}</style></svg>'
  );
  const svgInfo = inspectBinaryDimensions(svgBytes, 'image/svg+xml', '/favicon.svg');
  assert.equal(svgInfo.format, 'svg');
  assert.equal(svgInfo.hasDarkModeCss, true);
});

test('buildFaviconAuditReport flags missing icons and counts passing checks accurately', () => {
  const report = buildFaviconAuditReport({
    submittedUrl: 'https://example.com',
    finalUrl: 'https://example.com/',
    head: { title: 'Example', themeColor: null, manifestHref: null, links: [] },
    assets: [],
    manifest: {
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
    },
  });

  assert.equal(report.passedCount, 0);
  assert.equal(report.totalCount, 5);
  assert.equal(report.checks.find((c) => c.id === 'ico')?.status, 'fail');
  assert.equal(report.checks.find((c) => c.id === 'apple-touch')?.status, 'fail');
});

test('InstantFavicon own index.html and public assets pass all 5 Favicon Checker audits', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const rootDir = process.cwd();
  const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const head = parseHtmlHead(html);

  const publicFiles: Record<string, string> = {
    '/favicon.ico': 'image/x-icon',
    '/favicon.svg': 'image/svg+xml',
    '/favicon-16x16.png': 'image/png',
    '/favicon-32x32.png': 'image/png',
    '/apple-touch-icon.png': 'image/png',
  };

  const assets = head.links.map((link) => {
    const fileName = link.href.replace(/^\//, '');
    const bytes = new Uint8Array(fs.readFileSync(path.join(rootDir, 'public', fileName)));
    const ct = publicFiles[link.href] ?? null;
    const inspected = inspectBinaryDimensions(bytes, ct, link.href);
    return {
      url: `https://instantfavicon.dev${link.href}`,
      rel: link.rel,
      declaredSizes: link.sizes,
      ok: inspected.format !== 'unknown',
      status: 200,
      contentType: ct,
      byteLength: bytes.byteLength,
      format: inspected.format,
      dimensions: inspected.dimensions,
      hasDarkModeCss: inspected.hasDarkModeCss,
    };
  });

  const manifestRaw = JSON.parse(
    fs.readFileSync(path.join(rootDir, 'public', 'site.webmanifest'), 'utf8')
  ) as {
    name?: string;
    short_name?: string;
    theme_color?: string;
    background_color?: string;
    icons?: { sizes?: string; purpose?: string }[];
  };

  const icons = manifestRaw.icons ?? [];
  const report = buildFaviconAuditReport({
    submittedUrl: 'https://instantfavicon.dev',
    finalUrl: 'https://instantfavicon.dev/',
    head,
    assets,
    manifest: {
      found: Boolean(head.manifestHref),
      url: 'https://instantfavicon.dev/site.webmanifest',
      validJson: true,
      name: manifestRaw.name ?? null,
      shortName: manifestRaw.short_name ?? null,
      themeColor: manifestRaw.theme_color ?? null,
      backgroundColor: manifestRaw.background_color ?? null,
      has192: icons.some((i) => String(i.sizes ?? '').includes('192x192')),
      has512: icons.some((i) => String(i.sizes ?? '').includes('512x512')),
      hasMaskable: icons.some((i) => String(i.purpose ?? '').includes('maskable')),
    },
  });

  assert.equal(report.passedCount, 5);
  assert.equal(report.totalCount, 5);
  for (const check of report.checks) {
    assert.equal(check.status, 'pass', `Expected ${check.id} to pass: ${check.detail}`);
  }
});
