import { useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  FileArchive,
  FileCode2,
  FileImage,
} from 'lucide-react';
import { FaviconConfig, SnippetFramework } from '../types/favicon';
import { generateFrameworkSnippet } from '../utils/snippetGenerator';

interface ExportSectionProps {
  config: FaviconConfig;
  isExporting: boolean;
  justDownloadedZip: boolean;
  onDownloadZip: () => void;
  onDownloadIco: () => void;
  onDownloadSvg: () => void;
  onCopySnippet: (code: string, label: string) => Promise<boolean>;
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

  const handleCopy = async () => {
    const ok = await onCopySnippet(
      snippetCode,
      frameworks.find((f) => f.id === framework)?.label ?? 'Code'
    );
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      setCopied(false);
    }
  };

  const includedFiles = [
    { name: 'favicon.ico', note: '16, 32 & 48px browser icon' },
    { name: 'favicon.svg', note: 'Scalable vector icon' },
    { name: 'favicon-16x16.png', note: 'Standard tab icon' },
    { name: 'favicon-32x32.png', note: 'Retina tab icon' },
    { name: 'apple-touch-icon.png', note: '180px iOS icon' },
    { name: 'android-chrome-192x192.png', note: 'Android home icon' },
    { name: 'android-chrome-512x512.png', note: 'PWA splash icon' },
    { name: 'site.webmanifest', note: 'App name & theme colors' },
  ];

  return (
    <section
      id="export"
      aria-label="Export bundle and framework code snippets"
      className="scroll-mt-20 space-y-4"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            Export &amp; Developer Handoff
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Download the complete 8-file pack or grab an individual asset, then paste the snippet for your stack.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDownloadIco}
            className="inline-flex h-11 sm:h-10 items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-panel)] px-4 text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)] active:scale-[0.98] transition-[background-color,transform] duration-150 whitespace-nowrap shrink-0"
          >
            <FileImage
              className="h-4 w-4 text-[var(--text-secondary)]"
              aria-hidden="true"
            />
            <span>favicon.ico</span>
          </button>

          <button
            type="button"
            onClick={onDownloadSvg}
            className="inline-flex h-11 sm:h-10 items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-panel)] px-4 text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)] active:scale-[0.98] transition-[background-color,transform] duration-150 whitespace-nowrap shrink-0"
          >
            <FileCode2
              className="h-4 w-4 text-[var(--text-secondary)]"
              aria-hidden="true"
            />
            <span>favicon.svg</span>
          </button>

          <button
            type="button"
            onClick={onDownloadZip}
            disabled={isExporting}
            className="inline-flex h-11 sm:h-10 items-center gap-2 rounded-full bg-[var(--accent-lime)] px-5 text-xs sm:text-sm font-semibold text-[var(--accent-lime-ink)] hover:brightness-95 active:scale-[0.98] disabled:opacity-60 transition-[filter,transform,opacity] duration-150 whitespace-nowrap shrink-0"
          >
            {justDownloadedZip ? (
              <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            ) : (
              <FileArchive className="h-4 w-4 stroke-[2.25]" aria-hidden="true" />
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

      <div className="rounded-lg border border-[var(--border-default)] bg-[var(--surface-panel)] overflow-hidden divide-y divide-[var(--border-subtle)]">
        {/* Included files & Install steps */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-subtle)] bg-[var(--surface-recessed)]">
          <div className="lg:col-span-7 p-5 sm:p-6">
            <h3 className="mb-3 font-display text-sm font-semibold text-[var(--text-primary)]">
              Included in your download
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs text-[var(--text-secondary)]">
              {includedFiles.map((file) => (
                <li key={file.name} className="leading-relaxed">
                  <code className="font-mono text-[var(--text-primary)]">
                    {file.name}
                  </code>{' '}
                  — {file.note}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 p-5 sm:p-6">
            <h3 className="mb-3 font-display text-sm font-semibold text-[var(--text-primary)]">
              How to install
            </h3>
            <ol className="space-y-2 text-xs sm:text-[13px] leading-relaxed text-[var(--text-secondary)]">
              <li>
                <span className="font-mono-num text-[var(--accent-info)] mr-2">
                  1.
                </span>
                Unzip <code className="font-mono text-[var(--text-primary)]">instantfavicon-pack.zip</code>.
              </li>
              <li>
                <span className="font-mono-num text-[var(--accent-info)] mr-2">
                  2.
                </span>
                Move all 8 files into your site&apos;s root or{' '}
                <code className="font-mono text-[var(--text-primary)]">public/</code> folder.
              </li>
              <li>
                <span className="font-mono-num text-[var(--accent-info)] mr-2">
                  3.
                </span>
                Copy the code snippet below into your{' '}
                <code className="font-mono text-[var(--text-primary)]">&lt;head&gt;</code> or layout file.
              </li>
            </ol>
          </div>
        </div>

        {/* Framework Code Snippets */}
        <div className="p-5 sm:p-6 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Framework integration snippets"
              className="inline-flex flex-wrap items-center gap-1 rounded-md bg-[var(--surface-recessed)] p-1"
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
                    className={`inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1.5 rounded px-3 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border-default)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{fw.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              {config.cacheBust && (
                <span className="font-mono-num text-xs text-[var(--accent-info)]">
                  ?v=2 enabled
                </span>
              )}
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-elevated)] px-4 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)] active:scale-[0.98] transition-[background-color,transform] duration-150 whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check
                      className="h-3.5 w-3.5 text-[var(--status-pass)]"
                      aria-hidden="true"
                    />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy
                      className="h-3.5 w-3.5 text-[var(--text-secondary)]"
                      aria-hidden="true"
                    />
                    <span>Copy Snippet</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <pre className="overflow-x-auto rounded-md bg-[var(--surface-recessed)] p-4 sm:p-5 font-mono text-xs sm:text-[13px] leading-relaxed text-[var(--text-primary)]">
            <code>{snippetCode}</code>
          </pre>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[var(--text-muted)]">
            <span>
              Works with HTML, Next.js, Astro, Vite, React, Vue, SvelteKit, Django, Rails, and WordPress.
            </span>
            <button
              type="button"
              onClick={onDownloadZip}
              className="inline-flex min-h-[36px] items-center gap-1.5 font-medium text-[var(--text-primary)] hover:text-[var(--accent-lime)] transition-colors"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download bundle</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
