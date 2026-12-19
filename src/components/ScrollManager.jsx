import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

function scrollInstant(targetOrCoords) {
  const html = document.documentElement;
  const previous = html.style.scrollBehavior;
  html.style.scrollBehavior = 'auto';

  if (typeof targetOrCoords === 'number') {
    window.scrollTo(0, targetOrCoords);
  } else if (targetOrCoords) {
    targetOrCoords.scrollIntoView({ behavior: 'auto', block: 'start' });
  }

  requestAnimationFrame(() => {
    html.style.scrollBehavior = previous;
  });
}

/**
 * Handles route-level scroll behavior:
 * - Navigating to a new page scrolls to the top.
 * - Same-page hash links scroll smoothly to the section.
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
          target.scrollIntoView({
            behavior: reduceMotion ? 'auto' : 'smooth',
            block: 'start',
          });
        }
        return undefined;
      }

      // Destination page may still be painting / measuring ScrollTriggers.
      timers.push(setTimeout(() => scrollInstant(document.getElementById(id)), 120));
      timers.push(setTimeout(() => scrollInstant(document.getElementById(id)), 450));
      return () => timers.forEach(clearTimeout);
    }

    if (isInitial) return undefined;

    scrollInstant(0);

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
