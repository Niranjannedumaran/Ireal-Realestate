import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { scrollPageTo } from '../hooks/useAnimations';

/**
 * Handles route-level scroll behavior with GSAP ScrollSmoother:
 * - Navigating to a new page scrolls to the top.
 * - Same-page hash links glide smoothly to the section.
 * - Cross-page hash links jump to the section after the destination has
 *   rendered, then settle once more after layout/ScrollTrigger measurements.
 */
export default function ScrollManager() {
  const location = useLocation();
  const previousPath = useRef(null);
  const isInitialLoad = useRef(true);

  useEffect(() => {
    const { hash, pathname } = location;
    const previous = previousPath.current;
    const isInitial = isInitialLoad.current;
    const samePage = previous === pathname;
    previousPath.current = pathname;
    isInitialLoad.current = false;

    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      const timers = [];
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (samePage && !isInitial) {
        const target = document.getElementById(id);
        if (target) {
          scrollPageTo(target, !reduceMotion, 96);
        }
        return undefined;
      }

      // Destination page may still be painting / measuring ScrollTriggers.
      timers.push(setTimeout(() => {
        const target = document.getElementById(id);
        if (target) scrollPageTo(target, false, 96);
      }, 120));
      timers.push(setTimeout(() => {
        const target = document.getElementById(id);
        if (target) scrollPageTo(target, false, 96);
      }, 450));
      return () => timers.forEach(clearTimeout);
    }

    if (isInitial) return undefined;

    scrollPageTo(0, false);

    if (pathname) {
      requestAnimationFrame(() => {
        const main = document.getElementById('main-content');
        if (main) main.focus({ preventScroll: true });
      });
    }
    return undefined;
  }, [location.key, location.pathname, location.hash]);

  return null;
}
