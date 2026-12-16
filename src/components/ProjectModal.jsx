import { useState, useEffect } from 'react';
import { X, FileText, Download, ArrowLeft, MessageCircle, MapPin, CheckCircle, Clock } from 'lucide-react';
import { getWhatsAppUrl } from '../data/config';

export default function ProjectModal({ project, onClose }) {
  const [pdfFile, setPdfFile] = useState(null);
  const [activeImg, setActiveImg] = useState(project.image);
  const { projectStatus, title, location, typeName, approval, gallery, description, features, documentation } = project;
  const isCompleted = projectStatus === 'completed';
  const waMsg = `Hi, I'm interested in ${title} in ${location}. Please share more details and arrange a site visit.`;

  useEffect(() => {
    document.body.classList.add('modal-open');
    setActiveImg(project.image);
    return () => document.body.classList.remove('modal-open');
  }, [project]);

  if (pdfFile) {
    return (
      <div className="fixed inset-0 z-[60] bg-stone-950/90 flex items-center justify-center p-2 sm:p-4">
        <div className="bg-white rounded-2xl w-full max-w-6xl h-[95vh] flex flex-col shadow-2xl border border-stone-200">
          <div className="flex items-center justify-between p-3 sm:p-4 border-b border-stone-200 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <button onClick={() => setPdfFile(null)} className="p-2 rounded-lg text-stone-600 hover:bg-stone-100 transition-colors shrink-0">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-stone-900 truncate">{pdfFile}</h3>
                <p className="text-xs text-stone-500 truncate">{title}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a href={`/${pdfFile}`} download className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-300 hover:bg-stone-50 text-xs font-semibold text-stone-700 transition-colors">
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Download</span>
              </a>
              <button onClick={() => setPdfFile(null)} className="p-2 rounded-lg text-stone-600 hover:bg-stone-100 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-hidden relative bg-stone-100">
            <iframe src={`/${encodeURIComponent(pdfFile)}`} className="w-full h-full border-0" title={pdfFile} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/75 backdrop-blur-md p-3 sm:p-6 flex items-center justify-center"
         onClick={onClose}>
      <div className="bg-white rounded-2xl sm:rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-stone-200 relative my-4 sm:my-6"
           onClick={e => e.stopPropagation()}>
        {/* Close */}
        <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 flex items-center gap-1.5 sm:gap-2">
          <button onClick={onClose} className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-stone-950/70 text-white hover:bg-stone-900 flex items-center justify-center backdrop-blur-md">
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Hero image */}
        <div className="relative h-56 sm:h-80 md:h-96 w-full overflow-hidden rounded-t-2xl sm:rounded-t-3xl bg-stone-900">
          <img src={activeImg} alt={title} className="w-full h-full object-cover transition-all duration-300" />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/30 to-transparent"></div>
          {/* Badges */}
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex flex-wrap gap-1.5 sm:gap-2 z-10">
            {isCompleted
              ? <span className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold bg-emerald-600 text-white shadow flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Completed</span>
              : <span className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold bg-blue-600 text-white shadow flex items-center gap-1"><Clock className="w-3 h-3" /> Ongoing</span>
            }
            <span className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold bg-stone-900/80 text-white backdrop-blur-md">{typeName}</span>
            <span className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold bg-amber-500 text-stone-950 shadow">{approval}</span>
          </div>
          <div className="absolute bottom-3 left-4 right-4 sm:bottom-4 sm:left-6 sm:right-6 text-white">
            <div className="text-2xl sm:text-4xl font-bold text-amber-300 font-serif-display mb-0.5">Contact for Pricing</div>
            <h3 className="text-lg sm:text-2xl font-serif-display font-normal leading-snug">{title}</h3>
            <div className="flex items-center gap-1.5 text-xs text-stone-300 mt-1">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>{location}</span>
            </div>
          </div>
        </div>

        {/* Gallery thumbnails */}
        {gallery && gallery.length > 1 && (
          <div className="flex gap-2 p-2.5 sm:p-3 bg-stone-100 overflow-x-auto border-b border-stone-200">
            {gallery.map((img, i) => (
              <div key={i} onClick={() => setActiveImg(img)}
                   className={`w-16 h-12 rounded-lg overflow-hidden border-2 cursor-pointer shrink-0 transition-all ${activeImg === img ? 'border-amber-600 ring-2 ring-amber-400' : 'border-transparent hover:border-amber-600'}`}>
                <img src={img} alt={`Gallery ${i+1}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        )}

        {/* Body */}
        <div className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6">
          <div>
            <h4 className="text-xs uppercase tracking-wider font-bold text-stone-400 mb-1.5">Description</h4>
            <p className="text-stone-700 text-xs sm:text-sm leading-relaxed">{description}</p>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-wider font-bold text-stone-400 mb-2">Key Features</h4>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {features.map(f => (
                <span key={f} className="inline-flex items-center gap-1.5 px-3 py-1 bg-stone-100 rounded-full text-xs text-stone-700 font-medium border border-stone-200">
                  <svg className="w-3 h-3 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  {f}
                </span>
              ))}
            </div>
          </div>

          {/* Documentation */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-bold text-stone-400 mb-2">Project Documentation</h4>
            {documentation && documentation.length > 0 ? (
              <div className="space-y-2">
                {documentation.map(doc => (
                  <button key={doc} onClick={() => setPdfFile(doc)}
                          className="w-full flex items-center justify-between p-3 bg-white rounded-xl border border-stone-200 hover:border-amber-500 hover:bg-amber-50 transition-all group">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-red-600" />
                      </div>
                      <div className="text-left">
                        <div className="text-sm font-semibold text-stone-900 group-hover:text-amber-900">{doc}</div>
                        <div className="text-xs text-stone-500">Click to view PDF</div>
                      </div>
                    </div>
                    <svg className="w-4 h-4 text-stone-400 group-hover:text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-[11px] text-stone-500 bg-stone-50 p-3 sm:p-3.5 rounded-xl border border-stone-200 flex items-start gap-2">
                <FileText className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                <span>No public documentation is currently available for this project. Please contact SVR IREAL CITY for further information.</span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5 sm:gap-3">
            <a href={getWhatsAppUrl(`Hi, I'd like to schedule a site visit for ${title} in ${location}.`)}
               target="_blank" rel="noopener noreferrer"
               className="w-full sm:w-1/2 py-3 sm:py-3.5 px-5 sm:px-6 rounded-full border border-amber-600 bg-amber-50 text-amber-900 hover:bg-amber-100 font-bold text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2">
              Schedule Site Visit
            </a>
            <a href={getWhatsAppUrl(waMsg)} target="_blank" rel="noopener noreferrer"
               className="w-full sm:w-1/2 inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-emerald-600 text-white py-3.5 px-6 rounded-full font-bold text-sm shadow transition-colors">
              <MessageCircle className="w-5 h-5" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
