import { useState } from 'react';
import { Check, Download, Menu, X } from 'lucide-react';
import { InputMode } from '../types/favicon';

interface HeaderProps {
  activeMode: InputMode;
  isExporting: boolean;
  justDownloadedZip: boolean;
  onNavigateSource: (mode: InputMode) => void;
  onNavigateSection: (sectionId: string) => void;
  onDownloadZip: () => void;
}

export function Header({
  activeMode,
  isExporting,
  justDownloadedZip,
  onNavigateSource,
  onNavigateSection,
  onDownloadZip,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSourceClick = (mode: InputMode) => {
    setMobileMenuOpen(false);
    onNavigateSource(mode);
  };

  const handleSectionClick = (id: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#000000]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 sm:h-16 max-w-[1600px] items-center justify-between gap-4 md:gap-8 px-3 sm:px-6">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#top"
          className="flex items-center gap-2 whitespace-nowrap shrink-0 text-white hover:opacity-90 transition-opacity"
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

        {/* Zone 2: Single-line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#A3A3A3]"
        >
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              handleSourceClick('image');
            }}
            className={`whitespace-nowrap shrink-0 hover:text-white hover:underline underline-offset-4 transition-colors ${
              activeMode === 'image' ? 'text-white' : ''
            }`}
          >
            Image
          </a>
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              handleSourceClick('text');
            }}
            className={`whitespace-nowrap shrink-0 hover:text-white hover:underline underline-offset-4 transition-colors ${
              activeMode === 'text' ? 'text-white' : ''
            }`}
          >
            Text
          </a>
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              handleSourceClick('emoji');
            }}
            className={`whitespace-nowrap shrink-0 hover:text-white hover:underline underline-offset-4 transition-colors ${
              activeMode === 'emoji' ? 'text-white' : ''
            }`}
          >
            Emoji
          </a>
          <a
            href="#previews"
            onClick={(e) => {
              e.preventDefault();
              handleSectionClick('previews');
            }}
            className="whitespace-nowrap shrink-0 hover:text-white hover:underline underline-offset-4 transition-colors"
          >
            Previews
          </a>
          <a
            href="#checker"
            onClick={(e) => {
              e.preventDefault();
              handleSectionClick('checker');
            }}
            className="whitespace-nowrap shrink-0 hover:text-white hover:underline underline-offset-4 transition-colors"
          >
            Checker
          </a>
          <a
            href="#export"
            onClick={(e) => {
              e.preventDefault();
              handleSectionClick('export');
            }}
            className="whitespace-nowrap shrink-0 hover:text-white hover:underline underline-offset-4 transition-colors"
          >
            Export
          </a>
        </nav>

        {/* Zone 3: Primary Action (+ mobile menu toggle) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#0F1113] text-white/85 hover:bg-white/10 transition-colors"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onDownloadZip}
            disabled={isExporting}
            className="inline-flex h-9 items-center gap-1.5 sm:gap-2 rounded-full bg-[#D1FE17] px-3.5 sm:px-5 text-xs sm:text-sm font-semibold text-[#1A1A1A] hover:brightness-95 active:scale-[0.98] disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
          >
            {justDownloadedZip ? (
              <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 stroke-[2.5]" />
            ) : (
              <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4 stroke-[2.25]" />
            )}
            <span className="hidden sm:inline">
              {isExporting ? 'Packing...' : justDownloadedZip ? 'Downloaded' : 'Download All (.zip)'}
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
          aria-label="Mobile navigation"
          className="md:hidden border-t border-white/10 bg-[#0F1113] px-4 py-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-[#A3A3A3]"
        >
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              handleSourceClick('image');
            }}
            className={`py-1.5 hover:text-white ${activeMode === 'image' ? 'text-white' : ''}`}
          >
            Image
          </a>
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              handleSourceClick('text');
            }}
            className={`py-1.5 hover:text-white ${activeMode === 'text' ? 'text-white' : ''}`}
          >
            Text
          </a>
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              handleSourceClick('emoji');
            }}
            className={`py-1.5 hover:text-white ${activeMode === 'emoji' ? 'text-white' : ''}`}
          >
            Emoji
          </a>
          <a
            href="#previews"
            onClick={(e) => {
              e.preventDefault();
              handleSectionClick('previews');
            }}
            className="py-1.5 hover:text-white"
          >
            Previews
          </a>
          <a
            href="#checker"
            onClick={(e) => {
              e.preventDefault();
              handleSectionClick('checker');
            }}
            className="py-1.5 hover:text-white"
          >
            Checker
          </a>
          <a
            href="#export"
            onClick={(e) => {
              e.preventDefault();
              handleSectionClick('export');
            }}
            className="py-1.5 hover:text-white"
          >
            Export
          </a>
        </nav>
      )}
    </header>
  );
}
