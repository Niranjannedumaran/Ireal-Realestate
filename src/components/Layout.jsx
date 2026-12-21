import { Outlet, useLocation } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from './Navbar';
import Footer from './Footer';
import WhatsAppFloat from './WhatsAppFloat';
import ScrollManager from './ScrollManager';
import { initSmoothScroll, killSmoothScroll } from '../hooks/useAnimations';

export default function Layout() {
  const location = useLocation();
  const mainRef = useRef(null);

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    initSmoothScroll();
    return () => killSmoothScroll();
  }, []);

  /* Smooth reload (loader exit + content fade-in) and route-change transitions */
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const loader = document.getElementById('svr-loader');

    if (reduced) {
      if (loader) loader.remove();
      gsap.set(main, { clearProps: 'all' });
      return undefined;
    }

    let tl;
    if (loader) {
      gsap.set(main, { opacity: 0, y: 12 });
      tl = gsap.timeline();
      const box = loader.querySelector('.svr-loader-box');
      if (box) {
        tl.to(box, { opacity: 0, y: -10, duration: 0.32, ease: 'power2.out' }, 0.05);
      }
      tl.to(loader, {
        autoAlpha: 0,
        duration: 0.5,
        ease: 'power2.inOut',
        onComplete: () => loader.remove(),
      }, 0.16)
        .to(main, {
          opacity: 1,
          y: 0,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          onComplete: () => ScrollTrigger.refresh(),
        }, 0.14);
    } else {
      tl = gsap.fromTo(
        main,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          onComplete: () => ScrollTrigger.refresh(),
        }
      );
    }

    return () => { if (tl) tl.kill(); };
  }, [location.key]);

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

      <div id="smooth-wrapper">
        <div id="smooth-content">
          <main id="main-content" ref={mainRef} tabIndex={-1} className="relative z-10 focus:outline-none">
            <Outlet />
          </main>

          <Footer />
        </div>
      </div>

      <WhatsAppFloat />
    </div>
  );
}
