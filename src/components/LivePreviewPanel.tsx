import { useState } from 'react';
import { Eye, Globe, Moon, Plus, Search, Smartphone, Sun, X } from 'lucide-react';
import { FaviconConfig } from '../types/favicon';
import { FaviconCanvas } from './FaviconCanvas';

interface LivePreviewPanelProps {
  config: FaviconConfig;
  onUpdate: (patch: Partial<FaviconConfig>) => void;
}

export function LivePreviewPanel({ config, onUpdate }: LivePreviewPanelProps) {
  const [showSafeZone, setShowSafeZone] = useState(true);
  const [serpDark, setSerpDark] = useState(true);
  const [ladderDarkSim, setLadderDarkSim] = useState(false);

  const ladderSizes = [
    { size: 16, label: '16px', caption: 'Tab' },
    { size: 32, label: '32px', caption: 'Retina' },
    { size: 48, label: '48px', caption: 'Shortcut' },
    { size: 180, label: '180px', caption: 'Apple Touch' },
  ];

  return (
    <section
      id="previews"
      aria-label="Live multi-surface icon previews"
      className="space-y-6 scroll-mt-20"
    >
      {/* Top Row: Browser Tabs (Light & Dark) + Editable Page Title */}
      <div className="rounded-md border border-white/10 bg-[#0F1113]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3.5 sm:px-5">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              Browser Tabs
            </h2>
            <p className="text-xs text-[#828282]">
              Light Chrome &amp; Dark Arc tabs · 16×16px
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="preview-page-title" className="sr-only">
              Tab page title
            </label>
            <input
              id="preview-page-title"
              type="text"
              value={config.pageTitle}
              onChange={(e) => onUpdate({ pageTitle: e.target.value })}
              placeholder="Page title..."
              className="h-9 w-full sm:w-56 rounded-md border border-white/10 bg-[#1C1E21] px-3 text-xs text-white placeholder:text-[#828282]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/[0.06]">
          {/* Light Mode Browser Tab */}
          <div className="p-4 sm:p-5">
            <div className="mb-2.5 flex items-center justify-between text-xs text-[#828282]">
              <span className="inline-flex items-center gap-1.5">
                <Sun className="h-3.5 w-3.5" />
                <span>Light Mode Tab</span>
              </span>
              <span className="font-mono-num">16px</span>
            </div>

            <div className="overflow-hidden rounded-md border border-black/15 bg-[#DEE1E6]">
              {/* Tab Strip */}
              <div className="flex items-end gap-1 px-2 pt-2">
                <div className="flex h-8 min-w-0 max-w-[210px] flex-1 items-center justify-between gap-2 rounded-t-md bg-white px-2.5 text-[#1F1F1F]">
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
                  <X className="h-3 w-3 shrink-0 text-[#5F6368]" />
                </div>
                <div className="hidden sm:flex h-7 w-28 items-center gap-1.5 px-2.5 text-[#5F6368]">
                  <Globe className="h-3 w-3 shrink-0" />
                  <span className="truncate text-[11px]">Docs</span>
                </div>
                <Plus className="mb-1.5 ml-0.5 h-3.5 w-3.5 shrink-0 text-[#5F6368]" />
              </div>
              {/* URL Bar */}
              <div className="border-t border-black/5 bg-white px-2.5 py-1.5">
                <div className="flex h-6 items-center rounded-full bg-[#F1F3F4] px-3 text-[11px] text-[#5F6368]">
                  <span className="truncate">https://{config.domainUrl || 'example.com'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Dark Mode Browser Tab */}
          <div className="p-4 sm:p-5">
            <div className="mb-2.5 flex items-center justify-between text-xs text-[#828282]">
              <span className="inline-flex items-center gap-1.5">
                <Moon className="h-3.5 w-3.5 text-[#B4CDFF]" />
                <span>Dark Mode Tab</span>
              </span>
              <span className="font-mono-num">
                {config.darkModeAdaptive ? 'Adaptive SVG' : '16px'}
              </span>
            </div>

            <div className="overflow-hidden rounded-md border border-white/10 bg-[#141619]">
              <div className="flex items-end gap-1 px-2 pt-2">
                <div className="flex h-8 min-w-0 max-w-[210px] flex-1 items-center justify-between gap-2 rounded-t-md bg-[#282B30] px-2.5 text-white">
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
                  <X className="h-3 w-3 shrink-0 text-[#9AA0A6]" />
                </div>
                <div className="hidden sm:flex h-7 w-28 items-center gap-1.5 px-2.5 text-[#9AA0A6]">
                  <Globe className="h-3 w-3 shrink-0" />
                  <span className="truncate text-[11px]">Docs</span>
                </div>
                <Plus className="mb-1.5 ml-0.5 h-3.5 w-3.5 shrink-0 text-[#9AA0A6]" />
              </div>
              <div className="border-t border-white/[0.06] bg-[#282B30] px-2.5 py-1.5">
                <div className="flex h-6 items-center rounded-full bg-[#1C1E21] px-3 text-[11px] text-[#9AA0A6]">
                  <span className="truncate">https://{config.domainUrl || 'example.com'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: Google SERP + Mobile Home Screens */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Google Search Result (SERP) */}
        <div className="xl:col-span-7 rounded-md border border-white/10 bg-[#0F1113]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-[#828282]" />
              <h2 className="font-display text-base font-bold text-white">
                Google Search Result
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                aria-label="Preview domain name"
                value={config.domainUrl}
                onChange={(e) => onUpdate({ domainUrl: e.target.value })}
                placeholder="domain.dev"
                className="h-8 w-44 rounded-md border border-white/10 bg-[#1C1E21] px-2.5 font-mono-num text-xs text-white"
              />
              <button
                type="button"
                onClick={() => setSerpDark((v) => !v)}
                aria-pressed={serpDark}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/10 bg-[#1C1E21] px-3 text-xs text-white/85 hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                {serpDark ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
                <span>{serpDark ? 'Dark' : 'Light'}</span>
              </button>
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div
              className={`rounded-md border p-4 transition-colors ${
                serpDark
                  ? 'border-white/10 bg-[#202124] text-[#BDC1C6]'
                  : 'border-black/10 bg-white text-[#4D5156]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                    serpDark
                      ? 'border-white/15 bg-[#303134]'
                      : 'border-black/10 bg-[#F1F3F4]'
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
                      serpDark ? 'text-[#DADCE0]' : 'text-[#202124]'
                    }`}
                  >
                    {config.appName || 'InstantFavicon'}
                  </p>
                  <p
                    className={`truncate text-xs ${
                      serpDark ? 'text-[#9AA0A6]' : 'text-[#4D5156]'
                    }`}
                  >
                    https://{config.domainUrl || 'instantfavicon.dev'}
                  </p>
                </div>
              </div>

              <h3
                className={`mt-2 text-lg font-medium leading-snug ${
                  serpDark ? 'text-[#8AB4F8]' : 'text-[#1A0DAB]'
                }`}
              >
                {config.pageTitle || 'InstantFavicon — Ship Icons Fast'}
              </h3>
              <p className="mt-1 text-xs leading-relaxed">
                Generate multi-resolution favicon.ico, adaptive dark-mode SVGs, and Apple/Android
                app icons directly in your browser with zero uploads.
              </p>
            </div>
          </div>
        </div>

        {/* Mobile Home Screen (iOS + Android Maskable Safe-Zone) */}
        <div className="xl:col-span-5 rounded-md border border-white/10 bg-[#0F1113]">
          <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-[#828282]" />
              <h2 className="font-display text-base font-bold text-white">
                Mobile Home Screen
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowSafeZone((v) => !v)}
              aria-pressed={showSafeZone}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                showSafeZone
                  ? 'border-[#B4CDFF] bg-[#B4CDFF]/15 text-white'
                  : 'border-white/10 bg-[#1C1E21] text-[#828282] hover:text-white'
              }`}
            >
              <Eye className="h-3 w-3" />
              <span>Safe-Zone</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 p-4 sm:p-5">
            {/* iOS Icon */}
            <div className="flex flex-col items-center justify-center rounded-md border border-white/[0.07] bg-gradient-to-b from-[#1A1D24] to-[#111317] p-4">
              <div className="overflow-hidden rounded-[14px] shadow-md ring-1 ring-white/10">
                <FaviconCanvas
                  config={config}
                  size={180}
                  displaySize={60}
                  testId="ios-home-canvas"
                />
              </div>
              <span className="mt-2 max-w-full truncate text-xs font-medium text-white">
                {config.shortName || 'App'}
              </span>
              <span className="mt-0.5 text-[11px] text-[#828282]">iOS · 180px</span>
            </div>

            {/* Android Adaptive / Maskable Icon */}
            <div className="flex flex-col items-center justify-center rounded-md border border-white/[0.07] bg-gradient-to-b from-[#1A1D24] to-[#111317] p-4">
              <div className="relative flex h-[60px] w-[60px] items-center justify-center overflow-hidden rounded-full ring-1 ring-white/10">
                <FaviconCanvas
                  config={config}
                  size={192}
                  displaySize={60}
                  testId="android-home-canvas"
                />
                {showSafeZone && (
                  <div
                    aria-label="Android maskable 80% safe-zone guide"
                    data-testid="safe-zone-overlay"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <div className="h-[48px] w-[48px] rounded-full border border-dashed border-[#D1FE17]" />
                  </div>
                )}
              </div>
              <span className="mt-2 max-w-full truncate text-xs font-medium text-white">
                {config.shortName || 'App'}
              </span>
              <span className="mt-0.5 text-[11px] text-[#828282]">Android · 192px</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Crispness Size Ladder */}
      <div className="rounded-md border border-white/10 bg-[#0F1113]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3.5 sm:px-5">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              Size Ladder &amp; Crispness
            </h2>
            <p className="text-xs text-[#828282]">
              Actual pixel scaling over transparency grid
            </p>
          </div>

          {config.darkModeAdaptive && (
            <button
              type="button"
              onClick={() => setLadderDarkSim((v) => !v)}
              aria-pressed={ladderDarkSim}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                ladderDarkSim
                  ? 'border-[#B4CDFF] bg-[#B4CDFF]/15 text-white'
                  : 'border-white/10 bg-[#1C1E21] text-[#828282] hover:text-white'
              }`}
            >
              <Moon className="h-3 w-3" />
              <span>{ladderDarkSim ? 'Previewing Dark SVG' : 'Simulate Dark SVG'}</span>
            </button>
          )}
        </div>

        <div className="checkerboard-grid flex flex-wrap items-end justify-around gap-6 rounded-b-md p-6 sm:p-8">
          {ladderSizes.map(({ size, label, caption }) => {
            // Keep 180px true-to-size on desktop and cleanly bounded on small mobile widths
            const displaySize = size === 180 ? 144 : size;
            return (
              <div key={size} className="flex flex-col items-center gap-2.5">
                <div className="flex items-center justify-center rounded border border-white/10 bg-black/25 p-2">
                  <FaviconCanvas
                    config={config}
                    size={size}
                    displaySize={displaySize}
                    simulateDarkMode={ladderDarkSim && config.darkModeAdaptive}
                    testId={`ladder-canvas-${size}`}
                  />
                </div>
                <div className="text-center">
                  <p className="font-mono-num text-xs font-semibold text-white">
                    {label}
                  </p>
                  <p className="text-[11px] text-[#828282]">{caption}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
