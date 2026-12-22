import { UploadCloud } from 'lucide-react';

interface GlobalDropOverlayProps {
  visible: boolean;
}

export function GlobalDropOverlay({ visible }: GlobalDropOverlayProps) {
  if (!visible) return null;

  return (
    <div
      aria-hidden={!visible}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-6 animate-fade-up"
    >
      <div className="flex max-w-md flex-col items-center gap-3 rounded-lg border border-dashed border-[var(--accent-lime)] bg-[var(--surface-panel)] px-10 py-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-lime)]/12 text-[var(--accent-lime)]">
          <UploadCloud className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="font-display text-lg font-bold text-[var(--text-primary)]">
          Drop image to generate icons
        </p>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
          PNG, JPG, WebP, or SVG · Processed locally in your browser
        </p>
      </div>
    </div>
  );
}
