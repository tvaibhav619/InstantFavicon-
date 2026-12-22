import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  text: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 left-4 sm:left-auto z-50 animate-fade-up flex items-center justify-between sm:justify-start gap-3 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] pl-4 pr-2 py-2 text-sm text-[var(--text-primary)] shadow-lg"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {toast.type === 'success' ? (
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-[var(--status-pass)]"
            aria-hidden="true"
          />
        ) : (
          <AlertCircle
            className="h-4 w-4 shrink-0 text-[var(--status-fail)]"
            aria-hidden="true"
          />
        )}
        <span className="text-xs sm:text-sm font-medium truncate">
          {toast.text}
        </span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-white/10 hover:text-[var(--text-primary)] transition-colors duration-150"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
