import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  Download, FileText, X, Loader2, AlertTriangle, ZoomIn, ZoomOut,
} from 'lucide-react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { pauseSmoothScroll } from '../hooks/useAnimations';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

function PdfPage({ pdf, pageNumber, width }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!pdf || !width) return undefined;
    let cancelled = false;
    let renderTask = null;

    (async () => {
      try {
        const page = await pdf.getPage(pageNumber);
        if (cancelled) return;
        const baseViewport = page.getViewport({ scale: 1 });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const scale = (width * dpr) / baseViewport.width;
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        const ctx = canvas.getContext('2d');
        renderTask = page.render({ canvasContext: ctx, viewport, canvas });
        await renderTask.promise;
      } catch (err) {
        if (err?.name !== 'RenderingCancelledException') {
          console.error('PDF page render failed', err);
        }
      }
    })();

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [pdf, pageNumber, width]);

  return (
    <canvas
      ref={canvasRef}
      className="block w-full h-auto bg-white shadow-md ring-1 ring-stone-300/70"
      aria-label={`PDF page ${pageNumber}`}
      role="img"
    />
  );
}

/**
 * Full-screen PDF preview rendered with pdf.js (not the browser's PDF plugin),
 * so documents display reliably on desktop and mobile with our own Close control.
 */
export default function PdfViewer({ file, projectTitle, onClose }) {
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const scrollRef = useRef(null);
  const encodedFile = encodeURIComponent(file).replace(/[()]/g, c => (c === '(' ? '%28' : '%29'));
  const url = `/${encodedFile}`;

  const [pdf, setPdf] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [status, setStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [zoom, setZoom] = useState(1);
  const [containerWidth, setContainerWidth] = useState(0);

  useFocusTrap(true, dialogRef, {
    onEscape: onClose,
    initialFocusRef: closeBtnRef,
    resetKey: file,
  });

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const resumeSmoothScroll = pauseSmoothScroll();
    return () => {
      resumeSmoothScroll();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Load the document with pdf.js
  useEffect(() => {
    let cancelled = false;
    let loadingTask = null;
    let loadedDoc = null;

    setPdf(null);
    setNumPages(0);
    setStatus('loading');
    setErrorMsg('');
    setZoom(1);

    (async () => {
      try {
        loadingTask = pdfjsLib.getDocument({ url });
        const doc = await loadingTask.promise;
        if (cancelled) {
          doc.destroy();
          return;
        }
        loadedDoc = doc;
        setPdf(doc);
        setNumPages(doc.numPages);
        setStatus('ready');
      } catch (err) {
        if (cancelled) return;
        console.error('PDF load failed', err);
        setStatus('error');
        setErrorMsg(err?.message || 'Unable to load this PDF.');
      }
    })();

    return () => {
      cancelled = true;
      try { loadingTask?.destroy(); } catch { /* ignore */ }
      try { loadedDoc?.destroy(); } catch { /* ignore */ }
    };
  }, [url]);

  // Measure available width (and keep in sync on resize/rotation)
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;

    const update = () => {
      const styles = window.getComputedStyle(el);
      const padX = parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight);
      setContainerWidth(Math.max(200, Math.floor(el.clientWidth - padX)));
    };
    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const maxPageWidth = 920;
  const pageWidth = Math.max(200, Math.round(Math.min(containerWidth, maxPageWidth) * zoom));

  const pages = Array.from({ length: numPages }, (_, i) => i + 1);

  return createPortal(
    <div
      className="fixed inset-0 z-[120] bg-stone-950/90 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdf-viewer-title"
        tabIndex={-1}
        onClick={e => e.stopPropagation()}
        className="bg-white rounded-2xl w-full max-w-6xl h-[calc(100dvh-1rem)] sm:h-[95vh] flex flex-col shadow-2xl border border-stone-200 overflow-hidden focus:outline-none"
      >
        {/* Header — stays visible above the PDF */}
        <div className="flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 border-b border-stone-200 bg-white shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-red-100 text-red-600 flex items-center justify-center shrink-0" aria-hidden="true">
              <FileText className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 id="pdf-viewer-title" className="text-sm sm:text-base font-bold text-stone-900 truncate">{file}</h2>
              <p className="text-xs text-stone-500 truncate">
                {projectTitle || 'Project document'}
                {status === 'ready' && numPages > 0 ? ` · ${numPages} ${numPages === 1 ? 'page' : 'pages'}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {status === 'ready' && (
              <div className="hidden sm:flex items-center rounded-lg border border-stone-300 overflow-hidden" role="group" aria-label="Zoom controls">
                <button
                  type="button"
                  onClick={() => setZoom(z => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
                  aria-label="Zoom out"
                  disabled={zoom <= 0.6}
                  className="p-2 text-stone-600 hover:bg-stone-100 disabled:opacity-40 disabled:hover:bg-transparent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  <ZoomOut className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="px-2 text-xs font-semibold text-stone-600 tabular-nums min-w-[3rem] text-center" aria-live="polite">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom(z => Math.min(2.4, Number((z + 0.15).toFixed(2))))}
                  aria-label="Zoom in"
                  disabled={zoom >= 2.4}
                  className="p-2 text-stone-600 hover:bg-stone-100 disabled:opacity-40 disabled:hover:bg-transparent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  <ZoomIn className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
            <a
              href={url}
              download
              aria-label={`Download ${file}`}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border border-stone-300 hover:bg-stone-50 text-xs font-semibold text-stone-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Download</span>
            </a>
            <button
              type="button"
              ref={closeBtnRef}
              onClick={onClose}
              aria-label="Close PDF preview"
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg bg-stone-900 hover:bg-amber-700 text-white text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* PDF pages */}
        <div ref={scrollRef} className="flex-1 min-h-0 overflow-auto bg-stone-200/80 p-3 sm:p-5">
          {status === 'loading' && (
            <div className="h-full min-h-[200px] flex flex-col items-center justify-center gap-3 text-stone-600" role="status" aria-live="polite">
              <Loader2 className="w-7 h-7 animate-spin text-amber-700" aria-hidden="true" />
              <p className="text-sm font-medium">Loading PDF…</p>
            </div>
          )}

          {status === 'error' && (
            <div className="h-full min-h-[200px] flex flex-col items-center justify-center gap-3 text-center px-4" role="alert">
              <span className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center" aria-hidden="true">
                <AlertTriangle className="w-6 h-6" />
              </span>
              <div>
                <p className="text-sm font-bold text-stone-900">Couldn't display this PDF in the viewer</p>
                <p className="text-xs text-stone-600 mt-1 max-w-md">{errorMsg}</p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-stone-900 hover:bg-amber-700 text-white text-xs font-bold transition-colors"
                >
                  Open PDF in new tab
                </a>
                <a
                  href={url}
                  download
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-stone-300 hover:bg-stone-50 text-xs font-semibold text-stone-700 transition-colors"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  Download
                </a>
              </div>
            </div>
          )}

          {status === 'ready' && (
            <div className="flex flex-col items-center gap-4 sm:gap-5">
              {pages.map(n => (
                <div key={n} style={{ width: `${pageWidth}px` }} className="max-w-full">
                  <PdfPage pdf={pdf} pageNumber={n} width={pageWidth} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
