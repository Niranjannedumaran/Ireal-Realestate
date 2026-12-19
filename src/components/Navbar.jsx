import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Heart } from 'lucide-react';
import { getWhatsAppUrl, OWNER_NAME } from '../data/config';
import WhatsAppIcon from './WhatsAppIcon';
import { useFocusTrap } from '../hooks/useFocusTrap';

const desktopNavLinks = [
  { to: '/locations',       label: 'Locations' },
  { to: '/#reviews',        label: 'Reviews' },
  { to: '/#milestones',     label: '15 Years' },
  { to: '/#emi-calculator', label: 'EMI Calculator' },
  { to: '/#services',       label: 'Services' },
  { to: '/#about',          label: 'About' },
  { to: '/#faq',            label: 'FAQ' },
  { to: '/#contact',        label: 'Contact' },
];

const mobileNavLinks = [
  { to: '/',              label: 'Home' },
  { to: '/projects',      label: 'Projects' },
  { to: '/locations',     label: 'Locations' },
  { to: '/#reviews',      label: 'Reviews' },
  { to: '/#milestones',   label: '15 Years' },
  { to: '/#emi-calculator', label: 'EMI Calculator' },
  { to: '/#services',     label: 'Services' },
  { to: '/#about',        label: 'About' },
  { to: '/#faq',          label: 'FAQ' },
  { to: '/#contact',      label: 'Contact' },
];

export default function Navbar({ savedCount = 0 }) {
  const [open, setOpen] = useState(false);
  const waUrl = getWhatsAppUrl();
  const drawerRef = useRef(null);
  const closeBtnRef = useRef(null);
  const location = useLocation();

  useFocusTrap(open, drawerRef, {
    onEscape: () => setOpen(false),
    initialFocusRef: closeBtnRef,
  });

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  // Close the drawer if navigation happens from browser back/forward.
  useEffect(() => {
    setOpen(false);
  }, [location.key]);

  return (
    <header className="fixed top-0 w-full z-50 glass-nav transition-all duration-300">
      <div className="gs-nav max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12 py-3 flex justify-between items-center">

        {/* ── Logo ── */}
        <Link to="/"
              aria-label="SVR IREAL CITY – Home"
              className="flex items-center gap-2.5 sm:gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg p-1">
          <img src="/assets/logo-mark.png" alt="" className="h-10 sm:h-12 w-auto transition-transform group-hover:scale-105" />
          <div className="hidden sm:block lg:hidden xl:block">
            <span className="block text-xs tracking-widest uppercase font-bold text-stone-900">SVR IREAL CITY</span>
            <span className="block text-[9px] tracking-wider uppercase font-semibold text-stone-500 -mt-0.5">ISO 9001 : 2015</span>
          </div>
        </Link>

        {/* ── Desktop Nav (lg and up) ── */}
        <nav className="hidden lg:flex items-center gap-3 xl:gap-4 2xl:gap-5 text-[10px] xl:text-[11px] 2xl:text-xs font-semibold uppercase tracking-wider text-stone-700"
             aria-label="Main Navigation">
          {desktopNavLinks.map(l => (
            <Link key={l.to} to={l.to} className="hover:text-amber-700 transition-colors py-1 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded">
              {l.label}
            </Link>
          ))}
        </nav>

        {/* ── Desktop Actions (lg and up) ── */}
        <div className="hidden lg:flex items-center gap-2">
          <button type="button" aria-label={`Saved projects (${savedCount})`}
                  className="hidden 2xl:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-stone-300 hover:border-stone-900 bg-white/80 hover:bg-white text-stone-800 text-xs font-semibold transition-all shadow-sm">
            <Heart className="w-4 h-4 text-rose-500" aria-hidden="true" />
            <span>Saved ({savedCount})</span>
          </button>

          {/* WhatsApp button with real icon */}
          <a href={waUrl} target="_blank" rel="noopener noreferrer"
             aria-label={`Chat with ${OWNER_NAME} on WhatsApp`}
             className="inline-flex items-center gap-2 bg-[#25D366]/10 text-emerald-800 border border-[#25D366]/40 px-3 xl:px-4 py-2 rounded-full text-[11px] xl:text-xs font-bold hover:bg-[#25D366] hover:text-white hover:border-[#25D366] transition-all shadow-sm group whitespace-nowrap">
            <WhatsAppIcon className="w-4 h-4 text-[#25D366] group-hover:text-white transition-colors" aria-hidden="true" />
            <span>WhatsApp {OWNER_NAME}</span>
          </a>

          <Link to="/projects"
                className="inline-flex items-center gap-1.5 bg-stone-900 text-white rounded-full px-4 xl:px-5 py-2 hover:bg-amber-700 transition-all text-[11px] xl:text-xs font-medium shadow-sm whitespace-nowrap">
            View Projects
          </Link>
        </div>

        {/* ── Mobile / Tablet Controls (below lg) ── */}
        <div className="flex lg:hidden items-center gap-1.5">
          <Link to="/projects"
                className="hidden sm:inline-flex items-center gap-1.5 bg-stone-900 text-white rounded-full px-4 py-2 hover:bg-amber-700 transition-all text-xs font-medium shadow-sm">
            View Projects
          </Link>
          <a href={waUrl} target="_blank" rel="noopener noreferrer"
             aria-label={`Chat with ${OWNER_NAME} on WhatsApp`}
             className="p-2 rounded-full text-[#25D366] hover:bg-emerald-50 transition-colors">
            <WhatsAppIcon className="w-5 h-5" aria-hidden="true" />
          </a>
          <button type="button" onClick={() => setOpen(true)}
                  aria-label="Open navigation menu"
                  aria-expanded={open}
                  aria-controls="mobile-navigation"
                  aria-haspopup="dialog"
                  className="p-2 rounded-xl text-stone-800 hover:bg-stone-200/60 transition-colors">
            <Menu className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* ── Mobile Drawer ── */}
      {open && (
        <div className="fixed inset-0 bg-stone-950/60 backdrop-blur-sm z-50 lg:hidden"
             onClick={() => setOpen(false)}>
          <div
            ref={drawerRef}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-menu-title"
            tabIndex={-1}
            className="fixed top-0 right-0 w-4/5 max-w-sm h-full bg-[#FAF8F5] p-6 shadow-2xl flex flex-col justify-between overflow-y-auto focus:outline-none"
            onClick={e => e.stopPropagation()}
          >

            {/* Drawer header */}
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-stone-200">
                <div className="flex items-center gap-2">
                  <img src="/assets/logo-mark.png" alt="" className="h-8 w-auto" />
                  <span id="mobile-menu-title" className="font-bold text-sm text-stone-900">SVR IREAL CITY</span>
                </div>
                <button type="button" ref={closeBtnRef} onClick={() => setOpen(false)}
                        aria-label="Close navigation menu"
                        className="p-2 rounded-full text-stone-600 hover:bg-stone-200 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500">
                  <X className="w-6 h-6" aria-hidden="true" />
                </button>
              </div>

              {/* Links */}
              <nav className="flex flex-col space-y-3.5 py-6 text-sm font-medium text-stone-800" aria-label="Mobile Navigation">
                {mobileNavLinks.map(l => (
                  <Link key={l.to} to={l.to} onClick={() => setOpen(false)}
                        className="hover:text-amber-700 transition-colors py-1.5 flex items-center justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded">
                    <span>{l.label}</span>
                    <svg aria-hidden="true" className="w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                ))}
              </nav>
            </div>

            {/* Drawer footer */}
            <div className="space-y-3 pt-6 border-t border-stone-200">
              <a href={waUrl} target="_blank" rel="noopener noreferrer"
                 className="w-full flex items-center justify-center gap-2.5 bg-[#25D366] text-white py-3.5 px-4 rounded-xl font-semibold shadow hover:bg-emerald-600 transition-colors text-sm">
                <WhatsAppIcon className="w-5 h-5" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
              </a>
              <Link to="/#contact" onClick={() => setOpen(false)}
                    className="w-full flex items-center justify-center gap-2 bg-stone-900 text-white py-3 px-4 rounded-xl font-medium hover:bg-stone-800 transition-colors text-sm">
                Send Inquiry
              </Link>
              <p className="text-center text-xs text-stone-500">SVR IREAL CITY · Chennai, Tamil Nadu</p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
