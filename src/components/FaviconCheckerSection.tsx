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

function StatusLabel({ status }: { status: AuditStatus }) {
  if (status === 'pass') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-pass)] shrink-0">
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        <span>Passed</span>
      </span>
    );
  }
  if (status === 'warn') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-warn)] shrink-0">
        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
        <span>Improve</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-fail)] shrink-0">
      <XCircle className="h-4 w-4" aria-hidden="true" />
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
  const [findingsFilter, setFindingsFilter] = useState<'all' | 'issues'>('all');

  const runCheck = async (targetUrl: string) => {
    const trimmed = targetUrl.trim();
    if (!trimmed) {
      setError('Enter a domain or URL to check (e.g. stripe.com).');
      return;
    }

    setError(null);
    setIsLoading(true);
    setFindingsFilter('all');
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

  const warnCount = report
    ? report.checks.filter((c) => c.status === 'warn').length
    : 0;
  const failCount = report
    ? report.checks.filter((c) => c.status === 'fail').length
    : 0;
  const issueCount = warnCount + failCount;
  const visibleChecks = report
    ? findingsFilter === 'issues'
      ? report.checks.filter((c) => c.status !== 'pass')
      : report.checks
    : [];

  return (
    <section
      id="checker"
      aria-label="Favicon checker and live site tester"
      className="scroll-mt-20 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            Favicon Checker &amp; Live Tester
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Audit any public URL for missing icon sizes, dark-mode SVG support, and Google Search readiness.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-muted)]">
          <span>Try:</span>
          {SAMPLE_SITES.map((site, idx) => (
            <span key={site} className="inline-flex items-center gap-2">
              {idx > 0 && <span aria-hidden="true">·</span>}
              <button
                type="button"
                onClick={() => handleSampleClick(site)}
                disabled={isLoading}
                className="min-h-[32px] font-medium text-[var(--accent-info)] hover:text-white hover:underline underline-offset-4 transition-colors disabled:opacity-50"
              >
                {site}
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-[var(--border-default)] bg-[var(--surface-panel)] overflow-hidden">
        {/* Form Header */}
        <form
          onSubmit={handleSubmit}
          className="border-b border-[var(--border-subtle)] p-4 sm:p-6 space-y-3"
        >
          <label
            htmlFor="checker-url-input"
            className="block text-xs font-semibold text-[var(--text-primary)]"
          >
            Website URL
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Globe
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                id="checker-url-input"
                type="text"
                inputMode="url"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  if (error) setError(null);
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'checker-url-error' : 'checker-url-hint'}
                placeholder="https://yourwebsite.com"
                className={`h-11 w-full rounded-md border bg-[var(--surface-elevated)] pl-10 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] ${
                  error
                    ? 'border-red-400/60'
                    : 'border-[var(--border-default)] focus:border-[var(--accent-info)]'
                }`}
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--accent-info)]/50 bg-[var(--accent-info-bg)] px-6 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent-info)] hover:bg-[var(--accent-info)]/25 active:scale-[0.98] disabled:opacity-60 transition-[background-color,border-color,transform] duration-150 whitespace-nowrap shrink-0"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-info)]" aria-hidden="true" />
                  <span>Checking...</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 text-[var(--accent-info)]" aria-hidden="true" />
                  <span>Check Website</span>
                </>
              )}
            </button>
          </div>

          {error ? (
            <p
              id="checker-url-error"
              role="alert"
              className="flex items-center gap-1.5 text-xs font-medium text-[var(--status-fail)]"
            >
              <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          ) : (
            <p id="checker-url-hint" className="text-xs text-[var(--text-muted)]">
              Accepts public http:// and https:// addresses only. Local or private network addresses are blocked.
            </p>
          )}
        </form>

        {/* Empty State */}
        {!report && !isLoading && (
          <div className="p-5 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm">
              <div>
                <p className="font-semibold text-[var(--text-primary)]">
                  <span className="font-mono-num text-[var(--accent-info)] mr-2">01.</span>
                  HTML &amp; Manifest Audit
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Scans <code className="font-mono text-[var(--text-primary)]">&lt;head&gt;</code> icon tags,{' '}
                  <code className="font-mono text-[var(--text-primary)]">/favicon.ico</code> frames, Apple Touch icons, and{' '}
                  <code className="font-mono text-[var(--text-primary)]">site.webmanifest</code>.
                </p>
              </div>
              <div>
                <p className="font-semibold text-[var(--text-primary)]">
                  <span className="font-mono-num text-[var(--accent-info)] mr-2">02.</span>
                  Dark Mode &amp; SERP Check
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Verifies vector SVG support,{' '}
                  <code className="font-mono text-[var(--text-primary)]">prefers-color-scheme: dark</code> CSS, and Google Search ≥48px compliance.
                </p>
              </div>
              <div>
                <p className="font-semibold text-[var(--text-primary)]">
                  <span className="font-mono-num text-[var(--accent-info)] mr-2">03.</span>
                  One-Click Fix in Studio
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Import your site&apos;s current icon directly into the generator to export every missing size in one click.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Loading Skeleton (geometry-matched to prevent CLS) */}
        {isLoading && (
          <div className="divide-y divide-[var(--border-subtle)]" aria-busy="true" aria-label="Loading favicon audit">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6">
              <div className="flex items-center gap-3.5">
                <div className="h-12 w-12 animate-pulse rounded-md bg-white/10" />
                <div className="space-y-2">
                  <div className="h-4 w-56 animate-pulse rounded bg-white/10" />
                  <div className="h-3 w-40 animate-pulse rounded bg-white/[0.06]" />
                </div>
              </div>
              <div className="h-10 w-44 animate-pulse rounded-full bg-white/10" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 sm:p-6">
              <div className="h-20 animate-pulse rounded-md bg-white/[0.06]" />
              <div className="h-20 animate-pulse rounded-md bg-white/[0.06]" />
              <div className="h-20 animate-pulse rounded-md bg-white/[0.06]" />
            </div>
            <div className="space-y-2.5 p-5 sm:p-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-14 animate-pulse rounded-md bg-white/[0.05]" />
              ))}
            </div>
          </div>
        )}

        {/* Populated Results */}
        {report && !isLoading && (
          <div className="divide-y divide-[var(--border-subtle)] animate-fade-up">
            {/* Summary Strip + Fix CTA */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[var(--surface-recessed)] p-5 sm:p-6">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="checkerboard-grid flex h-12 w-12 shrink-0 items-center justify-center rounded-md ring-1 ring-[var(--border-default)] p-1.5">
                  {report.primaryPreviewDataUrl ? (
                    <img
                      src={report.primaryPreviewDataUrl}
                      alt={`${parsedHost} favicon`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <Globe className="h-5 w-5 text-[var(--text-muted)]" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-display text-base font-bold text-[var(--text-primary)]">
                    {report.pageTitle}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--text-secondary)]">
                    <span className="truncate">{parsedHost}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num text-[var(--status-pass)]">
                      {report.passedCount}/{report.totalCount} passed
                    </span>
                    {warnCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num text-[var(--status-warn)]">
                          {warnCount} to improve
                        </span>
                      </>
                    )}
                    {failCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num text-[var(--status-fail)]">
                          {failCount} missing
                        </span>
                      </>
                    )}
                    {report.themeColor && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1.5 font-mono-num">
                          <span
                            className="inline-block h-2.5 w-2.5 rounded-full ring-1 ring-white/25"
                            style={{ backgroundColor: report.themeColor }}
                            aria-hidden="true"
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
                className="inline-flex h-11 sm:h-10 items-center justify-center gap-2 rounded-full bg-[var(--accent-lime)] px-5 text-xs sm:text-sm font-semibold text-[var(--accent-lime-ink)] hover:brightness-95 active:scale-[0.98] transition-[filter,transform] duration-150 whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Fix &amp; Import into Studio</span>
              </button>
            </div>

            {/* Live Render Test */}
            <div className="p-5 sm:p-6 space-y-3">
              <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                Live site render test
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-md bg-[#DEE1E6] p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-xs text-[#4D5156]">
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Light Tab</span>
                  </div>
                  <div className="flex h-9 items-center gap-2 rounded bg-white px-2.5 text-[#1F1F1F]">
                    {report.primaryPreviewDataUrl ? (
                      <img
                        src={report.primaryPreviewDataUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-4 w-4 shrink-0 object-contain"
                      />
                    ) : (
                      <Globe className="h-4 w-4 shrink-0 text-[#5F6368]" aria-hidden="true" />
                    )}
                    <span className="truncate text-xs font-medium">
                      {report.pageTitle}
                    </span>
                  </div>
                </div>

                <div className="rounded-md bg-[#111317] p-3 ring-1 ring-white/10">
                  <div className="mb-2 flex items-center gap-1.5 text-xs text-[#A8B0BD]">
                    <Moon className="h-3.5 w-3.5 text-[var(--accent-info)]" aria-hidden="true" />
                    <span>Dark Tab</span>
                  </div>
                  <div className="flex h-9 items-center gap-2 rounded bg-[#262A31] px-2.5 text-white">
                    {report.primaryPreviewDataUrl ? (
                      <img
                        src={report.primaryPreviewDataUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-4 w-4 shrink-0 object-contain"
                      />
                    ) : (
                      <Globe className="h-4 w-4 shrink-0 text-[#A8B0BD]" aria-hidden="true" />
                    )}
                    <span className="truncate text-xs font-medium">
                      {report.pageTitle}
                    </span>
                  </div>
                </div>

                <div className="flex items-center rounded-md bg-[#202124] p-3 ring-1 ring-white/10">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#303134] ring-1 ring-white/15">
                      {report.primaryPreviewDataUrl ? (
                        <img
                          src={report.primaryPreviewDataUrl}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-4 w-4 object-contain"
                        />
                      ) : (
                        <Globe className="h-3.5 w-3.5 text-[#A8B0BD]" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs text-[#E8EAED]">{parsedHost}</p>
                      <p className="truncate text-xs font-medium text-[#8AB4F8]">
                        {report.pageTitle}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Audit Findings with Filter */}
            <div className="p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  Audit findings &amp; how to improve
                </h3>

                <div
                  role="tablist"
                  aria-label="Filter audit findings"
                  className="inline-flex items-center gap-1 rounded-md bg-[var(--surface-recessed)] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={findingsFilter === 'all'}
                    onClick={() => setFindingsFilter('all')}
                    className={`min-h-[36px] rounded px-3 text-xs font-medium transition-colors duration-150 ${
                      findingsFilter === 'all'
                        ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border-default)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    All ({report.totalCount})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={findingsFilter === 'issues'}
                    onClick={() => setFindingsFilter('issues')}
                    className={`min-h-[36px] rounded px-3 text-xs font-medium transition-colors duration-150 ${
                      findingsFilter === 'issues'
                        ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border-default)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Issues ({issueCount})
                  </button>
                </div>
              </div>

              {visibleChecks.length === 0 ? (
                <div className="rounded-md bg-[var(--surface-recessed)] px-4 py-6 text-center text-sm text-[var(--status-pass)]">
                  All 5 checks passed—no issues found.
                </div>
              ) : (
                <div className="divide-y divide-[var(--border-subtle)] rounded-md bg-[var(--surface-recessed)]">
                  {visibleChecks.map((item) => (
                    <div key={item.id} className="p-4 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-baseline gap-2 min-w-0">
                          <span className="text-sm font-semibold text-[var(--text-primary)]">
                            {item.title}
                          </span>
                          <span className="text-xs text-[var(--text-muted)]">
                            · {item.category}
                          </span>
                        </div>
                        <StatusLabel status={item.status} />
                      </div>
                      <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                        {item.detail}
                      </p>
                      {item.improvement && (
                        <p className="text-xs text-[var(--accent-info)] leading-relaxed">
                          Fix: {item.improvement}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Detected Files Table */}
            {report.assets.length > 0 && (
              <div className="p-5 sm:p-6 space-y-3">
                <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  Detected icon files ({report.assets.length})
                </h3>
                <div className="overflow-x-auto rounded-md bg-[var(--surface-recessed)]">
                  <table className="w-full min-w-[600px] text-left text-xs">
                    <thead className="border-b border-[var(--border-default)] text-xs text-[var(--text-muted)]">
                      <tr>
                        <th className="px-3.5 py-2.5 font-medium">Preview</th>
                        <th className="px-3.5 py-2.5 font-medium">Rel / URL</th>
                        <th className="px-3.5 py-2.5 font-medium">Format</th>
                        <th className="px-3.5 py-2.5 font-medium">Dimensions</th>
                        <th className="px-3.5 py-2.5 font-medium text-right">Size</th>
                        <th className="px-3.5 py-2.5 font-medium text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {report.assets.map((asset, idx) => {
                        const dimText =
                          asset.dimensions.length > 0
                            ? asset.dimensions.map((d) => `${d.width}×${d.height}`).join(', ')
                            : asset.declaredSizes || (asset.format === 'svg' ? 'Vector' : '—');
                        return (
                          <tr
                            key={`${asset.url}-${idx}`}
                            className="h-11 hover:bg-white/[0.03] transition-colors"
                          >
                            <td className="px-3.5 py-2">
                              <div className="checkerboard-grid flex h-8 w-8 items-center justify-center rounded ring-1 ring-white/10 p-0.5">
                                {asset.previewDataUrl ? (
                                  <img
                                    src={asset.previewDataUrl}
                                    alt=""
                                    referrerPolicy="no-referrer"
                                    className="h-full w-full object-contain"
                                  />
                                ) : (
                                  <span className="text-xs text-[var(--text-muted)]">—</span>
                                )}
                              </div>
                            </td>
                            <td className="px-3.5 py-2 max-w-[320px]">
                              <p className="truncate font-medium text-[var(--text-primary)]">
                                {asset.rel}
                              </p>
                              {asset.url.startsWith('http') ? (
                                <a
                                  href={asset.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 max-w-full truncate font-mono text-xs text-[var(--text-muted)] hover:text-[var(--accent-info)]"
                                >
                                  <span className="truncate">{asset.url}</span>
                                  <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                                </a>
                              ) : (
                                <span className="font-mono text-xs text-[var(--text-muted)]">
                                  {asset.url}
                                </span>
                              )}
                            </td>
                            <td className="px-3.5 py-2 font-mono uppercase text-[var(--text-primary)]">
                              {asset.format}
                            </td>
                            <td className="px-3.5 py-2 font-mono-num text-[var(--text-secondary)]">
                              {dimText}
                            </td>
                            <td className="px-3.5 py-2 text-right font-mono-num text-[var(--text-secondary)]">
                              {asset.ok ? formatBytes(asset.byteLength) : '—'}
                            </td>
                            <td className="px-3.5 py-2 text-right font-mono-num font-medium">
                              <span
                                className={
                                  asset.ok
                                    ? 'text-[var(--status-pass)]'
                                    : 'text-[var(--status-fail)]'
                                }
                              >
                                {asset.ok ? `OK ${asset.status}` : asset.status ? `ERR ${asset.status}` : 'ERR'}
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
      </div>
    </section>
  );
}
