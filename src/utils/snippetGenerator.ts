import { FaviconConfig, SnippetFramework } from '../types/favicon';

export function generateWebManifest(config: FaviconConfig): string {
  const manifest = {
    name: config.appName.trim() || 'InstantFavicon App',
    short_name: config.shortName.trim() || 'App',
    icons: [
      {
        src: '/android-chrome-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any maskable',
      },
      {
        src: '/android-chrome-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any maskable',
      },
    ],
    theme_color: config.themeColor || '#0F1113',
    background_color: config.manifestBgColor || '#000000',
    display: 'standalone',
  };

  return JSON.stringify(manifest, null, 2);
}

export function generateFrameworkSnippet(
  framework: SnippetFramework,
  config: FaviconConfig
): string {
  const q = config.cacheBust ? '?v=2' : '';

  if (framework === 'html') {
    return `<!-- Place all extracted files inside your public/ or web root -->
<link rel="icon" href="/favicon.ico${q}" sizes="any" />
<link rel="icon" href="/favicon.svg${q}" type="image/svg+xml" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png${q}" />
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png${q}" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png${q}" />
<link rel="manifest" href="/site.webmanifest${q}" />
<meta name="theme-color" content="${config.themeColor}" />`;
  }

  if (framework === 'nextjs') {
    return `// app/layout.tsx — Next.js App Router Metadata API
// Place favicon.ico, favicon.svg, apple-touch-icon.png, and site.webmanifest in app/ or public/
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '${(config.appName || 'My App').replace(/'/g, "\\'")}',
  icons: {
    icon: [
      { url: '/favicon.ico${q}', sizes: 'any' },
      { url: '/favicon.svg${q}', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png${q}', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png${q}', sizes: '16x16', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png${q}', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/site.webmanifest${q}',
};`;
  }

  // Astro / Vite
  return `<!-- src/layouts/BaseLayout.astro or index.html (place assets in public/) -->
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" href="/favicon.ico${q}" sizes="48x48" />
  <link rel="icon" href="/favicon.svg${q}" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png${q}" />
  <link rel="manifest" href="/site.webmanifest${q}" />
  <meta name="theme-color" content="${config.themeColor}" />
</head>`;
}
