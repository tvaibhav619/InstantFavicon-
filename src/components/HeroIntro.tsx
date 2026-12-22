interface HeroIntroProps {
  onOpenChecker: () => void;
}

export function HeroIntro({ onOpenChecker }: HeroIntroProps) {
  const steps = [
    {
      num: '01',
      title: 'Pick a source',
      desc: 'Upload an image or SVG, type 1–3 letters, or choose an emoji.',
    },
    {
      num: '02',
      title: 'Style & preview',
      desc: 'Tune shape, color, and padding with live tab and mobile previews.',
    },
    {
      num: '03',
      title: 'Download & ship',
      desc: 'Export favicon.ico, adaptive SVG, PNGs, manifest, and setup code.',
    },
  ];

  return (
    <section
      aria-label="How InstantFavicon works"
      className="border-b border-[var(--border-subtle)] bg-[var(--surface-canvas)]"
    >
      <div className="mx-auto max-w-[1480px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-3xl space-y-1.5">
            <h1 className="font-display text-2xl sm:text-[1.85rem] font-bold leading-tight text-[var(--text-primary)]">
              Create favicons and app icons right in your browser.
            </h1>
            <p className="text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
              Turn any logo, monogram, or emoji into a complete icon pack with zero uploads,
              zero logins, and built-in live site auditing.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenChecker}
            className="inline-flex h-11 sm:h-10 items-center justify-center self-start lg:self-auto rounded-full border border-[var(--border-default)] bg-[var(--surface-panel)] px-4 text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] active:scale-[0.98] transition-[background-color,border-color,transform] duration-150 whitespace-nowrap shrink-0"
          >
            Audit an existing URL
          </button>
        </div>

        <ol className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-0 sm:divide-x divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] pt-4">
          {steps.map((step, index) => (
            <li
              key={step.num}
              className={
                index === 0 ? 'sm:pr-6' : index === 1 ? 'sm:px-6' : 'sm:pl-6'
              }
            >
              <p className="text-xs sm:text-[13px] font-semibold text-[var(--text-primary)]">
                <span className="font-mono-num text-[var(--accent-info)] mr-2">
                  {step.num}.
                </span>
                {step.title}
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)] leading-relaxed">
                {step.desc}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
