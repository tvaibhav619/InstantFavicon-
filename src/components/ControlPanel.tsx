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

  return (
    <aside
      aria-label="Icon customization controls"
      className="w-full lg:w-[400px] xl:w-[420px] shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0F1113]"
    >
      <div className="divide-y divide-white/[0.06]">
        {/* Section 1: 3-Way Input Switcher */}
        <section className="p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-white">Source</h2>
            <span className="text-xs text-[#828282]">Paste anywhere (Ctrl+V)</span>
          </div>

          <div
            role="tablist"
            aria-label="Icon source type"
            className="grid grid-cols-3 gap-1 rounded-md border border-white/10 bg-[#000000] p-1"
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
                  className={`inline-flex h-10 sm:h-9 items-center justify-center gap-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1C1E21] text-white border border-white/10'
                      : 'text-[#828282] hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Mode Panel: Image / SVG */}
          {config.mode === 'image' && (
            <div className="mt-4 space-y-3">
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
                className="flex w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-white/15 bg-[#1C1E21]/60 px-4 py-5 text-center hover:border-[#B4CDFF]/60 hover:bg-[#1C1E21] transition-colors"
              >
                <Upload className="h-5 w-5 text-[#B4CDFF]" />
                <div>
                  <p className="text-xs font-medium text-white">
                    Click to upload or drop an image
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#828282]">
                    PNG, JPG, WebP, or SVG · Max 10 MB
                  </p>
                </div>
              </button>

              {uploadError && (
                <div
                  role="alert"
                  className="flex items-start justify-between gap-2 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200"
                >
                  <span>{uploadError}</span>
                  <button
                    type="button"
                    onClick={onClearError}
                    aria-label="Dismiss upload error"
                    className="shrink-0 text-red-300 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {config.imageDataUrl && (
                <div className="flex items-center justify-between gap-3 rounded-md border border-white/10 bg-[#1C1E21] px-3 py-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={config.imageDataUrl}
                      alt="Uploaded source preview"
                      className="h-7 w-7 rounded object-contain bg-black/40 p-0.5 shrink-0"
                    />
                    <span className="truncate text-xs text-white/90">
                      {config.imageName || 'custom-image'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onResetDemo}
                    className="text-xs text-[#828282] hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    Demo Icon
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Mode Panel: Text / Monogram */}
          {config.mode === 'text' && (
            <div className="mt-4 space-y-3.5">
              <div className="grid grid-cols-[1fr_auto] gap-2.5">
                <div>
                  <label
                    htmlFor="monogram-text"
                    className="mb-1.5 block text-xs font-medium text-[#828282]"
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
                    className="h-10 w-full rounded-md border border-white/10 bg-[#1C1E21] px-3 font-display text-sm font-bold text-white placeholder:text-[#828282] focus:border-[#B4CDFF]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="text-color-input"
                    className="mb-1.5 block text-xs font-medium text-[#828282]"
                  >
                    Text Color
                  </label>
                  <div className="flex h-10 items-center gap-2 rounded-md border border-white/10 bg-[#1C1E21] px-2.5">
                    <input
                      type="color"
                      aria-label="Pick text color"
                      value={config.textColor}
                      onChange={(e) => onUpdate({ textColor: e.target.value.toUpperCase() })}
                      className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <input
                      id="text-color-input"
                      type="text"
                      value={config.textColor}
                      onChange={(e) => onUpdate({ textColor: e.target.value })}
                      className="w-[70px] bg-transparent font-mono-num text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="font-family-select"
                    className="mb-1.5 block text-xs font-medium text-[#828282]"
                  >
                    Font
                  </label>
                  <select
                    id="font-family-select"
                    value={config.fontFamily}
                    onChange={(e) => onUpdate({ fontFamily: e.target.value })}
                    className="h-10 w-full rounded-md border border-white/10 bg-[#1C1E21] px-2.5 text-xs text-white"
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
                    className="mb-1.5 block text-xs font-medium text-[#828282]"
                  >
                    Weight
                  </label>
                  <select
                    id="font-weight-select"
                    value={config.fontWeight}
                    onChange={(e) => onUpdate({ fontWeight: Number(e.target.value) })}
                    className="h-10 w-full rounded-md border border-white/10 bg-[#1C1E21] px-2.5 font-mono-num text-xs text-white"
                  >
                    <option value={400}>400 Regular</option>
                    <option value={500}>500 Medium</option>
                    <option value={600}>600 SemiBold</option>
                    <option value={700}>700 Bold</option>
                    <option value={800}>800 ExtraBold</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <label htmlFor="font-size-slider" className="text-[#828282]">
                      Size
                    </label>
                    <span className="font-mono-num text-white">{config.fontSize}%</span>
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
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <label htmlFor="letter-spacing-slider" className="text-[#828282]">
                      Tracking
                    </label>
                    <span className="font-mono-num text-white">
                      {config.letterSpacing > 0 ? `+${config.letterSpacing}` : config.letterSpacing}
                    </span>
                  </div>
                  <input
                    id="letter-spacing-slider"
                    type="range"
                    min={-10}
                    max={20}
                    value={config.letterSpacing}
                    onChange={(e) => onUpdate({ letterSpacing: Number(e.target.value) })}
                    className="precision-slider"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Mode Panel: Emoji */}
          {config.mode === 'emoji' && (
            <div className="mt-4 space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#828282]" />
                <input
                  type="search"
                  value={emojiSearch}
                  onChange={(e) => setEmojiSearch(e.target.value)}
                  placeholder="Search emoji (e.g. rocket, bolt, lock)..."
                  aria-label="Search emojis"
                  className="h-10 w-full rounded-md border border-white/10 bg-[#1C1E21] pl-8 pr-3 text-xs text-white placeholder:text-[#828282]"
                />
              </div>

              {filteredEmojis.length === 0 ? (
                <div className="rounded-md border border-white/10 bg-[#1C1E21]/50 py-6 text-center text-xs text-[#828282]">
                  No matching emojis found for &ldquo;{emojiSearch}&rdquo;
                </div>
              ) : (
                <div className="grid max-h-44 grid-cols-6 gap-1.5 overflow-y-auto rounded-md border border-white/10 bg-[#000000] p-2">
                  {filteredEmojis.map((item) => {
                    const selected = config.emoji === item.char;
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => onUpdate({ emoji: item.char })}
                        aria-label={`Select ${item.name} emoji`}
                        title={item.name}
                        className={`flex h-11 w-full items-center justify-center rounded text-xl transition-colors ${
                          selected
                            ? 'bg-[#D1FE17]/20 ring-1 ring-[#D1FE17]'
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
          <h2 className="font-display text-sm font-bold text-white">Shape &amp; Mask</h2>
          <div className="grid grid-cols-4 gap-1.5">
            {shapes.map((s) => {
              const active = config.shape === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onUpdate({ shape: s.id })}
                  aria-pressed={active}
                  className={`h-10 sm:h-9 rounded-full border text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#B4CDFF] bg-[#B4CDFF]/15 text-white'
                      : 'border-white/10 bg-[#1C1E21]/60 text-[#828282] hover:text-white hover:bg-white/10'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>

          {config.shape === 'rounded' && (
            <div className="pt-1">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label htmlFor="border-radius-slider" className="text-[#828282]">
                  Corner Radius
                </label>
                <span className="font-mono-num text-white">{config.borderRadius}%</span>
              </div>
              <input
                id="border-radius-slider"
                type="range"
                min={0}
                max={50}
                value={config.borderRadius}
                onChange={(e) => onUpdate({ borderRadius: Number(e.target.value) })}
                className="precision-slider"
              />
            </div>
          )}
        </section>

        {/* Section 3: Background */}
        <section className="p-4 sm:p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-white">Background</h2>
          <div className="grid grid-cols-3 gap-1 rounded-md border border-white/10 bg-[#000000] p-1">
            {bgModes.map((b) => {
              const active = config.bgMode === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onUpdate({ bgMode: b.id })}
                  aria-pressed={active}
                  className={`h-9 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#1C1E21] text-white border border-white/10'
                      : 'text-[#828282] hover:text-white'
                  }`}
                >
                  {b.label}
                </button>
              );
            })}
          </div>

          {config.bgMode === 'solid' && (
            <div className="space-y-2.5 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {SOLID_SWATCHES.map((hex) => {
                  const selected = config.bgColor.toUpperCase() === hex.toUpperCase();
                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => onUpdate({ bgColor: hex })}
                      aria-label={`Set background color ${hex}`}
                      className={`h-7 w-7 rounded-full border transition-transform hover:scale-105 ${
                        selected
                          ? 'border-[#D1FE17] ring-2 ring-[#D1FE17]/40'
                          : 'border-white/20'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  );
                })}
              </div>

              <div className="flex h-10 items-center gap-2 rounded-md border border-white/10 bg-[#1C1E21] px-2.5">
                <input
                  type="color"
                  aria-label="Pick solid background color"
                  value={config.bgColor}
                  onChange={(e) => onUpdate({ bgColor: e.target.value.toUpperCase() })}
                  className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <input
                  type="text"
                  aria-label="Solid background hex value"
                  value={config.bgColor}
                  onChange={(e) => onUpdate({ bgColor: e.target.value })}
                  className="w-full bg-transparent font-mono-num text-xs text-white focus:outline-none"
                />
              </div>
            </div>
          )}

          {config.bgMode === 'gradient' && (
            <div className="grid grid-cols-3 gap-2 pt-1">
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
                    className={`flex flex-col items-start gap-1.5 rounded-md border p-2 text-left transition-colors ${
                      active
                        ? 'border-[#B4CDFF] bg-[#1C1E21]'
                        : 'border-white/10 bg-[#1C1E21]/40 hover:bg-[#1C1E21]'
                    }`}
                  >
                    <span
                      className="h-5 w-full rounded-sm border border-white/10"
                      style={{ background: cssBg }}
                    />
                    <span className="w-full truncate text-[11px] font-medium text-white/90">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Section 4: Padding, Env Badge & Dark Mode SVG */}
        <section className="p-4 sm:p-5 space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <label htmlFor="padding-slider" className="font-medium text-white">
                Padding
              </label>
              <span
                className="font-mono-num text-white"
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
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-white">Environment Badge</span>
              <span className="text-[11px] text-[#828282]">Bottom-right stamp</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {envBadges.map((b) => {
                const active = config.envBadge === b.id;
                const activeClass =
                  b.id === 'none'
                    ? 'border-white/25 bg-[#1C1E21] text-white'
                    : 'border-[#B4CDFF] bg-[#B4CDFF]/15 text-white';
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => onUpdate({ envBadge: b.id })}
                    aria-pressed={active}
                    className={`h-9 rounded-full border font-mono-num text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? activeClass
                        : 'border-white/10 bg-[#1C1E21]/50 text-[#828282] hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {b.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Moon className="h-3.5 w-3.5 text-[#B4CDFF]" />
                <div>
                  <p className="text-xs font-medium text-white">Adaptive Dark SVG</p>
                  <p className="text-[11px] text-[#828282]">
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
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                  config.darkModeAdaptive
                    ? 'border-[#B4CDFF] bg-[#B4CDFF]'
                    : 'border-white/15 bg-[#1C1E21]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-[#0F1113] transition-transform ${
                    config.darkModeAdaptive ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {config.darkModeAdaptive && (
              <div className="space-y-2 rounded-md border border-white/10 bg-[#000000] p-2.5">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUpdate({ darkModeStrategy: 'invert' })}
                    aria-pressed={config.darkModeStrategy === 'invert'}
                    className={`h-8 rounded text-xs font-medium transition-colors ${
                      config.darkModeStrategy === 'invert'
                        ? 'bg-[#1C1E21] text-white border border-white/10'
                        : 'text-[#828282] hover:text-white'
                    }`}
                  >
                    Auto-Invert
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdate({ darkModeStrategy: 'custom' })}
                    aria-pressed={config.darkModeStrategy === 'custom'}
                    className={`h-8 rounded text-xs font-medium transition-colors ${
                      config.darkModeStrategy === 'custom'
                        ? 'bg-[#1C1E21] text-white border border-white/10'
                        : 'text-[#828282] hover:text-white'
                    }`}
                  >
                    Custom Colors
                  </button>
                </div>

                {config.darkModeStrategy === 'custom' && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <label className="block text-[11px] text-[#828282]">
                      Dark Bg
                      <div className="mt-1 flex h-8 items-center gap-1.5 rounded border border-white/10 bg-[#1C1E21] px-2">
                        <input
                          type="color"
                          value={config.darkModeCustomBg}
                          onChange={(e) =>
                            onUpdate({ darkModeCustomBg: e.target.value.toUpperCase() })
                          }
                          className="h-4 w-4 cursor-pointer bg-transparent"
                        />
                        <input
                          type="text"
                          value={config.darkModeCustomBg}
                          onChange={(e) => onUpdate({ darkModeCustomBg: e.target.value })}
                          className="w-full bg-transparent font-mono-num text-[11px] text-white focus:outline-none"
                        />
                      </div>
                    </label>
                    <label className="block text-[11px] text-[#828282]">
                      Dark Text
                      <div className="mt-1 flex h-8 items-center gap-1.5 rounded border border-white/10 bg-[#1C1E21] px-2">
                        <input
                          type="color"
                          value={config.darkModeCustomFg}
                          onChange={(e) =>
                            onUpdate({ darkModeCustomFg: e.target.value.toUpperCase() })
                          }
                          className="h-4 w-4 cursor-pointer bg-transparent"
                        />
                        <input
                          type="text"
                          value={config.darkModeCustomFg}
                          onChange={(e) => onUpdate({ darkModeCustomFg: e.target.value })}
                          className="w-full bg-transparent font-mono-num text-[11px] text-white focus:outline-none"
                        />
                      </div>
                    </label>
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
            onClick={() => setTransformOpen((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3.5 sm:px-5 text-left hover:bg-white/[0.03] transition-colors"
          >
            <span className="font-display text-sm font-bold text-white">
              Transform &amp; Position
            </span>
            <ChevronDown
              className={`h-4 w-4 text-[#828282] transition-transform duration-150 ${
                transformOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {transformOpen && (
            <div className="space-y-3 px-4 pb-4 sm:px-5 sm:pb-5">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label htmlFor="offset-x-slider" className="text-[#828282]">
                    X Offset
                  </label>
                  <span className="font-mono-num text-white">{config.offsetX}%</span>
                </div>
                <input
                  id="offset-x-slider"
                  type="range"
                  min={-30}
                  max={30}
                  value={config.offsetX}
                  onChange={(e) => onUpdate({ offsetX: Number(e.target.value) })}
                  className="precision-slider"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label htmlFor="offset-y-slider" className="text-[#828282]">
                    Y Offset
                  </label>
                  <span className="font-mono-num text-white">{config.offsetY}%</span>
                </div>
                <input
                  id="offset-y-slider"
                  type="range"
                  min={-30}
                  max={30}
                  value={config.offsetY}
                  onChange={(e) => onUpdate({ offsetY: Number(e.target.value) })}
                  className="precision-slider"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label htmlFor="rotation-slider" className="text-[#828282]">
                    Rotation
                  </label>
                  <span className="font-mono-num text-white">{config.rotation}°</span>
                </div>
                <input
                  id="rotation-slider"
                  type="range"
                  min={-180}
                  max={180}
                  value={config.rotation}
                  onChange={(e) => onUpdate({ rotation: Number(e.target.value) })}
                  className="precision-slider"
                />
              </div>

              <button
                type="button"
                onClick={() => onUpdate({ offsetX: 0, offsetY: 0, rotation: 0 })}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/10 bg-[#1C1E21] px-3 text-xs text-[#828282] hover:text-white transition-colors"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset Transform</span>
              </button>
            </div>
          )}
        </section>

        {/* Accordion 2: Web Manifest & Cache-Busting */}
        <section>
          <button
            type="button"
            aria-expanded={manifestOpen}
            onClick={() => setManifestOpen((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3.5 sm:px-5 text-left hover:bg-white/[0.03] transition-colors"
          >
            <span className="font-display text-sm font-bold text-white">
              Manifest &amp; Cache-Busting
            </span>
            <ChevronDown
              className={`h-4 w-4 text-[#828282] transition-transform duration-150 ${
                manifestOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {manifestOpen && (
            <div className="space-y-3 px-4 pb-5 sm:px-5">
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block text-xs text-[#828282]">
                  App Name
                  <input
                    type="text"
                    value={config.appName}
                    onChange={(e) => onUpdate({ appName: e.target.value })}
                    className="mt-1 h-9 w-full rounded-md border border-white/10 bg-[#1C1E21] px-2.5 text-xs text-white"
                  />
                </label>
                <label className="block text-xs text-[#828282]">
                  Short Name
                  <input
                    type="text"
                    value={config.shortName}
                    onChange={(e) => onUpdate({ shortName: e.target.value })}
                    className="mt-1 h-9 w-full rounded-md border border-white/10 bg-[#1C1E21] px-2.5 text-xs text-white"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block text-xs text-[#828282]">
                  Theme Color
                  <div className="mt-1 flex h-9 items-center gap-1.5 rounded-md border border-white/10 bg-[#1C1E21] px-2">
                    <input
                      type="color"
                      value={config.themeColor}
                      onChange={(e) =>
                        onUpdate({ themeColor: e.target.value.toUpperCase() })
                      }
                      className="h-4 w-4 cursor-pointer bg-transparent"
                    />
                    <input
                      type="text"
                      value={config.themeColor}
                      onChange={(e) => onUpdate({ themeColor: e.target.value })}
                      className="w-full bg-transparent font-mono-num text-xs text-white focus:outline-none"
                    />
                  </div>
                </label>
                <label className="block text-xs text-[#828282]">
                  Background Color
                  <div className="mt-1 flex h-9 items-center gap-1.5 rounded-md border border-white/10 bg-[#1C1E21] px-2">
                    <input
                      type="color"
                      value={config.manifestBgColor}
                      onChange={(e) =>
                        onUpdate({ manifestBgColor: e.target.value.toUpperCase() })
                      }
                      className="h-4 w-4 cursor-pointer bg-transparent"
                    />
                    <input
                      type="text"
                      value={config.manifestBgColor}
                      onChange={(e) => onUpdate({ manifestBgColor: e.target.value })}
                      className="w-full bg-transparent font-mono-num text-xs text-white focus:outline-none"
                    />
                  </div>
                </label>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <div>
                  <p className="text-xs font-medium text-white">
                    Cache-Busting (?v=2)
                  </p>
                  <p className="text-[11px] text-[#828282]">
                    Append query string to snippet URLs
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.cacheBust}
                  aria-label="Toggle cache-busting query string"
                  onClick={() => onUpdate({ cacheBust: !config.cacheBust })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                    config.cacheBust
                      ? 'border-[#B4CDFF] bg-[#B4CDFF]'
                      : 'border-white/15 bg-[#1C1E21]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-[#0F1113] transition-transform ${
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
