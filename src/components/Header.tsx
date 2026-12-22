import { useEffect, useState } from 'react';
import { Check, Download, Menu, X } from 'lucide-react';

interface HeaderProps {
  activeSection: string;
  isExporting: boolean;
  justDownloadedZip: boolean;
  onNavigateSection: (sectionId: string) => void;
  onDownloadZip: () => void;
}

const NAV_ITEMS = [
  { id: 'studio', label: 'Studio' },
  { id: 'previews', label: 'Previews' },
  { id: 'checker', label: 'Checker' },
  { id: 'export', label: 'Export' },
] as const;

export function Header({
  activeSection,
  isExporting,
  justDownloadedZip,
  onNavigateSection,
  onDownloadZip,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleSectionClick = (id: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-default)] bg-[var(--surface-canvas)]/95 backdrop-blur-md">
      <a
        href="#studio"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-[var(--accent-lime)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--accent-lime-ink)]"
      >
        Skip to studio
      </a>

      <div className="mx-auto flex h-14 sm:h-16 max-w-[1480px] items-center justify-between gap-4 md:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 text-[var(--text-primary)] hover:opacity-90 transition-opacity duration-150"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 48 48"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M 24 1 C 41 1 47 7 47 24 C 47 41 41 47 24 47 C 7 47 1 41 1 24 C 1 7 7 1 24 1 Z"
              fill="#16181B"
              stroke="white"
              strokeOpacity="0.16"
              strokeWidth="1.5"
            />
            <g transform="translate(9 10) scale(2)">
              <path
                fill="#000000"
                transform="translate(1.5 1.5)"
                d="M0 0H3V3H0ZM0 5H3V13H0ZM7 0H14V3H8V5H12V8H8V13H5V2H6V1H7Z"
              />
              <path
                fill="#000000"
                transform="translate(0.75 0.75)"
                d="M0 0H3V3H0ZM0 5H3V13H0ZM7 0H14V3H8V5H12V8H8V13H5V2H6V1H7Z"
              />
              <path
                fill="#D1FE17"
                d="M0 0H3V3H0ZM0 5H3V13H0ZM7 0H14V3H8V5H12V8H8V13H5V2H6V1H7Z"
              />
            </g>
          </svg>
          <span className="font-display text-base sm:text-lg font-bold tracking-tight">
            InstantFavicon
          </span>
        </a>

        {/* Zone 2: 4 Clean Single-Line Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map(({ id, label }) => {
            const isActive = activeSection === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleSectionClick(id);
                }}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-[2px] rounded-full bg-[var(--accent-lime)]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary CTA (+ mobile menu trigger) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--surface-panel)] text-[var(--text-primary)] hover:bg-[var(--surface-hover)] active:scale-[0.97] transition-[background-color,transform] duration-150"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={onDownloadZip}
            disabled={isExporting}
            className="inline-flex h-11 sm:h-10 items-center gap-2 rounded-full bg-[var(--accent-lime)] px-4 sm:px-5 text-xs sm:text-sm font-semibold text-[var(--accent-lime-ink)] hover:brightness-95 active:scale-[0.98] disabled:opacity-60 transition-[filter,transform,opacity] duration-150 whitespace-nowrap shrink-0"
          >
            {justDownloadedZip ? (
              <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            ) : (
              <Download className="h-4 w-4 stroke-[2.25]" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {isExporting
                ? 'Packing...'
                : justDownloadedZip
                  ? 'Downloaded'
                  : 'Download All (.zip)'}
            </span>
            <span className="sm:hidden">
              {isExporting ? 'Packing...' : justDownloadedZip ? 'Done' : 'Export'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="md:hidden animate-fade-up border-t border-[var(--border-default)] bg-[var(--surface-panel)] px-4 py-2"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {NAV_ITEMS.map(({ id, label }) => {
              const isActive = activeSection === id;
              return (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSectionClick(id);
                  }}
                  className={`flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
