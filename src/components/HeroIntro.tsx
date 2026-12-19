import { Redo2, RotateCcw, Undo2 } from 'lucide-react';

interface HeroIntroProps {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onResetDemo: () => void;
}

export function HeroIntro({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onResetDemo,
}: HeroIntroProps) {
  const steps = [
    {
      num: '01.',
      title: 'Pick a source',
      desc: 'Drop an image or SVG, type 1–3 letters, or choose an emoji.',
    },
    {
      num: '02.',
      title: 'Style & preview',
      desc: 'Set shape, background, and padding while checking tabs and mobile icons live.',
    },
    {
      num: '03.',
      title: 'Download & ship',
      desc: 'Export a .zip with favicon.ico, adaptive SVG, PNGs, and setup code.',
    },
  ];

  return (
    <section
      aria-label="How InstantFavicon works"
      className="border-b border-white/10 bg-[#070809]"
    >
      <div className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6 sm:py-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white text-balance">
              Create favicons and app icons in seconds—right in your browser.
            </h1>
            <p className="text-sm text-[#A3A3A3] leading-relaxed">
              Turn any logo, text monogram, or emoji into a full favicon pack without
              uploading files or creating an account. Everything runs locally on your device.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo last change"
              title="Undo (Ctrl+Z)"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-[#0F1113] px-3 text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="Redo last change"
              title="Redo (Ctrl+Shift+Z)"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-[#0F1113] px-3 text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap"
            >
              <Redo2 className="h-3.5 w-3.5" />
              <span>Redo</span>
            </button>
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-[#0F1113] px-3.5 text-xs font-medium text-white/85 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#828282]" />
              <span>Try Demo Icon</span>
            </button>
          </div>
        </div>

        <ol className="mt-5 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/10 border-t border-white/[0.06] pt-4">
          {steps.map((step, index) => (
            <li
              key={step.num}
              className={`py-2 sm:py-0 ${
                index === 0 ? 'sm:pr-5' : index === 1 ? 'sm:px-5' : 'sm:pl-5'
              }`}
            >
              <p className="text-xs font-semibold text-white">
                <span className="font-mono-num text-[#B4CDFF] mr-1.5">{step.num}</span>
                {step.title}
              </p>
              <p className="mt-0.5 text-xs text-[#828282] leading-relaxed">
                {step.desc}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
