import JSZip from 'jszip';
import { FaviconConfig } from '../types/favicon';
import { renderConfigToPngBytes } from './canvasRenderer';
import { encodeIcoBlob } from './icoEncoder';
import { generateWebManifest } from './snippetGenerator';
import { generateFaviconSvg } from './svgGenerator';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function generateFaviconIcoBlob(config: FaviconConfig): Promise<Blob> {
  const [png16, png32, png48] = await Promise.all([
    renderConfigToPngBytes(config, 16),
    renderConfigToPngBytes(config, 32),
    renderConfigToPngBytes(config, 48),
  ]);

  return encodeIcoBlob([
    { width: 16, height: 16, pngBytes: png16 },
    { width: 32, height: 32, pngBytes: png32 },
    { width: 48, height: 48, pngBytes: png48 },
  ]);
}

export async function downloadFaviconIco(config: FaviconConfig): Promise<void> {
  const icoBlob = await generateFaviconIcoBlob(config);
  triggerDownload(icoBlob, 'favicon.ico');
}

export function downloadFaviconSvg(config: FaviconConfig): void {
  const svgString = generateFaviconSvg(config);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(blob, 'favicon.svg');
}

export async function downloadAllZip(config: FaviconConfig): Promise<void> {
  const [png16, png32, png48, png180, png192, png512] = await Promise.all([
    renderConfigToPngBytes(config, 16),
    renderConfigToPngBytes(config, 32),
    renderConfigToPngBytes(config, 48),
    renderConfigToPngBytes(config, 180),
    renderConfigToPngBytes(config, 192),
    renderConfigToPngBytes(config, 512),
  ]);

  const icoBlob = encodeIcoBlob([
    { width: 16, height: 16, pngBytes: png16 },
    { width: 32, height: 32, pngBytes: png32 },
    { width: 48, height: 48, pngBytes: png48 },
  ]);
  const icoBytes = new Uint8Array(await icoBlob.arrayBuffer());

  const svgString = generateFaviconSvg(config);
  const manifestString = generateWebManifest(config);

  const zip = new JSZip();
  zip.file('favicon.ico', icoBytes);
  zip.file('favicon.svg', svgString);
  zip.file('favicon-16x16.png', png16);
  zip.file('favicon-32x32.png', png32);
  zip.file('apple-touch-icon.png', png180);
  zip.file('android-chrome-192x192.png', png192);
  zip.file('android-chrome-512x512.png', png512);
  zip.file('site.webmanifest', manifestString);

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(zipBlob, 'instantfavicon-pack.zip');
}
