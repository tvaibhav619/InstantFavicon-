import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { ControlPanel } from './components/ControlPanel';
import { ExportSection } from './components/ExportSection';
import { FaviconCheckerSection } from './components/FaviconCheckerSection';
import { GlobalDropOverlay } from './components/GlobalDropOverlay';
import { Header } from './components/Header';
import { HeroIntro } from './components/HeroIntro';
import { LivePreviewPanel } from './components/LivePreviewPanel';
import { Toast, ToastMessage } from './components/Toast';
import { FaviconConfig, InputMode } from './types/favicon';
import { validateAndReadImageFile } from './utils/canvasRenderer';
import {
  downloadAllZip,
  downloadFaviconIco,
  downloadFaviconSvg,
} from './utils/exportZip';
import {
  createInitialHistoryState,
  historyReducer,
} from './utils/historyReducer';

export default function App() {
  const [history, dispatch] = useReducer(
    historyReducer,
    undefined,
    () => createInitialHistoryState()
  );

  const config = history.present;
  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [justDownloadedZip, setJustDownloadedZip] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const dragCounterRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((type: ToastMessage['type'], text: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), type, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3000);
  }, []);

  const handleUpdate = useCallback((patch: Partial<FaviconConfig>) => {
    dispatch({ type: 'UPDATE', patch });
  }, []);

  const handleResetDemo = useCallback(() => {
    setUploadError(null);
    dispatch({ type: 'RESET' });
    showToast('success', 'Demo icon restored');
  }, [showToast]);

  const handleUploadFile = useCallback(
    async (file: File) => {
      setUploadError(null);
      try {
        const result = await validateAndReadImageFile(file);
        dispatch({
          type: 'UPDATE',
          patch: {
            mode: 'image',
            imageDataUrl: result.dataUrl,
            imageName: result.name,
            isSvgImage: result.isSvg,
          },
        });
        showToast('success', `Loaded ${result.name}`);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Unable to load image file.';
        setUploadError(msg);
        showToast('error', msg);
      }
    },
    [showToast]
  );

  // Global keyboard shortcuts: Undo (Ctrl/Cmd+Z) & Redo (Ctrl/Cmd+Shift+Z)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT') &&
        (target as HTMLInputElement).type !== 'range' &&
        (target as HTMLInputElement).type !== 'color';

      if (isTextInput) return;

      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;

      if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        dispatch({ type: 'UNDO' });
      } else if (
        (e.key.toLowerCase() === 'z' && e.shiftKey) ||
        e.key.toLowerCase() === 'y'
      ) {
        e.preventDefault();
        dispatch({ type: 'REDO' });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Global Clipboard Paste (Ctrl+V) for images
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            void handleUploadFile(file);
            return;
          }
        }
      }
    };

    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleUploadFile]);

  // Global Drag-and-Drop Overlay
  useEffect(() => {
    const hasFiles = (e: DragEvent) =>
      Array.from(e.dataTransfer?.types ?? []).includes('Files');

    const onDragEnter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragCounterRef.current += 1;
      setIsDraggingFile(true);
    };

    const onDragOver = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
    };

    const onDragLeave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragCounterRef.current = Math.max(0, dragCounterRef.current - 1);
      if (dragCounterRef.current === 0) {
        setIsDraggingFile(false);
      }
    };

    const onDrop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragCounterRef.current = 0;
      setIsDraggingFile(false);
      const file = e.dataTransfer?.files?.[0];
      if (file) {
        void handleUploadFile(file);
      }
    };

    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);

    return () => {
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [handleUploadFile]);

  const handleDownloadZip = useCallback(async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      await downloadAllZip(config);
      setJustDownloadedZip(true);
      showToast('success', 'Downloaded instantfavicon-pack.zip');
      window.setTimeout(() => setJustDownloadedZip(false), 2000);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to generate .zip bundle.'
      );
    } finally {
      setIsExporting(false);
    }
  }, [config, isExporting, showToast]);

  const handleDownloadIco = useCallback(async () => {
    try {
      await downloadFaviconIco(config);
      showToast('success', 'Downloaded favicon.ico (16, 32, 48px)');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to generate favicon.ico.'
      );
    }
  }, [config, showToast]);

  const handleDownloadSvg = useCallback(() => {
    try {
      downloadFaviconSvg(config);
      showToast('success', 'Downloaded favicon.svg');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to generate favicon.svg.'
      );
    }
  }, [config, showToast]);

  const handleCopySnippet = useCallback(
    async (code: string, label: string) => {
      try {
        await navigator.clipboard.writeText(code);
        showToast('success', `Copied ${label} snippet to clipboard`);
      } catch {
        showToast('error', 'Clipboard write denied by browser.');
      }
    },
    [showToast]
  );

  const handleNavigateSource = useCallback((mode: InputMode) => {
    dispatch({ type: 'UPDATE', patch: { mode } });
    document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleNavigateSection = useCallback((sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleImportFromChecker = useCallback(
    (params: {
      imageDataUrl: string | null;
      imageName: string;
      isSvg: boolean;
      pageTitle: string;
      domainUrl: string;
      themeColor: string | null;
      appName: string;
    }) => {
      dispatch({
        type: 'UPDATE',
        patch: {
          ...(params.imageDataUrl
            ? {
                mode: 'image',
                imageDataUrl: params.imageDataUrl,
                imageName: params.imageName,
                isSvgImage: params.isSvg,
                bgMode: 'transparent',
                padding: 4,
              }
            : {
                mode: 'text',
                text: params.domainUrl.slice(0, 2).toUpperCase() || 'IF',
              }),
          pageTitle: params.pageTitle,
          domainUrl: params.domainUrl,
          appName: params.appName,
          shortName: params.appName.slice(0, 12),
          ...(params.themeColor ? { themeColor: params.themeColor } : {}),
        },
      });
      showToast('success', `Imported ${params.domainUrl} into Studio`);
      document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [showToast]
  );

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#000000] text-white">
      <Header
        activeMode={config.mode}
        isExporting={isExporting}
        justDownloadedZip={justDownloadedZip}
        onNavigateSource={handleNavigateSource}
        onNavigateSection={handleNavigateSection}
        onDownloadZip={handleDownloadZip}
      />

      <HeroIntro
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={() => dispatch({ type: 'UNDO' })}
        onRedo={() => dispatch({ type: 'REDO' })}
        onResetDemo={handleResetDemo}
      />

      <div id="studio" className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col lg:flex-row scroll-mt-16">
        <ControlPanel
          config={config}
          uploadError={uploadError}
          onUpdate={handleUpdate}
          onUploadFile={handleUploadFile}
          onClearError={() => setUploadError(null)}
          onResetDemo={handleResetDemo}
        />

        <main className="flex-1 min-w-0 bg-[#000000] p-4 sm:p-6 lg:p-8 space-y-6">
          <LivePreviewPanel config={config} onUpdate={handleUpdate} />

          <FaviconCheckerSection onImportIntoGenerator={handleImportFromChecker} />

          <ExportSection
            config={config}
            isExporting={isExporting}
            justDownloadedZip={justDownloadedZip}
            onDownloadZip={handleDownloadZip}
            onDownloadIco={handleDownloadIco}
            onDownloadSvg={handleDownloadSvg}
            onCopySnippet={handleCopySnippet}
          />
        </main>
      </div>

      <footer className="border-t border-white/10 bg-[#000000] px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#828282]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-[#B4CDFF]" />
            <span>100% Private — Processed Locally in Your Browser</span>
          </div>
          <div className="flex items-center gap-2">
            <span>Zero uploads</span>
            <span aria-hidden="true">·</span>
            <span>Zero tracking</span>
            <span aria-hidden="true">·</span>
            <span>InstantFavicon</span>
          </div>
        </div>
      </footer>

      <GlobalDropOverlay visible={isDraggingFile} />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
