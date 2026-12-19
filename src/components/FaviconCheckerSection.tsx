import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Globe,
  Loader2,
  Moon,
  Search,
  Sparkles,
  Sun,
  XCircle,
} from 'lucide-react';
import type { AuditStatus, FaviconAuditReport } from '../utils/faviconAudit';

interface FaviconCheckerSectionProps {
  onImportIntoGenerator: (params: {
    imageDataUrl: string | null;
    imageName: string;
    isSvg: boolean;
    pageTitle: string;
    domainUrl: string;
    themeColor: string | null;
    appName: string;
  }) => void;
}

const SAMPLE_SITES = ['github.com', 'stripe.com', 'vercel.com'];

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function StatusBadge({ status }: { status: AuditStatus }) {
  if (status === 'pass') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#D1FE17] shrink-0">
        <CheckCircle2 className="h-3.5 w-3.5" />
        <span>Passed</span>
      </span>
    );
  }
  if (status === 'warn') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-300 shrink-0">
        <AlertTriangle className="h-3.5 w-3.5" />
        <span>Improve</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-red-400 shrink-0">
      <XCircle className="h-3.5 w-3.5" />
      <span>Missing</span>
    </span>
  );
}

export function FaviconCheckerSection({
  onImportIntoGenerator,
}: FaviconCheckerSectionProps) {
  const [urlInput, setUrlInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<FaviconAuditReport | null>(null);

  const runCheck = async (targetUrl: string) => {
    const trimmed = targetUrl.trim();
    if (!trimmed) {
      setError('Enter a domain or URL to check (e.g. stripe.com).');
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      const res = await fetch('/api/check-favicon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      });

      const data = (await res.json()) as FaviconAuditReport & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `Request failed with HTTP ${res.status}`);
      }
      setReport(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to check that URL right now.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runCheck(urlInput);
  };

  const handleSampleClick = (domain: string) => {
    setUrlInput(`https://${domain}`);
    void runCheck(`https://${domain}`);
  };

  const handleImport = () => {
    if (!report) return;
    let hostname = 'site';
    try {
      hostname = new URL(report.finalUrl).hostname;
    } catch {
      hostname = report.submittedUrl;
    }
    const isSvg = Boolean(
      report.primarySvgOrPngDataUrl?.startsWith('data:image/svg+xml')
    );

    onImportIntoGenerator({
      imageDataUrl: report.primarySvgOrPngDataUrl,
      imageName: `${hostname}-favicon.${isSvg ? 'svg' : 'png'}`,
      isSvg,
      pageTitle: report.pageTitle,
      domainUrl: hostname,
      themeColor: report.themeColor,
      appName: report.manifest.name || report.pageTitle || hostname,
    });
  };

  const parsedHost = (() => {
    if (!report) return '';
    try {
      return new URL(report.finalUrl).hostname;
    } catch {
      return report.submittedUrl;
    }
  })();

  return (
    <section
      id="checker"
      aria-label="Favicon checker and live site tester"
      className="rounded-md border border-white/10 bg-[#0F1113] scroll-mt-20"
    >
      {/* Top Form Header */}
      <div className="border-b border-white/[0.06] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              Favicon Checker &amp; Live Tester
            </h2>
            <p className="mt-0.5 text-xs text-[#828282]">
              Submit any public URL to audit missing icon sizes, dark-mode SVG support, and Google Search readiness.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#828282]">
            <span>Try:</span>
            {SAMPLE_SITES.map((site, idx) => (
              <span key={site} className="inline-flex items-center gap-2">
                {idx > 0 && <span aria-hidden="true">·</span>}
                <button
                  type="button"
                  onClick={() => handleSampleClick(site)}
                  disabled={isLoading}
                  className="text-[#B4CDFF] hover:text-white hover:underline underline-offset-4 transition-colors disabled:opacity-50"
                >
                  {site}
                </button>
              </span>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <label htmlFor="checker-url-input" className="sr-only">
            Website URL to check
          </label>
          <div className="relative flex-1">
            <Globe className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#828282]" />
            <input
              id="checker-url-input"
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://yourwebsite.com"
              className="h-10 w-full rounded-md border border-white/10 bg-[#1C1E21] pl-10 pr-3 text-sm text-white placeholder:text-[#828282]"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[#B4CDFF]/40 bg-[#1C1E21] px-5 text-xs sm:text-sm font-semibold text-white hover:bg-[#B4CDFF]/15 hover:border-[#B4CDFF] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#B4CDFF]" />
                <span>Checking...</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4 text-[#B4CDFF]" />
                <span>Check Website</span>
              </>
            )}
          </button>
        </form>

        {error && (
          <div
            role="alert"
            className="rounded-md border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
          >
            {error}
          </div>
        )}
      </div>

      {/* Empty State before first check */}
      {!report && !isLoading && (
        <div className="p-4 sm:p-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#828282]">
            <div>
              <p className="font-medium text-white">1. HTML &amp; Manifest Audit</p>
              <p className="mt-1 leading-relaxed">
                Scans <code className="font-mono text-white/80">&lt;head&gt;</code> icon tags,{' '}
                <code className="font-mono text-white/80">/favicon.ico</code>, Apple Touch icons, and{' '}
                <code className="font-mono text-white/80">site.webmanifest</code>.
              </p>
            </div>
            <div>
              <p className="font-medium text-white">2. Dark Mode &amp; SERP Check</p>
              <p className="mt-1 leading-relaxed">
                Verifies vector SVG support,{' '}
                <code className="font-mono text-white/80">prefers-color-scheme: dark</code> CSS, and Google Search ≥48px compliance.
              </p>
            </div>
            <div>
              <p className="font-medium text-white">3. One-Click Fix in Studio</p>
              <p className="mt-1 leading-relaxed">
                Import your site&apos;s current icon directly into the generator to export any missing sizes in one click.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="p-5 space-y-3" aria-busy="true">
          <div className="h-5 w-48 animate-pulse rounded bg-white/10" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="h-24 animate-pulse rounded bg-white/[0.05]" />
            <div className="h-24 animate-pulse rounded bg-white/[0.05]" />
          </div>
        </div>
      )}

      {/* Results View */}
      {report && !isLoading && (
        <div className="divide-y divide-white/[0.06]">
          {/* Summary + Fix Action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0B0C0E] p-4 sm:p-5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="checkerboard-grid flex h-11 w-11 shrink-0 items-center justify-center rounded border border-white/10 p-1.5">
                {report.primaryPreviewDataUrl ? (
                  <img
                    src={report.primaryPreviewDataUrl}
                    alt={`${parsedHost} favicon`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <Globe className="h-5 w-5 text-[#828282]" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate font-display text-sm font-bold text-white">
                    {report.pageTitle}
                  </p>
                  <span className="font-mono-num text-xs text-[#B4CDFF] shrink-0">
                    {report.passedCount}/{report.totalCount} passed
                  </span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#828282]">
                  <span className="truncate">{parsedHost}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">
                    {report.assets.filter((a) => a.ok).length} icon files reachable
                  </span>
                  {report.themeColor && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-mono-num">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-full border border-white/20"
                          style={{ backgroundColor: report.themeColor }}
                        />
                        {report.themeColor}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleImport}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#D1FE17] px-4 text-xs font-semibold text-[#1A1A1A] hover:brightness-95 transition-all whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Fix &amp; Import into Studio</span>
            </button>
          </div>

          {/* Live Tester on Actual Fetched Icon */}
          <div className="p-4 sm:p-5 space-y-3">
            <p className="text-xs font-semibold text-white">
              Live site render test
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Light Tab Test */}
              <div className="rounded border border-white/10 bg-[#DEE1E6] p-2.5">
                <div className="mb-1.5 flex items-center gap-1 text-[11px] text-[#4D5156]">
                  <Sun className="h-3 w-3" />
                  <span>Light Tab</span>
                </div>
                <div className="flex h-8 items-center gap-2 rounded bg-white px-2.5 text-[#1F1F1F]">
                  {report.primaryPreviewDataUrl ? (
                    <img
                      src={report.primaryPreviewDataUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-4 w-4 shrink-0 object-contain"
                    />
                  ) : (
                    <Globe className="h-4 w-4 shrink-0 text-[#828282]" />
                  )}
                  <span className="truncate text-xs font-medium">
                    {report.pageTitle}
                  </span>
                </div>
              </div>

              {/* Dark Tab Test */}
              <div className="rounded border border-white/10 bg-[#141619] p-2.5">
                <div className="mb-1.5 flex items-center gap-1 text-[11px] text-[#9AA0A6]">
                  <Moon className="h-3 w-3 text-[#B4CDFF]" />
                  <span>Dark Tab</span>
                </div>
                <div className="flex h-8 items-center gap-2 rounded bg-[#282B30] px-2.5 text-white">
                  {report.primaryPreviewDataUrl ? (
                    <img
                      src={report.primaryPreviewDataUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-4 w-4 shrink-0 object-contain"
                    />
                  ) : (
                    <Globe className="h-4 w-4 shrink-0 text-[#828282]" />
                  )}
                  <span className="truncate text-xs font-medium">
                    {report.pageTitle}
                  </span>
                </div>
              </div>

              {/* Google SERP Test */}
              <div className="rounded border border-white/10 bg-[#202124] p-2.5">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#303134]">
                    {report.primaryPreviewDataUrl ? (
                      <img
                        src={report.primaryPreviewDataUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-4 w-4 object-contain"
                      />
                    ) : (
                      <Globe className="h-3.5 w-3.5 text-[#828282]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[11px] text-[#DADCE0]">{parsedHost}</p>
                    <p className="truncate text-xs font-medium text-[#8AB4F8]">
                      {report.pageTitle}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 5-Point Audit & Improvement List */}
          <div className="p-4 sm:p-5 space-y-3">
            <p className="text-xs font-semibold text-white">
              Audit findings &amp; how to improve
            </p>
            <div className="divide-y divide-white/[0.06] rounded-md border border-white/10 bg-[#0B0C0E]">
              {report.checks.map((item) => (
                <div key={item.id} className="p-3.5 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-semibold text-white">
                        {item.title}
                      </span>
                      <span className="text-[11px] text-[#828282]">
                        · {item.category}
                      </span>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="text-xs text-[#A3A3A3]">{item.detail}</p>
                  {item.improvement && (
                    <p className="text-xs text-[#B4CDFF]">
                      Fix: {item.improvement}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Detected Files Table */}
          {report.assets.length > 0 && (
            <div className="p-4 sm:p-5 space-y-2.5">
              <p className="text-xs font-semibold text-white">
                Detected icon files ({report.assets.length})
              </p>
              <div className="overflow-x-auto rounded-md border border-white/10 bg-[#0B0C0E]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 text-[11px] text-[#828282]">
                    <tr>
                      <th className="px-3 py-2 font-medium">Preview</th>
                      <th className="px-3 py-2 font-medium">Rel / Tag</th>
                      <th className="px-3 py-2 font-medium">Format</th>
                      <th className="px-3 py-2 font-medium">Dimensions</th>
                      <th className="px-3 py-2 font-medium text-right">Size</th>
                      <th className="px-3 py-2 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {report.assets.map((asset, idx) => {
                      const dimText =
                        asset.dimensions.length > 0
                          ? asset.dimensions.map((d) => `${d.width}×${d.height}`).join(', ')
                          : asset.declaredSizes || (asset.format === 'svg' ? 'Vector' : '—');
                      return (
                        <tr key={`${asset.url}-${idx}`} className="hover:bg-white/[0.02]">
                          <td className="px-3 py-2">
                            <div className="checkerboard-grid flex h-7 w-7 items-center justify-center rounded border border-white/10 p-0.5">
                              {asset.previewDataUrl ? (
                                <img
                                  src={asset.previewDataUrl}
                                  alt=""
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-contain"
                                />
                              ) : (
                                <span className="text-[10px] text-[#828282]">—</span>
                              )}
                            </div>
                          </td>
                          <td className="px-3 py-2 max-w-[220px]">
                            <p className="truncate font-medium text-white">{asset.rel}</p>
                            {asset.url.startsWith('http') ? (
                              <a
                                href={asset.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-0.5 max-w-full truncate font-mono text-[11px] text-[#828282] hover:text-[#B4CDFF]"
                              >
                                <span className="truncate">{asset.url}</span>
                                <ArrowUpRight className="h-3 w-3 shrink-0" />
                              </a>
                            ) : (
                              <span className="font-mono text-[11px] text-[#828282]">
                                {asset.url}
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2 font-mono uppercase text-white/85">
                            {asset.format}
                          </td>
                          <td className="px-3 py-2 font-mono-num text-[#A3A3A3]">
                            {dimText}
                          </td>
                          <td className="px-3 py-2 text-right font-mono-num text-[#A3A3A3]">
                            {asset.ok ? formatBytes(asset.byteLength) : '—'}
                          </td>
                          <td className="px-3 py-2 text-right font-mono-num">
                            <span
                              className={
                                asset.ok ? 'text-[#D1FE17]' : 'text-red-400'
                              }
                            >
                              {asset.status || 'ERR'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
