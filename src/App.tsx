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
import { FaviconConfig } from './types/favicon';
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

  const [activeSection, setActiveSection] = useState<string>('studio');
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
    showToast('success', 'Official iF mark restored');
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

  // Scroll spy for header active section indicator
  useEffect(() => {
    const ids = ['studio', 'previews', 'checker', 'export'];
    const handleScroll = () => {
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 60;
      if (atBottom) {
        setActiveSection('export');
        return;
      }

      const anchor = window.scrollY + Math.min(window.innerHeight * 0.35, 300);
      let current = 'studio';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (anchor >= top) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
    async (code: string, label: string): Promise<boolean> => {
      try {
        await navigator.clipboard.writeText(code);
        showToast('success', `Copied ${label} snippet to clipboard`);
        return true;
      } catch {
        showToast('error', 'Clipboard write denied by browser.');
        return false;
      }
    },
    [showToast]
  );

  const handleNavigateSection = useCallback((sectionId: string) => {
    setActiveSection(sectionId);
    document
      .getElementById(sectionId)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
      handleNavigateSection('studio');
    },
    [handleNavigateSection, showToast]
  );

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col bg-[var(--surface-canvas)] text-[var(--text-primary)]"
    >
      <Header
        activeSection={activeSection}
        isExporting={isExporting}
        justDownloadedZip={justDownloadedZip}
        onNavigateSection={handleNavigateSection}
        onDownloadZip={handleDownloadZip}
      />

      <HeroIntro onOpenChecker={() => handleNavigateSection('checker')} />

      <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-12 sm:space-y-16">
        {/* Split Studio Workbench: Sticky Control Rail + Live Multi-Surface Previews */}
        <div
          id="studio"
          className="flex flex-col lg:flex-row lg:items-start gap-6 lg:gap-8 scroll-mt-20"
        >
          <ControlPanel
            config={config}
            uploadError={uploadError}
            onUpdate={handleUpdate}
            onUploadFile={handleUploadFile}
            onClearError={() => setUploadError(null)}
            onResetDemo={handleResetDemo}
          />

          <LivePreviewPanel
            config={config}
            canUndo={canUndo}
            canRedo={canRedo}
            onUndo={() => dispatch({ type: 'UNDO' })}
            onRedo={() => dispatch({ type: 'REDO' })}
            onResetDemo={handleResetDemo}
            onUpdate={handleUpdate}
          />
        </div>

        {/* Full-Width Favicon Checker & Live Tester */}
        <div className="border-t border-[var(--border-subtle)] pt-10 sm:pt-12">
          <FaviconCheckerSection onImportIntoGenerator={handleImportFromChecker} />
        </div>

        {/* Full-Width Export & Developer Handoff */}
        <div className="border-t border-[var(--border-subtle)] pt-10 sm:pt-12">
          <ExportSection
            config={config}
            isExporting={isExporting}
            justDownloadedZip={justDownloadedZip}
            onDownloadZip={handleDownloadZip}
            onDownloadIco={handleDownloadIco}
            onDownloadSvg={handleDownloadSvg}
            onCopySnippet={handleCopySnippet}
          />
        </div>
      </main>

      <footer className="mt-8 border-t border-[var(--border-default)] bg-[var(--surface-canvas)] px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1480px] flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="h-4 w-4 text-[var(--accent-info)]"
              aria-hidden="true"
            />
            <span>100% Private — Icons Generated Locally in Your Browser</span>
          </div>
          <div className="flex items-center gap-2">
            <span>Zero logins</span>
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
