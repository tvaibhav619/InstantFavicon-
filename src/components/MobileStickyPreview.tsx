import { Download } from 'lucide-react';
import { FaviconConfig } from '../types/favicon';
import { FaviconCanvas } from './FaviconCanvas';

interface MobileStickyPreviewProps {
  config: FaviconConfig;
  onDownloadZip: () => void;
  isExporting: boolean;
}

export function MobileStickyPreview({
  config,
  onDownloadZip,
  isExporting,
}: MobileStickyPreviewProps) {
  return (
    <div
      className="sticky top-14 z-20 flex lg:hidden items-center justify-between gap-3 border-b border-white/10 bg-[#0F1113]/95 backdrop-blur-md px-3 py-2"
      data-testid="mobile-sticky-preview"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="checkerboard-grid flex items-center gap-2 rounded border border-white/10 px-2.5 py-1.5">
          <FaviconCanvas config={config} size={16} displaySize={16} />
          <FaviconCanvas config={config} size={32} displaySize={24} />
          <FaviconCanvas config={config} size={48} displaySize={32} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-white">
            {config.pageTitle || 'Live Preview'}
          </p>
          <p className="font-mono-num text-[11px] text-[#828282]">
            16 · 24 · 32px
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onDownloadZip}
        disabled={isExporting}
        aria-label="Download favicon pack zip"
        className="inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-full bg-[#D1FE17] px-3.5 text-xs font-semibold text-[#1A1A1A] shrink-0 whitespace-nowrap"
      >
        <Download className="h-4 w-4" />
        <span>.zip</span>
      </button>
    </div>
  );
}
