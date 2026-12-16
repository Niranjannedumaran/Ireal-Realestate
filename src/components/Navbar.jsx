import { useState } from 'react';
import { Menu, X, Heart } from 'lucide-react';
import { getWhatsAppUrl, OWNER_NAME } from '../data/config';
import WhatsAppIcon from './WhatsAppIcon';

const navLinks = [
  { href: '#hero',          label: 'Home' },
  { href: '#projects',      label: 'Projects' },
  { href: '#reviews',       label: 'Reviews' },
  { href: '#milestones',    label: '15 Years' },
  { href: '#emi-calculator',label: 'EMI Calculator' },
  { href: '#services',      label: 'Services' },
  { href: '#about',         label: 'About' },
  { href: '#faq',           label: 'FAQ' },
  { href: '#contact',       label: 'Contact' },
];

export default function Navbar({ savedCount = 0 }) {
  const [open, setOpen] = useState(false);
  const waUrl = getWhatsAppUrl();

  return (
    <header className="fixed top-0 w-full z-50 glass-nav transition-all duration-300">
      <div className="gs-nav max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12 py-3 flex justify-between items-center">

        {/* ── Logo ── */}
        <a href="#hero"
           className="flex items-center gap-2.5 sm:gap-3 group focus:outline-none focus:ring-2 focus:ring-amber-500 rounded-lg p-1">
          <img src="/assets/logo-mark.png" alt="SVR IREAL CITY"
               className="h-10 sm:h-12 w-auto transition-transform group-hover:scale-105" />
          <div className="hidden sm:block">
            <span className="block text-xs tracking-widest uppercase font-bold text-stone-900">SVR IREAL CITY</span>
            <span className="block text-[9px] tracking-wider uppercase font-semibold text-stone-500 -mt-0.5">ISO 9001 : 2015</span>
          </div>
        </a>

        {/* ── Desktop Nav ── */}
        <nav className="hidden xl:flex items-center gap-7 text-xs font-semibold uppercase tracking-wider text-stone-700"
             aria-label="Main Navigation">
          {navLinks.map(l => (
            <a key={l.href} href={l.href} className="hover:text-amber-700 transition-colors py-1">
              {l.label}
            </a>
          ))}
        </nav>

        {/* ── Desktop Actions ── */}
        <div className="hidden md:flex items-center gap-2.5">
          <button className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-stone-300 hover:border-stone-900 bg-white/80 hover:bg-white text-stone-800 text-xs font-semibold transition-all shadow-sm">
            <Heart className="w-4 h-4 text-rose-500" />
            <span>Saved ({savedCount})</span>
          </button>

          {/* WhatsApp button with real icon */}
          <a href={waUrl} target="_blank" rel="noopener noreferrer"
             className="inline-flex items-center gap-2 bg-[#25D366]/10 text-emerald-800 border border-[#25D366]/40 px-4 py-2 rounded-full text-xs font-bold hover:bg-[#25D366] hover:text-white hover:border-[#25D366] transition-all shadow-sm group">
            <WhatsAppIcon className="w-4 h-4 text-[#25D366] group-hover:text-white transition-colors" />
            <span>WhatsApp {OWNER_NAME}</span>
          </a>

          <a href="#projects"
             className="inline-flex items-center gap-1.5 bg-stone-900 text-white rounded-full px-5 py-2 hover:bg-amber-700 transition-all text-xs font-medium shadow-sm">
            View Projects
          </a>
        </div>

        {/* ── Mobile Controls ── */}
        <div className="flex items-center gap-1.5 xl:hidden">
          <a href={waUrl} target="_blank" rel="noopener noreferrer"
             aria-label="Chat on WhatsApp"
             className="p-2 rounded-full text-[#25D366] hover:bg-emerald-50 transition-colors">
            <WhatsAppIcon className="w-5 h-5" />
          </a>
          <button onClick={() => setOpen(true)} aria-label="Open menu"
                  className="p-2 rounded-xl text-stone-800 hover:bg-stone-200/60 transition-colors">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* ── Mobile Drawer ── */}
      {open && (
        <div className="fixed inset-0 bg-stone-950/60 backdrop-blur-sm z-50 xl:hidden"
             onClick={() => setOpen(false)}>
          <div className="fixed top-0 right-0 w-4/5 max-w-sm h-full bg-[#FAF8F5] p-6 shadow-2xl flex flex-col justify-between overflow-y-auto"
               onClick={e => e.stopPropagation()}>

            {/* Drawer header */}
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-stone-200">
                <div className="flex items-center gap-2">
                  <img src="/assets/logo-mark.png" alt="SVR IREAL CITY" className="h-8 w-auto" />
                  <span className="font-bold text-sm text-stone-900">SVR IREAL CITY</span>
                </div>
                <button onClick={() => setOpen(false)} aria-label="Close menu"
                        className="p-2 rounded-full text-stone-600 hover:bg-stone-200 transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Links */}
              <nav className="flex flex-col space-y-3.5 py-6 text-sm font-medium text-stone-800">
                {navLinks.map(l => (
                  <a key={l.href} href={l.href} onClick={() => setOpen(false)}
                     className="hover:text-amber-700 transition-colors py-1.5 flex items-center justify-between">
                    <span>{l.label}</span>
                    <svg className="w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </a>
                ))}
              </nav>
            </div>

            {/* Drawer footer */}
            <div className="space-y-3 pt-6 border-t border-stone-200">
              <a href={waUrl} target="_blank" rel="noopener noreferrer"
                 className="w-full flex items-center justify-center gap-2.5 bg-[#25D366] text-white py-3.5 px-4 rounded-xl font-semibold shadow hover:bg-emerald-600 transition-colors text-sm">
                <WhatsAppIcon className="w-5 h-5" />
                <span>Chat on WhatsApp</span>
              </a>
              <a href="#contact" onClick={() => setOpen(false)}
                 className="w-full flex items-center justify-center gap-2 bg-stone-900 text-white py-3 px-4 rounded-xl font-medium hover:bg-stone-800 transition-colors text-sm">
                Send Inquiry
              </a>
              <p className="text-center text-xs text-stone-500">SVR IREAL CITY · Chennai, Tamil Nadu</p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
