import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { getWhatsAppUrl, OWNER_NAME } from '../data/config';
import WhatsAppIcon from './WhatsAppIcon';

export default function WhatsAppFloat() {
  const [visible, setVisible] = useState(false);
  const waUrl = getWhatsAppUrl();

  useEffect(() => {
    if (sessionStorage.getItem('bubbleDismissed')) return;
    const t = setTimeout(() => setVisible(true), 4000);
    return () => clearTimeout(t);
  }, []);

  function dismiss() {
    setVisible(false);
    sessionStorage.setItem('bubbleDismissed', '1');
  }

  return (
    <aside aria-label="WhatsApp Contact">

      {/* Chat bubble */}
      {visible && (
        <div className="fixed bottom-24 right-4 sm:right-6 z-50 bg-white rounded-2xl p-4 shadow-2xl border border-stone-200 max-w-[260px] flex items-start gap-3 animate-fade-in">
          <div className="w-10 h-10 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0">
            <WhatsAppIcon className="w-5 h-5" />
          </div>
          <div className="text-xs min-w-0">
            <div className="font-bold text-stone-900 mb-0.5">SVR IREAL CITY</div>
            <div className="text-stone-500">Looking for a plot in Chennai? Chat with us!</div>
            <div className="mt-2.5 flex items-center gap-3">
              <a href={waUrl} target="_blank" rel="noopener noreferrer"
                 className="inline-flex items-center gap-1 text-[#25D366] font-bold hover:underline text-xs">
                <WhatsAppIcon className="w-3.5 h-3.5" />
                Chat Now →
              </a>
              <button onClick={dismiss} className="text-stone-400 hover:text-stone-600 text-xs font-medium transition-colors">
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Button — real WhatsApp icon + pulse */}
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat with ${OWNER_NAME} on WhatsApp`}
        className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center justify-center gap-2 bg-[#25D366] text-white p-3.5 sm:px-4 sm:py-3 rounded-full shadow-2xl hover:bg-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-300 transition-all duration-300 whatsapp-pulse"
      >
        <WhatsAppIcon className="w-6 h-6 sm:w-7 sm:h-7" />
        <span className="text-xs font-bold tracking-wide pr-1 hidden sm:inline-block">
          Chat with {OWNER_NAME}
        </span>
      </a>
    </aside>
  );
}
