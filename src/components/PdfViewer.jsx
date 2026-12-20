import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Download, FileText, X } from 'lucide-react';
import { useFocusTrap } from '../hooks/useFocusTrap';

/**
 * Full-screen PDF preview with an always-visible close control.
 * Used by both the project modal and the project detail page so every
 * document opens in the site (with a close button) instead of a raw tab.
 */
export default function PdfViewer({ file, projectTitle, onClose }) {
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const encodedFile = encodeURIComponent(file).replace(/[()]/g, c => (c === '(' ? '%28' : '%29'));
  const url = `/${encodedFile}`;

  useFocusTrap(true, dialogRef, {
    onEscape: onClose,
    initialFocusRef: closeBtnRef,
    resetKey: file,
  });

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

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
        <div className="flex items-center justify-between gap-3 px-3 sm:px-4 py-2.5 sm:py-3 border-b border-stone-200 bg-white shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-red-100 text-red-600 flex items-center justify-center shrink-0" aria-hidden="true">
              <FileText className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 id="pdf-viewer-title" className="text-sm sm:text-base font-bold text-stone-900 truncate">{file}</h2>
              {projectTitle && <p className="text-xs text-stone-500 truncate">{projectTitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={url}
              download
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

        {/* PDF */}
        <div className="flex-1 min-h-0 bg-stone-100">
          <iframe
            src={`${url}#view=FitH`}
            className="w-full h-full border-0"
            title={`${file} preview`}
          />
        </div>
      </div>
    </div>,
    document.body
  );
}
