import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  X, FileText, MessageCircle, MapPin,
  CheckCircle, Clock, ExternalLink, ArrowUpRight,
} from 'lucide-react';
import { getWhatsAppUrl } from '../data/config';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { pauseSmoothScroll } from '../hooks/useAnimations';
import { slugify } from '../utils/slug';
import PdfViewer from './PdfViewer';

export default function ProjectModal({ project, onClose }) {
  const [pdfFile, setPdfFile] = useState(null);
  const [activeImg, setActiveImg] = useState(project.image);
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const { projectStatus, title, location, typeName, approval, gallery, description, features, documentation } = project;
  const isCompleted = projectStatus === 'completed';
  const waMsg = `Hi, I'm interested in ${title} in ${location}. Please share more details and arrange a site visit.`;
  const titleId = 'project-modal-title';
  const descriptionId = 'project-modal-description';

  useFocusTrap(!pdfFile, dialogRef, {
    onEscape: onClose,
    initialFocusRef: closeBtnRef,
    resetKey: 'project-modal',
  });

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.classList.add('modal-open');
    document.body.style.overflow = 'hidden';
    const resumeSmoothScroll = pauseSmoothScroll();
    setActiveImg(project.image);
    setPdfFile(null);
    return () => {
      resumeSmoothScroll();
      document.body.classList.remove('modal-open');
      document.body.style.overflow = previousOverflow;
    };
  }, [project]);

  if (pdfFile) {
    return (
      <PdfViewer
        file={pdfFile}
        projectTitle={title}
        onClose={() => setPdfFile(null)}
      />
    );
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[110] overflow-y-auto bg-stone-950/75 backdrop-blur-md p-3 sm:p-6 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className="bg-white rounded-2xl sm:rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-stone-200 relative my-4 sm:my-6 focus:outline-none"
        onClick={e => e.stopPropagation()}
      >
        {/* Close */}
        <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            ref={closeBtnRef}
            onClick={onClose}
            aria-label="Close project details"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-stone-950/70 text-white hover:bg-stone-900 flex items-center justify-center backdrop-blur-md focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Hero image */}
        <div className="relative h-56 sm:h-80 md:h-96 w-full overflow-hidden rounded-t-2xl sm:rounded-t-3xl bg-stone-900">
          <img
            src={activeImg}
            alt={`${title} – ${typeName} in ${location}`}
            className="w-full h-full object-cover transition-all duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/30 to-transparent" aria-hidden="true"></div>
          {/* Badges */}
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex flex-wrap gap-1.5 sm:gap-2 z-10">
            {isCompleted
              ? <span className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold bg-emerald-600 text-white shadow flex items-center gap-1"><CheckCircle className="w-3 h-3" aria-hidden="true" /> Completed</span>
              : <span className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold bg-blue-600 text-white shadow flex items-center gap-1"><Clock className="w-3 h-3" aria-hidden="true" /> Ongoing</span>
            }
            <span className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold bg-stone-900/80 text-white backdrop-blur-md">{typeName}</span>
            <span className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold bg-amber-500 text-stone-950 shadow">{approval}</span>
          </div>
          <div className="absolute bottom-3 left-4 right-4 sm:bottom-4 sm:left-6 sm:right-6 text-white">
            <div className="text-2xl sm:text-4xl font-bold text-amber-300 font-serif-display mb-0.5">Contact for Pricing</div>
            <h2 id={titleId} className="text-lg sm:text-2xl font-serif-display font-normal leading-snug">{title}</h2>
            <div className="flex items-center gap-1.5 text-xs text-stone-300 mt-1">
              <MapPin className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              <span>{location}</span>
            </div>
          </div>
        </div>

        {/* Gallery thumbnails */}
        {gallery && gallery.length > 1 && (
          <div className="flex gap-2 p-2.5 sm:p-3 bg-stone-100 overflow-x-auto border-b border-stone-200" role="group" aria-label="Project gallery">
            {gallery.map((img, i) => (
              <button
                type="button"
                key={i}
                onClick={() => setActiveImg(img)}
                aria-label={`Show gallery image ${i + 1} of ${gallery.length}`}
                aria-pressed={activeImg === img}
                className={`w-16 h-12 rounded-lg overflow-hidden border-2 cursor-pointer shrink-0 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${activeImg === img ? 'border-amber-600 ring-2 ring-amber-400' : 'border-transparent hover:border-amber-600'}`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Body */}
        <div className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6">
          <div>
            <h3 className="text-xs uppercase tracking-wider font-bold text-stone-500 mb-1.5">Description</h3>
            <p id={descriptionId} className="text-stone-700 text-xs sm:text-sm leading-relaxed">{description}</p>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-wider font-bold text-stone-500 mb-2">Key Features</h3>
            <ul className="flex flex-wrap gap-1.5 sm:gap-2" aria-label="Key features">
              {features.map(f => (
                <li key={f} className="inline-flex items-center gap-1.5 px-3 py-1 bg-stone-100 rounded-full text-xs text-stone-700 font-medium border border-stone-200">
                  <svg aria-hidden="true" className="w-3 h-3 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  {f}
                </li>
              ))}
            </ul>
          </div>

          {/* Documentation */}
          <div>
            <h3 className="text-xs uppercase tracking-wider font-bold text-stone-500 mb-2">Project Documentation</h3>
            {documentation && documentation.length > 0 ? (
              <div className="space-y-2">
                {documentation.map(doc => (
                  <button
                    type="button"
                    key={doc}
                    onClick={() => setPdfFile(doc)}
                    aria-label={`View PDF document: ${doc}`}
                    className="w-full flex items-center justify-between p-3 bg-white rounded-xl border border-stone-200 hover:border-amber-500 hover:bg-amber-50 transition-all group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-red-600" aria-hidden="true" />
                      </div>
                      <div className="text-left">
                        <div className="text-sm font-semibold text-stone-900 group-hover:text-amber-900">{doc}</div>
                        <div className="text-xs text-stone-500">Click to view PDF</div>
                      </div>
                    </div>
                    <svg aria-hidden="true" className="w-4 h-4 text-stone-400 group-hover:text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-[11px] text-stone-500 bg-stone-50 p-3 sm:p-3.5 rounded-xl border border-stone-200 flex items-start gap-2">
                <FileText className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  No public documentation is currently available for this project. Please contact SVR IREAL CITY for further information.{' '}
                  <a
                    href={getWhatsAppUrl(`Hi, please share the documentation for ${title}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-amber-800 underline hover:text-amber-950"
                  >
                    Request documents on WhatsApp
                  </a>
                  .
                </span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="pt-2 space-y-3">
            <Link
              to={`/projects/${slugify(title)}`}
              onClick={onClose}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-5 rounded-full text-xs sm:text-sm font-semibold text-stone-700 hover:text-stone-900 hover:bg-stone-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span>View full project page</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
              <a href={getWhatsAppUrl(`Hi, I'd like to schedule a site visit for ${title} in ${location}.`)}
                 target="_blank" rel="noopener noreferrer"
                 className="w-full sm:w-1/2 py-3 sm:py-3.5 px-5 sm:px-6 rounded-full border border-amber-600 bg-amber-50 text-amber-900 hover:bg-amber-100 font-bold text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2">
                Schedule Site Visit
              </a>
              <a href={getWhatsAppUrl(waMsg)} target="_blank" rel="noopener noreferrer"
                 className="w-full sm:w-1/2 inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-emerald-600 text-white py-3.5 px-6 rounded-full font-bold text-sm shadow transition-colors">
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
