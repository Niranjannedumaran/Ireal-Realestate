import { Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import WhatsAppFloat from './WhatsAppFloat';
import ScrollManager from './ScrollManager';

export default function Layout() {
  useEffect(() => {
    window.history.scrollRestoration = 'manual';
  }, []);

  function skipToContent(event) {
    event.preventDefault();
    const main = document.getElementById('main-content');
    if (main) {
      main.focus({ preventScroll: true });
      main.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }

  return (
    <div
      className="relative w-full min-h-screen"
      style={{ fontFamily: "'DM Sans', sans-serif", backgroundColor: '#F7F5F0', color: '#1A1A1A' }}
    >
      <a
        href="#main-content"
        onClick={skipToContent}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-stone-900 focus:text-white focus:px-4 focus:py-2.5 focus:rounded-full focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Background decorative gold flow lines */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden hidden md:block" aria-hidden="true">
        <svg className="absolute top-0 w-[150vw] h-[150vh] left-[-25vw]" viewBox="0 0 1000 1000" fill="none" preserveAspectRatio="xMidYMid slice">
          <path id="bg-line-1" d="M -100 200 C 300 100, 600 500, 1100 300" stroke="#C98B32" strokeWidth="1.8" opacity="0.22" className="path-anim" />
          <path id="bg-line-2" d="M -100 600 C 400 800, 500 200, 1100 700" stroke="#C98B32" strokeWidth="1.2" opacity="0.18" className="path-anim" />
        </svg>
      </div>

      {/* gs-nav — the header inner div carries this class so GSAP can target it */}
      <Navbar />

      <ScrollManager />

      <main id="main-content" tabIndex={-1} className="relative z-10 focus:outline-none">
        <Outlet />
      </main>

      <Footer />
      <WhatsAppFloat />
    </div>
  );
}
