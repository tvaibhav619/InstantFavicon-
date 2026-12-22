import { useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Image as ImageIcon,
  Moon,
  RotateCcw,
  Search,
  Smile,
  Type,
  Upload,
  X,
} from 'lucide-react';
import {
  BackgroundMode,
  EMOJI_CATALOG,
  EnvBadge,
  FaviconConfig,
  FONT_OPTIONS,
  GRADIENT_PRESETS,
  IconShape,
  InputMode,
  SOLID_SWATCHES,
} from '../types/favicon';

interface ControlPanelProps {
  config: FaviconConfig;
  uploadError: string | null;
  onUpdate: (patch: Partial<FaviconConfig>) => void;
  onUploadFile: (file: File) => void;
  onClearError: () => void;
  onResetDemo: () => void;
}

const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function isValidHex(value: string): boolean {
  return HEX_COLOR_RE.test(value.trim());
}

export function ControlPanel({
  config,
  uploadError,
  onUpdate,
  onUploadFile,
  onClearError,
  onResetDemo,
}: ControlPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [emojiSearch, setEmojiSearch] = useState('');
  const [transformOpen, setTransformOpen] = useState(false);
  const [manifestOpen, setManifestOpen] = useState(false);

  const filteredEmojis = useMemo(() => {
    const q = emojiSearch.trim().toLowerCase();
    if (!q) return EMOJI_CATALOG;
    return EMOJI_CATALOG.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.keywords.some((kw) => kw.includes(q)) ||
        item.char === q
    );
  }, [emojiSearch]);

  const inputModes: { id: InputMode; label: string; icon: typeof ImageIcon }[] = [
    { id: 'image', label: 'Image / SVG', icon: ImageIcon },
    { id: 'text', label: 'Text', icon: Type },
    { id: 'emoji', label: 'Emoji', icon: Smile },
  ];

  const shapes: { id: IconShape; label: string }[] = [
    { id: 'square', label: 'Square' },
    { id: 'rounded', label: 'Rounded' },
    { id: 'circle', label: 'Circle' },
    { id: 'squircle', label: 'Squircle' },
  ];

  const bgModes: { id: BackgroundMode; label: string }[] = [
    { id: 'transparent', label: 'None' },
    { id: 'solid', label: 'Solid' },
    { id: 'gradient', label: 'Gradient' },
  ];

  const envBadges: { id: EnvBadge; label: string }[] = [
    { id: 'none', label: 'Off' },
    { id: 'DEV', label: 'DEV' },
    { id: 'STG', label: 'STG' },
    { id: 'BETA', label: 'BETA' },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadFile(file);
    }
    e.target.value = '';
  };

  const bgHexInvalid = !isValidHex(config.bgColor);
  const textHexInvalid = !isValidHex(config.textColor);
  const themeHexInvalid = !isValidHex(config.themeColor);
  const manifestBgHexInvalid = !isValidHex(config.manifestBgColor);

  return (
    <aside
      aria-label="Icon customization controls"
      className="w-full lg:w-[390px] xl:w-[410px] shrink-0 rounded-lg border border-[var(--border-default)] bg-[var(--surface-panel)] lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto"
    >
      <div className="divide-y divide-[var(--border-subtle)]">
        {/* Section 1: Source Switcher */}
        <section className="p-4 sm:p-5">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              Source
            </h2>
            <span className="text-xs text-[var(--text-muted)]">
              Paste image with Ctrl+V
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Icon source type"
            className="grid grid-cols-3 gap-1 rounded-md bg-[var(--surface-recessed)] p-1"
          >
            {inputModes.map(({ id, label, icon: Icon }) => {
              const active = config.mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onUpdate({ mode: id })}
                  className={`inline-flex min-h-[44px] sm:min-h-[38px] items-center justify-center gap-1.5 rounded px-2 text-xs font-medium transition-[background-color,color] duration-150 whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border-default)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Image / SVG Input */}
          {config.mode === 'image' && (
            <div className="mt-4 space-y-3 animate-fade-up">
              <input
                ref={fileInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleFileChange}
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
              />

              <button
                type="button"
                aria-label="Upload icon image file (PNG, JPG, WebP, or SVG)"
                onClick={() => fileInputRef.current?.click()}
                className="flex min-h-[112px] w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-[var(--border-strong)] bg-[var(--surface-recessed)] px-4 py-5 text-center hover:border-[var(--accent-info)] hover:bg-[var(--surface-elevated)] active:scale-[0.99] transition-[background-color,border-color,transform] duration-150"
              >
                <Upload className="h-5 w-5 text-[var(--accent-info)]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    Click to upload or drop an image
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    PNG, JPG, WebP, or SVG · Max 10 MB
                  </p>
                </div>
              </button>

              {uploadError && (
                <div
                  role="alert"
                  className="flex items-start justify-between gap-2 rounded-md border border-red-400/35 bg-red-500/10 px-3 py-2.5 text-xs text-red-200"
                >
                  <span className="leading-relaxed">{uploadError}</span>
                  <button
                    type="button"
                    onClick={onClearError}
                    aria-label="Dismiss upload error"
                    className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-red-200 hover:bg-red-500/20 hover:text-white transition-colors"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              {config.imageDataUrl && (
                <div className="flex items-center justify-between gap-3 rounded-md bg-[var(--surface-elevated)] px-3 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="checkerboard-grid flex h-8 w-8 shrink-0 items-center justify-center rounded p-1">
                      <img
                        src={config.imageDataUrl}
                        alt="Active icon source"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <span className="truncate text-xs font-medium text-[var(--text-primary)]">
                      {config.imageName || 'custom-image'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onResetDemo}
                    className="inline-flex min-h-[36px] items-center rounded px-2 text-xs font-medium text-[var(--accent-info)] hover:bg-white/[0.06] hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    Reset mark
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Text / Monogram Input */}
          {config.mode === 'text' && (
            <div className="mt-4 space-y-4 animate-fade-up">
              <div className="grid grid-cols-[1fr_132px] gap-3">
                <div>
                  <label
                    htmlFor="monogram-text"
                    className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Characters (1–3)
                  </label>
                  <input
                    id="monogram-text"
                    type="text"
                    maxLength={3}
                    value={config.text}
                    onChange={(e) => onUpdate({ text: e.target.value })}
                    placeholder="IF"
                    className="h-11 sm:h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--surface-elevated)] px-3 font-display text-sm font-bold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-info)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="text-color-input"
                    className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Text Color
                  </label>
                  <div
                    className={`flex h-11 sm:h-10 items-center gap-2 rounded-md border bg-[var(--surface-elevated)] px-2.5 ${
                      textHexInvalid
                        ? 'border-amber-300/70'
                        : 'border-[var(--border-default)]'
                    }`}
                  >
                    <input
                      id="text-color-picker"
                      type="color"
                      aria-label="Pick text color swatch"
                      value={textHexInvalid ? '#D1FE17' : config.textColor}
                      onChange={(e) =>
                        onUpdate({ textColor: e.target.value.toUpperCase() })
                      }
                      className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0 shrink-0"
                    />
                    <input
                      id="text-color-input"
                      type="text"
                      value={config.textColor}
                      aria-invalid={textHexInvalid}
                      onChange={(e) => onUpdate({ textColor: e.target.value })}
                      className="w-full min-w-0 bg-transparent font-mono-num text-xs text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                  {textHexInvalid && (
                    <p className="mt-1 text-xs text-[var(--status-warn)]">
                      Use #RGB or #RRGGBB
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="font-family-select"
                    className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Font
                  </label>
                  <select
                    id="font-family-select"
                    value={config.fontFamily}
                    onChange={(e) => onUpdate({ fontFamily: e.target.value })}
                    className="h-11 sm:h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--surface-elevated)] px-2.5 text-xs font-medium text-[var(--text-primary)]"
                  >
                    {FONT_OPTIONS.map((font) => (
                      <option key={font.id} value={font.id}>
                        {font.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="font-weight-select"
                    className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Weight
                  </label>
                  <select
                    id="font-weight-select"
                    value={config.fontWeight}
                    onChange={(e) => onUpdate({ fontWeight: Number(e.target.value) })}
                    className="h-11 sm:h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--surface-elevated)] px-2.5 font-mono-num text-xs font-medium text-[var(--text-primary)]"
                  >
                    <option value={400}>400 Regular</option>
                    <option value={500}>500 Medium</option>
                    <option value={600}>600 SemiBold</option>
                    <option value={700}>700 Bold</option>
                    <option value={800}>800 ExtraBold</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <label
                      htmlFor="font-size-slider"
                      className="font-medium text-[var(--text-secondary)]"
                    >
                      Size
                    </label>
                    <span className="font-mono-num text-[var(--text-primary)]">
                      {config.fontSize}%
                    </span>
                  </div>
                  <input
                    id="font-size-slider"
                    type="range"
                    min={30}
                    max={110}
                    value={config.fontSize}
                    onChange={(e) => onUpdate({ fontSize: Number(e.target.value) })}
                    className="precision-slider"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <label
                      htmlFor="letter-spacing-slider"
                      className="font-medium text-[var(--text-secondary)]"
                    >
                      Tracking
                    </label>
                    <span className="font-mono-num text-[var(--text-primary)]">
                      {config.letterSpacing > 0
                        ? `+${config.letterSpacing}`
                        : config.letterSpacing}
                    </span>
                  </div>
                  <input
                    id="letter-spacing-slider"
                    type="range"
                    min={-10}
                    max={20}
                    value={config.letterSpacing}
                    onChange={(e) =>
                      onUpdate({ letterSpacing: Number(e.target.value) })
                    }
                    className="precision-slider"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Emoji Input */}
          {config.mode === 'emoji' && (
            <div className="mt-4 space-y-3 animate-fade-up">
              <div>
                <label htmlFor="emoji-search-input" className="sr-only">
                  Search emojis
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="emoji-search-input"
                    type="search"
                    value={emojiSearch}
                    onChange={(e) => setEmojiSearch(e.target.value)}
                    placeholder="Search emoji (rocket, bolt, lock)..."
                    className="h-11 sm:h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--surface-elevated)] pl-9 pr-3 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </div>
              </div>

              {filteredEmojis.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-md bg-[var(--surface-recessed)] px-4 py-6 text-center">
                  <p className="text-xs text-[var(--text-secondary)]">
                    No emojis matched &ldquo;{emojiSearch}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => setEmojiSearch('')}
                    className="inline-flex min-h-[36px] items-center rounded-full border border-[var(--border-default)] bg-[var(--surface-elevated)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                <div className="grid max-h-48 grid-cols-6 gap-1 overflow-y-auto rounded-md bg-[var(--surface-recessed)] p-1.5">
                  {filteredEmojis.map((item) => {
                    const selected = config.emoji === item.char;
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => onUpdate({ emoji: item.char })}
                        aria-label={`Select ${item.name} emoji`}
                        aria-pressed={selected}
                        title={item.name}
                        className={`flex min-h-[44px] w-full items-center justify-center rounded text-xl transition-[background-color,transform] duration-150 active:scale-95 ${
                          selected
                            ? 'bg-[var(--accent-lime)]/20 ring-1 ring-[var(--accent-lime)]'
                            : 'hover:bg-white/10'
                        }`}
                      >
                        {item.char}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Section 2: Shape & Mask */}
        <section className="p-4 sm:p-5 space-y-3">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            Shape &amp; Mask
          </h2>
          <div className="grid grid-cols-4 gap-1.5">
            {shapes.map((s) => {
              const active = config.shape === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onUpdate({ shape: s.id })}
                  aria-pressed={active}
                  className={`min-h-[44px] sm:min-h-[38px] rounded-full border text-xs font-medium transition-[background-color,border-color,color] duration-150 whitespace-nowrap ${
                    active
                      ? 'border-[var(--accent-info)] bg-[var(--accent-info-bg)] text-[var(--text-primary)]'
                      : 'border-[var(--border-default)] bg-[var(--surface-elevated)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>

          {config.shape === 'rounded' && (
            <div className="pt-1 animate-fade-up">
              <div className="mb-1 flex items-center justify-between text-xs">
                <label
                  htmlFor="border-radius-slider"
                  className="font-medium text-[var(--text-secondary)]"
                >
                  Corner Radius
                </label>
                <span className="font-mono-num text-[var(--text-primary)]">
                  {config.borderRadius}%
                </span>
              </div>
              <input
                id="border-radius-slider"
                type="range"
                min={0}
                max={50}
                value={config.borderRadius}
                onChange={(e) =>
                  onUpdate({ borderRadius: Number(e.target.value) })
                }
                className="precision-slider"
              />
            </div>
          )}
        </section>

        {/* Section 3: Background */}
        <section className="p-4 sm:p-5 space-y-3">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            Background
          </h2>
          <div className="grid grid-cols-3 gap-1 rounded-md bg-[var(--surface-recessed)] p-1">
            {bgModes.map((b) => {
              const active = config.bgMode === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onUpdate({ bgMode: b.id })}
                  aria-pressed={active}
                  className={`min-h-[44px] sm:min-h-[38px] rounded text-xs font-medium transition-[background-color,color] duration-150 whitespace-nowrap ${
                    active
                      ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border-default)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04]'
                  }`}
                >
                  {b.label}
                </button>
              );
            })}
          </div>

          {config.bgMode === 'solid' && (
            <div className="space-y-3 pt-1 animate-fade-up">
              <div className="flex flex-wrap items-center gap-2">
                {SOLID_SWATCHES.map((hex) => {
                  const selected =
                    config.bgColor.toUpperCase() === hex.toUpperCase();
                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => onUpdate({ bgColor: hex })}
                      aria-label={`Set background color ${hex}`}
                      aria-pressed={selected}
                      className={`h-9 w-9 sm:h-8 sm:w-8 rounded-full border transition-transform duration-150 hover:scale-105 active:scale-95 ${
                        selected
                          ? 'border-[var(--accent-lime)] ring-2 ring-[var(--accent-lime)]/50'
                          : 'border-white/25'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  );
                })}
              </div>

              <div>
                <label
                  htmlFor="solid-bg-hex-input"
                  className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Custom Hex
                </label>
                <div
                  className={`flex h-11 sm:h-10 items-center gap-2.5 rounded-md border bg-[var(--surface-elevated)] px-3 ${
                    bgHexInvalid
                      ? 'border-amber-300/70'
                      : 'border-[var(--border-default)]'
                  }`}
                >
                  <input
                    id="solid-bg-color-picker"
                    type="color"
                    aria-label="Pick solid background color"
                    value={bgHexInvalid ? '#16181B' : config.bgColor}
                    onChange={(e) =>
                      onUpdate({ bgColor: e.target.value.toUpperCase() })
                    }
                    className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0 shrink-0"
                  />
                  <input
                    id="solid-bg-hex-input"
                    type="text"
                    aria-invalid={bgHexInvalid}
                    value={config.bgColor}
                    onChange={(e) => onUpdate({ bgColor: e.target.value })}
                    className="w-full bg-transparent font-mono-num text-xs text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
                {bgHexInvalid && (
                  <p className="mt-1 text-xs text-[var(--status-warn)]">
                    Enter a valid hex code like #16181B.
                  </p>
                )}
              </div>
            </div>
          )}

          {config.bgMode === 'gradient' && (
            <div className="grid grid-cols-3 gap-2 pt-1 animate-fade-up">
              {GRADIENT_PRESETS.map((preset) => {
                const active = config.gradientId === preset.id;
                const cssBg =
                  preset.type === 'radial'
                    ? `radial-gradient(circle, ${preset.stops[0].color}, ${preset.stops[1].color})`
                    : `linear-gradient(${preset.angle ?? 135}deg, ${preset.stops[0].color}, ${preset.stops[1].color})`;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onUpdate({ gradientId: preset.id })}
                    aria-pressed={active}
                    className={`flex flex-col items-start gap-1.5 rounded-md border p-2 text-left transition-[background-color,border-color] duration-150 ${
                      active
                        ? 'border-[var(--accent-info)] bg-[var(--surface-elevated)]'
                        : 'border-[var(--border-default)] bg-[var(--surface-recessed)] hover:bg-[var(--surface-elevated)]'
                    }`}
                  >
                    <span
                      className="h-6 w-full rounded-sm border border-white/10"
                      style={{ background: cssBg }}
                    />
                    <span className="w-full truncate text-xs font-medium text-[var(--text-primary)]">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Section 4: Padding, Env Badge & Adaptive Dark Mode SVG */}
        <section className="p-4 sm:p-5 space-y-5">
          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <label
                htmlFor="padding-slider"
                className="font-semibold text-[var(--text-primary)]"
              >
                Padding
              </label>
              <span
                className="font-mono-num text-[var(--text-primary)]"
                data-testid="padding-readout"
              >
                {config.padding}%
              </span>
            </div>
            <input
              id="padding-slider"
              type="range"
              min={0}
              max={40}
              value={config.padding}
              onChange={(e) => onUpdate({ padding: Number(e.target.value) })}
              className="precision-slider"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                Environment Badge
              </span>
              <span className="text-xs text-[var(--text-muted)]">
                Corner stamp
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {envBadges.map((b) => {
                const active = config.envBadge === b.id;
                const activeClass =
                  b.id === 'none'
                    ? 'border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-primary)]'
                    : 'border-[var(--accent-info)] bg-[var(--accent-info-bg)] text-[var(--text-primary)]';
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => onUpdate({ envBadge: b.id })}
                    aria-pressed={active}
                    className={`min-h-[44px] sm:min-h-[38px] rounded-full border font-mono-num text-xs font-semibold transition-[background-color,border-color,color] duration-150 whitespace-nowrap ${
                      active
                        ? activeClass
                        : 'border-[var(--border-default)] bg-[var(--surface-elevated)]/50 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    {b.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex min-h-[44px] items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Moon
                  className="h-4 w-4 shrink-0 text-[var(--accent-info)]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Adaptive Dark SVG
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Embeds prefers-color-scheme CSS
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={config.darkModeAdaptive}
                aria-label="Toggle adaptive dark mode SVG"
                onClick={() =>
                  onUpdate({ darkModeAdaptive: !config.darkModeAdaptive })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150 ${
                  config.darkModeAdaptive
                    ? 'border-[var(--accent-info)] bg-[var(--accent-info)]'
                    : 'border-[var(--border-strong)] bg-[var(--surface-elevated)]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-[var(--surface-canvas)] transition-transform duration-150 ${
                    config.darkModeAdaptive ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {config.darkModeAdaptive && (
              <div className="space-y-3 rounded-md bg-[var(--surface-recessed)] p-3 animate-fade-up">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUpdate({ darkModeStrategy: 'invert' })}
                    aria-pressed={config.darkModeStrategy === 'invert'}
                    className={`min-h-[40px] sm:min-h-[36px] rounded text-xs font-medium transition-colors duration-150 ${
                      config.darkModeStrategy === 'invert'
                        ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border-default)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Auto-Invert
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdate({ darkModeStrategy: 'custom' })}
                    aria-pressed={config.darkModeStrategy === 'custom'}
                    className={`min-h-[40px] sm:min-h-[36px] rounded text-xs font-medium transition-colors duration-150 ${
                      config.darkModeStrategy === 'custom'
                        ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border-default)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Custom Colors
                  </button>
                </div>

                {config.darkModeStrategy === 'custom' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="dark-custom-bg-hex"
                        className="mb-1 block text-xs text-[var(--text-secondary)]"
                      >
                        Dark Bg
                      </label>
                      <div className="flex h-10 items-center gap-2 rounded-md border border-[var(--border-default)] bg-[var(--surface-elevated)] px-2.5">
                        <input
                          type="color"
                          aria-label="Pick dark mode background color"
                          value={
                            isValidHex(config.darkModeCustomBg)
                              ? config.darkModeCustomBg
                              : '#FFFFFF'
                          }
                          onChange={(e) =>
                            onUpdate({
                              darkModeCustomBg: e.target.value.toUpperCase(),
                            })
                          }
                          className="h-5 w-5 cursor-pointer bg-transparent shrink-0"
                        />
                        <input
                          id="dark-custom-bg-hex"
                          type="text"
                          value={config.darkModeCustomBg}
                          onChange={(e) =>
                            onUpdate({ darkModeCustomBg: e.target.value })
                          }
                          className="w-full min-w-0 bg-transparent font-mono-num text-xs text-[var(--text-primary)] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="dark-custom-fg-hex"
                        className="mb-1 block text-xs text-[var(--text-secondary)]"
                      >
                        Dark Text
                      </label>
                      <div className="flex h-10 items-center gap-2 rounded-md border border-[var(--border-default)] bg-[var(--surface-elevated)] px-2.5">
                        <input
                          type="color"
                          aria-label="Pick dark mode foreground color"
                          value={
                            isValidHex(config.darkModeCustomFg)
                              ? config.darkModeCustomFg
                              : '#0F1113'
                          }
                          onChange={(e) =>
                            onUpdate({
                              darkModeCustomFg: e.target.value.toUpperCase(),
                            })
                          }
                          className="h-5 w-5 cursor-pointer bg-transparent shrink-0"
                        />
                        <input
                          id="dark-custom-fg-hex"
                          type="text"
                          value={config.darkModeCustomFg}
                          onChange={(e) =>
                            onUpdate({ darkModeCustomFg: e.target.value })
                          }
                          className="w-full min-w-0 bg-transparent font-mono-num text-xs text-[var(--text-primary)] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Accordion 1: Transform & Position */}
        <section>
          <button
            type="button"
            aria-expanded={transformOpen}
            aria-controls="panel-transform"
            onClick={() => setTransformOpen((v) => !v)}
            className="flex min-h-[48px] w-full items-center justify-between px-4 py-3 sm:px-5 text-left hover:bg-white/[0.03] transition-colors duration-150"
          >
            <span className="font-display text-sm font-semibold text-[var(--text-primary)]">
              Transform &amp; Position
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`h-4 w-4 text-[var(--text-secondary)] transition-transform duration-150 ${
                transformOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {transformOpen && (
            <div
              id="panel-transform"
              className="space-y-3 px-4 pb-5 sm:px-5 animate-fade-up"
            >
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label
                    htmlFor="offset-x-slider"
                    className="font-medium text-[var(--text-secondary)]"
                  >
                    X Offset
                  </label>
                  <span className="font-mono-num text-[var(--text-primary)]">
                    {config.offsetX}%
                  </span>
                </div>
                <input
                  id="offset-x-slider"
                  type="range"
                  min={-30}
                  max={30}
                  value={config.offsetX}
                  onChange={(e) =>
                    onUpdate({ offsetX: Number(e.target.value) })
                  }
                  className="precision-slider"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label
                    htmlFor="offset-y-slider"
                    className="font-medium text-[var(--text-secondary)]"
                  >
                    Y Offset
                  </label>
                  <span className="font-mono-num text-[var(--text-primary)]">
                    {config.offsetY}%
                  </span>
                </div>
                <input
                  id="offset-y-slider"
                  type="range"
                  min={-30}
                  max={30}
                  value={config.offsetY}
                  onChange={(e) =>
                    onUpdate({ offsetY: Number(e.target.value) })
                  }
                  className="precision-slider"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label
                    htmlFor="rotation-slider"
                    className="font-medium text-[var(--text-secondary)]"
                  >
                    Rotation
                  </label>
                  <span className="font-mono-num text-[var(--text-primary)]">
                    {config.rotation}°
                  </span>
                </div>
                <input
                  id="rotation-slider"
                  type="range"
                  min={-180}
                  max={180}
                  value={config.rotation}
                  onChange={(e) =>
                    onUpdate({ rotation: Number(e.target.value) })
                  }
                  className="precision-slider"
                />
              </div>

              <button
                type="button"
                onClick={() => onUpdate({ offsetX: 0, offsetY: 0, rotation: 0 })}
                className="inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-elevated)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors duration-150"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Transform</span>
              </button>
            </div>
          )}
        </section>

        {/* Accordion 2: Manifest & Cache-Busting */}
        <section>
          <button
            type="button"
            aria-expanded={manifestOpen}
            aria-controls="panel-manifest"
            onClick={() => setManifestOpen((v) => !v)}
            className="flex min-h-[48px] w-full items-center justify-between px-4 py-3 sm:px-5 text-left hover:bg-white/[0.03] transition-colors duration-150"
          >
            <span className="font-display text-sm font-semibold text-[var(--text-primary)]">
              Manifest &amp; Cache-Busting
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`h-4 w-4 text-[var(--text-secondary)] transition-transform duration-150 ${
                manifestOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {manifestOpen && (
            <div
              id="panel-manifest"
              className="space-y-3.5 px-4 pb-5 sm:px-5 animate-fade-up"
            >
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="manifest-app-name"
                    className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    App Name
                  </label>
                  <input
                    id="manifest-app-name"
                    type="text"
                    value={config.appName}
                    onChange={(e) => onUpdate({ appName: e.target.value })}
                    className="h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--surface-elevated)] px-2.5 text-xs text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="manifest-short-name"
                    className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Short Name
                  </label>
                  <input
                    id="manifest-short-name"
                    type="text"
                    value={config.shortName}
                    onChange={(e) => onUpdate({ shortName: e.target.value })}
                    className="h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--surface-elevated)] px-2.5 text-xs text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="manifest-theme-hex"
                    className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Theme Color
                  </label>
                  <div
                    className={`flex h-10 items-center gap-2 rounded-md border bg-[var(--surface-elevated)] px-2.5 ${
                      themeHexInvalid
                        ? 'border-amber-300/70'
                        : 'border-[var(--border-default)]'
                    }`}
                  >
                    <input
                      type="color"
                      aria-label="Pick manifest theme color"
                      value={themeHexInvalid ? '#0F1113' : config.themeColor}
                      onChange={(e) =>
                        onUpdate({ themeColor: e.target.value.toUpperCase() })
                      }
                      className="h-5 w-5 cursor-pointer bg-transparent shrink-0"
                    />
                    <input
                      id="manifest-theme-hex"
                      type="text"
                      aria-invalid={themeHexInvalid}
                      value={config.themeColor}
                      onChange={(e) => onUpdate({ themeColor: e.target.value })}
                      className="w-full min-w-0 bg-transparent font-mono-num text-xs text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="manifest-bg-hex"
                    className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Background
                  </label>
                  <div
                    className={`flex h-10 items-center gap-2 rounded-md border bg-[var(--surface-elevated)] px-2.5 ${
                      manifestBgHexInvalid
                        ? 'border-amber-300/70'
                        : 'border-[var(--border-default)]'
                    }`}
                  >
                    <input
                      type="color"
                      aria-label="Pick manifest background color"
                      value={
                        manifestBgHexInvalid ? '#000000' : config.manifestBgColor
                      }
                      onChange={(e) =>
                        onUpdate({
                          manifestBgColor: e.target.value.toUpperCase(),
                        })
                      }
                      className="h-5 w-5 cursor-pointer bg-transparent shrink-0"
                    />
                    <input
                      id="manifest-bg-hex"
                      type="text"
                      aria-invalid={manifestBgHexInvalid}
                      value={config.manifestBgColor}
                      onChange={(e) =>
                        onUpdate({ manifestBgColor: e.target.value })
                      }
                      className="w-full min-w-0 bg-transparent font-mono-num text-xs text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex min-h-[44px] items-center justify-between gap-3 pt-1">
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Cache-Busting (?v=2)
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Append query string to snippet URLs
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.cacheBust}
                  aria-label="Toggle cache-busting query string"
                  onClick={() => onUpdate({ cacheBust: !config.cacheBust })}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150 ${
                    config.cacheBust
                      ? 'border-[var(--accent-info)] bg-[var(--accent-info)]'
                      : 'border-[var(--border-strong)] bg-[var(--surface-elevated)]'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-[var(--surface-canvas)] transition-transform duration-150 ${
                      config.cacheBust ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </aside>
  );
}
