import { useState } from 'react';
import { Check, Code2, Copy, Download, FileArchive, FileCode2, FileImage } from 'lucide-react';
import { FaviconConfig, SnippetFramework } from '../types/favicon';
import { generateFrameworkSnippet } from '../utils/snippetGenerator';

interface ExportSectionProps {
  config: FaviconConfig;
  isExporting: boolean;
  justDownloadedZip: boolean;
  onDownloadZip: () => void;
  onDownloadIco: () => void;
  onDownloadSvg: () => void;
  onCopySnippet: (code: string, label: string) => void;
}

export function ExportSection({
  config,
  isExporting,
  justDownloadedZip,
  onDownloadZip,
  onDownloadIco,
  onDownloadSvg,
  onCopySnippet,
}: ExportSectionProps) {
  const [framework, setFramework] = useState<SnippetFramework>('html');
  const [copied, setCopied] = useState(false);

  const frameworks: { id: SnippetFramework; label: string }[] = [
    { id: 'html', label: 'HTML' },
    { id: 'nextjs', label: 'Next.js App Router' },
    { id: 'astro', label: 'Astro / Vite' },
  ];

  const snippetCode = generateFrameworkSnippet(framework, config);

  const handleCopy = () => {
    onCopySnippet(snippetCode, frameworks.find((f) => f.id === framework)?.label ?? 'Code');
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      id="export"
      aria-label="Export bundle and framework code snippets"
      className="rounded-md border border-white/10 bg-[#0F1113] scroll-mt-20"
    >
      {/* Top Bar: Export Actions */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-white/[0.06] p-4 sm:p-5">
        <div className="min-w-0">
          <h2 className="font-display text-base font-bold text-white">
            Export &amp; Developer Handoff
          </h2>
          <p className="mt-1 text-xs text-[#828282]">
            favicon.ico (16/32/48) · favicon.svg · PNGs (16/32/180/192/512) · site.webmanifest
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDownloadIco}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/10 bg-[#1C1E21] px-4 text-xs font-medium text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            <FileImage className="h-3.5 w-3.5 text-[#828282]" />
            <span>favicon.ico</span>
          </button>

          <button
            type="button"
            onClick={onDownloadSvg}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/10 bg-[#1C1E21] px-4 text-xs font-medium text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            <FileCode2 className="h-3.5 w-3.5 text-[#828282]" />
            <span>favicon.svg</span>
          </button>

          <button
            type="button"
            onClick={onDownloadZip}
            disabled={isExporting}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#D1FE17] px-5 text-xs sm:text-sm font-semibold text-[#1A1A1A] hover:brightness-95 active:scale-[0.98] disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
          >
            {justDownloadedZip ? (
              <Check className="h-4 w-4 stroke-[2.5]" />
            ) : (
              <FileArchive className="h-4 w-4 stroke-[2.25]" />
            )}
            <span>
              {isExporting
                ? 'Generating...'
                : justDownloadedZip
                  ? 'Downloaded .zip'
                  : 'Download All (.zip)'}
            </span>
          </button>
        </div>
      </div>

      {/* What's Included & How to Install */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/10 border-b border-white/[0.06] bg-[#0B0C0E]">
        <div className="lg:col-span-7 p-4 sm:p-5">
          <p className="mb-2.5 text-xs font-semibold text-white">
            Included in your download
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#A3A3A3]">
            <li>
              <code className="font-mono text-white/90">favicon.ico</code> — 16, 32 &amp; 48px browser icon
            </li>
            <li>
              <code className="font-mono text-white/90">favicon.svg</code> — Scalable vector icon
            </li>
            <li>
              <code className="font-mono text-white/90">favicon-16x16.png</code> — Standard tab icon
            </li>
            <li>
              <code className="font-mono text-white/90">favicon-32x32.png</code> — Retina tab icon
            </li>
            <li>
              <code className="font-mono text-white/90">apple-touch-icon.png</code> — 180px iOS icon
            </li>
            <li>
              <code className="font-mono text-white/90">android-chrome-192x192.png</code> — Android icon
            </li>
            <li>
              <code className="font-mono text-white/90">android-chrome-512x512.png</code> — PWA splash icon
            </li>
            <li>
              <code className="font-mono text-white/90">site.webmanifest</code> — App name &amp; colors
            </li>
          </ul>
        </div>

        <div className="lg:col-span-5 p-4 sm:p-5">
          <p className="mb-2.5 text-xs font-semibold text-white">
            How to install
          </p>
          <ol className="space-y-1.5 text-xs leading-relaxed text-[#A3A3A3]">
            <li>
              <span className="font-mono-num text-[#B4CDFF] mr-1.5">1.</span>
              Unzip <code className="font-mono text-white/90">instantfavicon-pack.zip</code>.
            </li>
            <li>
              <span className="font-mono-num text-[#B4CDFF] mr-1.5">2.</span>
              Move all 8 files into your site&apos;s root or{' '}
              <code className="font-mono text-white/90">public/</code> folder.
            </li>
            <li>
              <span className="font-mono-num text-[#B4CDFF] mr-1.5">3.</span>
              Copy the code snippet below into your <code className="font-mono text-white/90">&lt;head&gt;</code> or layout file.
            </li>
          </ol>
        </div>
      </div>

      {/* Bottom Area: Tabbed Code Snippets */}
      <div className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Framework integration snippets"
            className="inline-flex flex-wrap items-center gap-1 rounded-md border border-white/10 bg-[#000000] p-1"
          >
            {frameworks.map((fw) => {
              const active = framework === fw.id;
              return (
                <button
                  key={fw.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFramework(fw.id);
                    setCopied(false);
                  }}
                  className={`inline-flex h-8 items-center gap-1.5 rounded px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1C1E21] text-white border border-white/10'
                      : 'text-[#828282] hover:text-white'
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>{fw.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {config.cacheBust && (
              <span className="font-mono-num text-[11px] text-[#B4CDFF]">
                ?v=2 enabled
              </span>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-[#1C1E21] px-4 text-xs font-medium text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#D1FE17]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#828282]" />
                  <span>Copy Snippet</span>
                </>
              )}
            </button>
          </div>
        </div>

        <pre className="overflow-x-auto rounded-md border border-white/10 bg-[#000000] p-4 font-mono text-xs leading-relaxed text-white/90">
          <code>{snippetCode}</code>
        </pre>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[#828282]">
          <span>
            Includes multi-size <code className="font-mono text-white/80">favicon.ico</code> (16,
            32, 48px) and <code className="font-mono text-white/80">site.webmanifest</code>
          </span>
          <button
            type="button"
            onClick={onDownloadZip}
            className="inline-flex items-center gap-1 text-white/80 hover:text-[#D1FE17] transition-colors"
          >
            <Download className="h-3 w-3" />
            <span>Download bundle</span>
          </button>
        </div>
      </div>
    </section>
  );
}
