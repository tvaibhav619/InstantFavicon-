import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_DEMO_CONFIG } from '../types/favicon';
import { generateFrameworkSnippet, generateWebManifest } from './snippetGenerator';
import { generateFaviconSvg } from './svgGenerator';

test('generateWebManifest builds valid JSON with editable fields', () => {
  const raw = generateWebManifest({
    ...DEFAULT_DEMO_CONFIG,
    appName: 'Acme Studio',
    shortName: 'Acme',
    themeColor: '#112233',
    manifestBgColor: '#000000',
  });

  const parsed = JSON.parse(raw);
  assert.equal(parsed.name, 'Acme Studio');
  assert.equal(parsed.short_name, 'Acme');
  assert.equal(parsed.theme_color, '#112233');
  assert.equal(parsed.background_color, '#000000');
  assert.equal(parsed.icons.length, 2);
  assert.equal(parsed.icons[0].sizes, '192x192');
  assert.equal(parsed.icons[1].sizes, '512x512');
});

test('generateFrameworkSnippet toggles ?v=2 cache busting across HTML, Next.js, and Astro', () => {
  const noCache = generateFrameworkSnippet('html', {
    ...DEFAULT_DEMO_CONFIG,
    cacheBust: false,
  });
  assert.match(noCache, /href="\/favicon\.ico"/);
  assert.doesNotMatch(noCache, /\?v=2/);

  const withCacheHtml = generateFrameworkSnippet('html', {
    ...DEFAULT_DEMO_CONFIG,
    cacheBust: true,
  });
  assert.match(withCacheHtml, /href="\/favicon\.ico\?v=2"/);
  assert.match(withCacheHtml, /href="\/favicon\.svg\?v=2"/);

  const nextJs = generateFrameworkSnippet('nextjs', {
    ...DEFAULT_DEMO_CONFIG,
    appName: "O'Connor Labs",
    cacheBust: true,
  });
  assert.match(nextJs, /export const metadata: Metadata/);
  assert.match(nextJs, /\/favicon\.svg\?v=2/);
  assert.match(nextJs, /O\\'Connor Labs/);

  const astro = generateFrameworkSnippet('astro', {
    ...DEFAULT_DEMO_CONFIG,
    cacheBust: true,
  });
  assert.match(astro, /BaseLayout\.astro/);
  assert.match(astro, /\/site\.webmanifest\?v=2/);
});

test('generateFaviconSvg includes prefers-color-scheme dark CSS and env badge when enabled', () => {
  const svg = generateFaviconSvg({
    ...DEFAULT_DEMO_CONFIG,
    mode: 'text',
    text: 'IF',
    darkModeAdaptive: true,
    darkModeStrategy: 'invert',
    envBadge: 'DEV',
  });

  assert.match(svg, /@media \(prefers-color-scheme: dark\)/);
  assert.match(svg, /invert\(1\)/);
  assert.match(svg, />IF</);
  assert.match(svg, />DEV</);

  const customDarkSvg = generateFaviconSvg({
    ...DEFAULT_DEMO_CONFIG,
    mode: 'text',
    text: 'A&B',
    darkModeAdaptive: true,
    darkModeStrategy: 'custom',
    darkModeCustomBg: '#FFFFFF',
    darkModeCustomFg: '#000000',
    envBadge: 'none',
  });

  assert.match(customDarkSvg, /fill: #FFFFFF !important/);
  assert.match(customDarkSvg, /fill: #000000 !important/);
  assert.match(customDarkSvg, />A&amp;B</);
  assert.doesNotMatch(customDarkSvg, /class="if-badge"/);
});
