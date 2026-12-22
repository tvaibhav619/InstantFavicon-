import { useState } from 'react';
import {
  Eye,
  Globe,
  Moon,
  Plus,
  Redo2,
  RotateCcw,
  Search,
  Smartphone,
  Sun,
  Undo2,
  X,
} from 'lucide-react';
import { FaviconConfig } from '../types/favicon';
import { FaviconCanvas } from './FaviconCanvas';

interface LivePreviewPanelProps {
  config: FaviconConfig;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onResetDemo: () => void;
  onUpdate: (patch: Partial<FaviconConfig>) => void;
}

export function LivePreviewPanel({
  config,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onResetDemo,
  onUpdate,
}: LivePreviewPanelProps) {
  const [showSafeZone, setShowSafeZone] = useState(true);
  const [serpDark, setSerpDark] = useState(true);
  const [ladderDarkSim, setLadderDarkSim] = useState(false);

  const ladderSizes = [
    { size: 16, label: '16px', caption: 'Tab' },
    { size: 32, label: '32px', caption: 'Retina' },
    { size: 48, label: '48px', caption: 'Shortcut' },
    { size: 180, label: '180px', caption: 'Apple Touch' },
  ];

  const shapeLabel =
    config.shape.charAt(0).toUpperCase() + config.shape.slice(1);
  const bgLabel =
    config.bgMode === 'transparent'
      ? 'Transparent'
      : config.bgMode === 'solid'
        ? 'Solid bg'
        : 'Gradient bg';

  return (
    <section
      id="previews"
      aria-label="Live multi-surface icon previews"
      className="flex-1 min-w-0 space-y-5 scroll-mt-20"
    >
      {/* Contextual Studio Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
          <h2 className="font-display text-base font-semibold text-[var(--text-primary)] mr-1">
            Live Previews
          </h2>
          <span aria-hidden="true">·</span>
          <span>{shapeLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{bgLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">{config.padding}% padding</span>
          {config.envBadge !== 'none' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num text-[var(--accent-info)]">
                {config.envBadge} badge
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Undo last change"
            title="Undo (Ctrl+Z)"
            className="inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-panel)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-35 disabled:pointer-events-none active:scale-[0.98] transition-[background-color,opacity,transform] duration-150 whitespace-nowrap"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Undo</span>
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            aria-label="Redo last change"
            title="Redo (Ctrl+Shift+Z)"
            className="inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-panel)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-35 disabled:pointer-events-none active:scale-[0.98] transition-[background-color,opacity,transform] duration-150 whitespace-nowrap"
          >
            <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Redo</span>
          </button>
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-panel)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)] active:scale-[0.98] transition-[background-color,transform] duration-150 whitespace-nowrap"
          >
            <RotateCcw
              className="h-3.5 w-3.5 text-[var(--text-secondary)]"
              aria-hidden="true"
            />
            <span>Reset Demo</span>
          </button>
        </div>
      </div>

      {/* Browser Tabs (Light & Dark) */}
      <div className="rounded-lg border border-[var(--border-default)] bg-[var(--surface-panel)] overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5 sm:px-5">
          <div>
            <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
              Browser Tabs
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Light and dark mode tabs at actual 16×16px
            </p>
          </div>

          <div className="w-full sm:w-64">
            <label
              htmlFor="preview-page-title"
              className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Tab title
            </label>
            <input
              id="preview-page-title"
              type="text"
              value={config.pageTitle}
              onChange={(e) => onUpdate({ pageTitle: e.target.value })}
              placeholder="Page title..."
              className="h-10 sm:h-9 w-full rounded-md border border-[var(--border-default)] bg-[var(--surface-elevated)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)]">
          {/* Light Mode Browser Tab */}
          <div className="p-4 sm:p-5">
            <div className="mb-2.5 flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Light Mode Tab</span>
              </span>
              <span className="font-mono-num text-[var(--text-muted)]">16px</span>
            </div>

            <div className="overflow-hidden rounded-md bg-[#DEE1E6]">
              <div className="flex items-end gap-1 px-2 pt-2">
                <div className="flex h-8 min-w-0 max-w-[220px] flex-1 items-center justify-between gap-2 rounded-t-md bg-white px-2.5 text-[#1F1F1F]">
                  <div className="flex items-center gap-2 min-w-0">
                    <FaviconCanvas
                      config={config}
                      size={16}
                      displaySize={16}
                      simulateDarkMode={false}
                      testId="tab-light-canvas"
                      className="shrink-0"
                    />
                    <span className="truncate text-xs font-medium">
                      {config.pageTitle || 'Untitled Page'}
                    </span>
                  </div>
                  <X className="h-3 w-3 shrink-0 text-[#5F6368]" aria-hidden="true" />
                </div>
                <div className="hidden sm:flex h-7 w-24 items-center gap-1.5 px-2 text-[#5F6368]">
                  <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate text-xs">Docs</span>
                </div>
                <Plus className="mb-1.5 ml-0.5 h-3.5 w-3.5 shrink-0 text-[#5F6368]" aria-hidden="true" />
              </div>
              <div className="border-t border-black/5 bg-white px-2.5 py-1.5">
                <div className="flex h-7 items-center rounded-full bg-[#F1F3F4] px-3 text-xs text-[#4D5156]">
                  <span className="truncate">
                    https://{config.domainUrl || 'example.com'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Dark Mode Browser Tab */}
          <div className="p-4 sm:p-5">
            <div className="mb-2.5 flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Moon
                  className="h-3.5 w-3.5 text-[var(--accent-info)]"
                  aria-hidden="true"
                />
                <span>Dark Mode Tab</span>
              </span>
              <span className="font-mono-num text-[var(--text-muted)]">
                {config.darkModeAdaptive ? 'Adaptive SVG' : '16px'}
              </span>
            </div>

            <div className="overflow-hidden rounded-md bg-[#111317]">
              <div className="flex items-end gap-1 px-2 pt-2">
                <div className="flex h-8 min-w-0 max-w-[220px] flex-1 items-center justify-between gap-2 rounded-t-md bg-[#262A31] px-2.5 text-white">
                  <div className="flex items-center gap-2 min-w-0">
                    <FaviconCanvas
                      config={config}
                      size={16}
                      displaySize={16}
                      simulateDarkMode={config.darkModeAdaptive}
                      testId="tab-dark-canvas"
                      className="shrink-0"
                    />
                    <span className="truncate text-xs font-medium">
                      {config.pageTitle || 'Untitled Page'}
                    </span>
                  </div>
                  <X className="h-3 w-3 shrink-0 text-[#A8B0BD]" aria-hidden="true" />
                </div>
                <div className="hidden sm:flex h-7 w-24 items-center gap-1.5 px-2 text-[#A8B0BD]">
                  <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate text-xs">Docs</span>
                </div>
                <Plus className="mb-1.5 ml-0.5 h-3.5 w-3.5 shrink-0 text-[#A8B0BD]" aria-hidden="true" />
              </div>
              <div className="border-t border-white/[0.06] bg-[#262A31] px-2.5 py-1.5">
                <div className="flex h-7 items-center rounded-full bg-[#171A1F] px-3 text-xs text-[#A8B0BD]">
                  <span className="truncate">
                    https://{config.domainUrl || 'example.com'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: Google SERP + Mobile Home Screen */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Google Search Result */}
        <div className="xl:col-span-7 flex flex-col rounded-lg border border-[var(--border-default)] bg-[var(--surface-panel)] overflow-hidden">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-2">
              <Search
                className="h-4 w-4 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                Google Search Result
              </h3>
            </div>

            <div className="flex items-end gap-2">
              <div>
                <label
                  htmlFor="preview-domain-input"
                  className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Domain
                </label>
                <input
                  id="preview-domain-input"
                  type="text"
                  value={config.domainUrl}
                  onChange={(e) => onUpdate({ domainUrl: e.target.value })}
                  placeholder="domain.dev"
                  className="h-10 sm:h-9 w-40 sm:w-44 rounded-md border border-[var(--border-default)] bg-[var(--surface-elevated)] px-2.5 font-mono-num text-xs text-[var(--text-primary)]"
                />
              </div>
              <button
                type="button"
                onClick={() => setSerpDark((v) => !v)}
                aria-pressed={serpDark}
                className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-elevated)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors duration-150 whitespace-nowrap"
              >
                {serpDark ? (
                  <Moon className="h-3.5 w-3.5 text-[var(--accent-info)]" aria-hidden="true" />
                ) : (
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{serpDark ? 'Dark' : 'Light'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-1 items-center p-4 sm:p-5">
            <div
              className={`w-full rounded-md p-4 transition-colors duration-150 ${
                serpDark
                  ? 'bg-[#202124] text-[#C4C7CC]'
                  : 'bg-white text-[#4D5156] ring-1 ring-black/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                    serpDark
                      ? 'bg-[#303134] ring-1 ring-white/15'
                      : 'bg-[#F1F3F4] ring-1 ring-black/10'
                  }`}
                >
                  <FaviconCanvas
                    config={config}
                    size={18}
                    displaySize={18}
                    simulateDarkMode={serpDark && config.darkModeAdaptive}
                    testId="serp-canvas"
                  />
                </div>
                <div className="min-w-0 leading-tight">
                  <p
                    className={`truncate text-sm font-medium ${
                      serpDark ? 'text-[#E8EAED]' : 'text-[#202124]'
                    }`}
                  >
                    {config.appName || 'InstantFavicon'}
                  </p>
                  <p
                    className={`truncate text-xs ${
                      serpDark ? 'text-[#A8B0BD]' : 'text-[#4D5156]'
                    }`}
                  >
                    https://{config.domainUrl || 'instantfavicon.dev'}
                  </p>
                </div>
              </div>

              <h4
                className={`mt-2.5 text-base sm:text-lg font-medium leading-snug ${
                  serpDark ? 'text-[#8AB4F8]' : 'text-[#1A0DAB]'
                }`}
              >
                {config.pageTitle || 'InstantFavicon — Ship Icons Fast'}
              </h4>
              <p className="mt-1 text-xs leading-relaxed">
                Generate multi-resolution favicon.ico, adaptive dark-mode SVGs, and
                Apple/Android app icons directly in your browser with zero uploads.
              </p>
            </div>
          </div>
        </div>

        {/* Mobile Home Screen */}
        <div className="xl:col-span-5 flex flex-col rounded-lg border border-[var(--border-default)] bg-[var(--surface-panel)] overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-2">
              <Smartphone
                className="h-4 w-4 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                Mobile Home Screen
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setShowSafeZone((v) => !v)}
              aria-pressed={showSafeZone}
              className={`inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-[background-color,border-color,color] duration-150 whitespace-nowrap ${
                showSafeZone
                  ? 'border-[var(--accent-info)] bg-[var(--accent-info-bg)] text-[var(--text-primary)]'
                  : 'border-[var(--border-default)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Safe-Zone</span>
            </button>
          </div>

          <div className="grid flex-1 grid-cols-2 divide-x divide-[var(--border-subtle)] bg-[#0C0E13]">
            {/* iOS Icon */}
            <div className="flex flex-col items-center justify-center p-5">
              <div className="overflow-hidden rounded-[14px] shadow-md ring-1 ring-white/10">
                <FaviconCanvas
                  config={config}
                  size={180}
                  displaySize={64}
                  testId="ios-home-canvas"
                />
              </div>
              <span className="mt-2.5 max-w-full truncate text-xs font-medium text-[var(--text-primary)]">
                {config.shortName || 'App'}
              </span>
              <span className="mt-0.5 text-xs text-[var(--text-muted)]">
                iOS · 180px
              </span>
            </div>

            {/* Android Adaptive / Maskable Icon */}
            <div className="flex flex-col items-center justify-center p-5">
              <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full ring-1 ring-white/10">
                <FaviconCanvas
                  config={config}
                  size={192}
                  displaySize={64}
                  testId="android-home-canvas"
                />
                {showSafeZone && (
                  <div
                    aria-label="Android maskable 80% safe-zone guide"
                    data-testid="safe-zone-overlay"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <div className="h-[51px] w-[51px] rounded-full border border-dashed border-[var(--accent-lime)]" />
                  </div>
                )}
              </div>
              <span className="mt-2.5 max-w-full truncate text-xs font-medium text-[var(--text-primary)]">
                {config.shortName || 'App'}
              </span>
              <span className="mt-0.5 text-xs text-[var(--text-muted)]">
                Android · 192px
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Size Ladder & Crispness */}
      <div className="rounded-lg border border-[var(--border-default)] bg-[var(--surface-panel)] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5 sm:px-5">
          <div>
            <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
              Size Ladder &amp; Crispness
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Exact pixel scaling over transparency grid
            </p>
          </div>

          {config.darkModeAdaptive && (
            <button
              type="button"
              onClick={() => setLadderDarkSim((v) => !v)}
              aria-pressed={ladderDarkSim}
              className={`inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors duration-150 whitespace-nowrap ${
                ladderDarkSim
                  ? 'border-[var(--accent-info)] bg-[var(--accent-info-bg)] text-[var(--text-primary)]'
                  : 'border-[var(--border-default)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {ladderDarkSim ? 'Previewing Dark SVG' : 'Simulate Dark SVG'}
              </span>
            </button>
          )}
        </div>

        <div className="checkerboard-grid flex flex-wrap items-end justify-around gap-6 px-5 py-7 sm:p-8">
          {ladderSizes.map(({ size, label, caption }) => {
            const displaySize = size === 180 ? 128 : size;
            return (
              <div key={size} className="flex flex-col items-center gap-2.5">
                <div className="flex items-center justify-center rounded-md bg-black/35 p-2.5 ring-1 ring-white/10">
                  <FaviconCanvas
                    config={config}
                    size={size}
                    displaySize={displaySize}
                    simulateDarkMode={ladderDarkSim && config.darkModeAdaptive}
                    testId={`ladder-canvas-${size}`}
                  />
                </div>
                <div className="text-center">
                  <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                    {label}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{caption}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
