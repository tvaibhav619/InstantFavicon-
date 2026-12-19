import { UploadCloud } from 'lucide-react';

interface GlobalDropOverlayProps {
  visible: boolean;
}

export function GlobalDropOverlay({ visible }: GlobalDropOverlayProps) {
  if (!visible) return null;

  return (
    <div
      aria-hidden={!visible}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-6"
    >
      <div className="flex max-w-md flex-col items-center gap-3 rounded-md border border-dashed border-[#D1FE17] bg-[#0F1113] px-10 py-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D1FE17]/10 text-[#D1FE17]">
          <UploadCloud className="h-6 w-6" />
        </div>
        <p className="font-display text-lg font-bold text-white">
          Drop image to generate icons
        </p>
        <p className="text-xs text-[#828282]">
          PNG, JPG, WebP, or SVG · Processed locally in your browser
        </p>
      </div>
    </div>
  );
}
