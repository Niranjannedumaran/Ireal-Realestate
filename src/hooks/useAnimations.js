/**
 * useAnimations.js
 * Central animation system — exact replica of the original HTML site:
 * - GSAP hero entry timeline
 * - ScrollTrigger reveals (gs-reveal-up, gs-reveal-text, gs-reveal-img, gs-reveal-scale)
 * - Animated number counters (gs-stat .counter)
 * - Portfolio horizontal-pin carousel (desktop) + scroll-snap (mobile)
 * - Journey section stagger + SVG connector draw
 * - SVG path stroke-dashoffset draw
 * - IntersectionObserver card reveal (.content-reveal-item)
 * - Video play/pause on visibility
 * - Smooth scroll for anchor links
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const REDUCED =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ══════════════════════════════════════════════════════════════
   0.  GSAP SCROLLSMOOTHER (inertial page scroll)
   ══════════════════════════════════════════════════════════════ */
export function initSmoothScroll() {
  if (REDUCED || typeof window === 'undefined') return null;
  const wrapper = document.getElementById('smooth-wrapper');
  const content = document.getElementById('smooth-content');
  if (!wrapper || !content) return null;

  const existing = ScrollSmoother.get();
  if (existing) return existing;

  const smoother = ScrollSmoother.create({
    wrapper,
    content,
    smooth: 1.1,
    speed: 1,
    smoothTouch: 0, // keep native touch scrolling on phones/tablets
    effects: false,
    normalizeScroll: false,
    ignoreMobileResize: true,
  });
  // Prevent native CSS smooth scrolling from fighting ScrollSmoother
  document.documentElement.style.scrollBehavior = 'auto';
  return smoother;
}

export function killSmoothScroll() {
  const smoother = ScrollSmoother.get();
  if (smoother) smoother.kill();
}

let _smoothPauseCount = 0;

/** Pause/resume inertial scrolling while modals or drawers are open. */
export function pauseSmoothScroll() {
  const smoother = ScrollSmoother.get();
  if (!smoother) return () => {};
  _smoothPauseCount += 1;
  if (_smoothPauseCount === 1) smoother.paused(true);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    _smoothPauseCount = Math.max(0, _smoothPauseCount - 1);
    if (_smoothPauseCount === 0) {
      const current = ScrollSmoother.get();
      if (current) current.paused(false);
    }
  };
}

/**
 * Scroll the page to a pixel position, element, or CSS selector.
 * Uses ScrollSmoother when active and falls back to native scrolling.
 */
export function scrollPageTo(target, smooth = true, offset = 0) {
  if (typeof window === 'undefined') return;
  const reduced = REDUCED || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shouldSmooth = smooth && !reduced;
  const smoother = ScrollSmoother.get();
  const position = offset ? `top ${offset}px` : 'top top';

  if (smoother) {
    const hasInertia = smoother.smooth() > 0;
    if (typeof target === 'number') {
      if (shouldSmooth && !hasInertia) {
        window.scrollTo({ top: target, behavior: 'smooth' });
      } else {
        smoother.scrollTo(target, shouldSmooth);
      }
      return;
    }
    if (!target) return;
    if (!hasInertia) {
      const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top, behavior: shouldSmooth ? 'smooth' : 'auto' });
      return;
    }
    if (shouldSmooth) {
      smoother.scrollTo(target, true, position);
    } else {
      const y = smoother.offset(target, position);
      smoother.scrollTo(y, false);
    }
    return;
  }

  let top;
  if (typeof target === 'number') {
    top = target;
  } else if (target) {
    top = target.getBoundingClientRect().top + window.pageYOffset - offset;
  } else {
    return;
  }
  window.scrollTo({ top, behavior: shouldSmooth ? 'smooth' : 'auto' });
}

/* ══════════════════════════════════════════════════════════════
   1.  SMOOTH SCROLL — wires all <a href="#..."> clicks
   ══════════════════════════════════════════════════════════════ */
export function setupSmoothScroll() {
  const handleClick = e => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    const id = anchor.getAttribute('href').slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    scrollPageTo(target, true, 96); // matches scroll-padding-top: 6rem
  };
  document.addEventListener('click', handleClick);
  return () => document.removeEventListener('click', handleClick);
}

/* Kill ScrollTrigger instances when the single-page Home unmounts so route
   pages do not inherit pinned sections or scroll measurements. Keep the
   ScrollSmoother instance itself alive — it lives in the persistent Layout. */
export function cleanupAnimations() {
  ScrollTrigger.getAll().forEach(trigger => {
    if (trigger.vars?.id === 'ScrollSmoother' || trigger.vars?.data === 'ScrollSmoother') return;
    try {
      trigger.kill(true);
    } catch (_) {
      trigger.kill();
    }
  });
}

/* ══════════════════════════════════════════════════════════════
   2.  CONTENT-REVEAL (IntersectionObserver on .content-reveal-item)
   ══════════════════════════════════════════════════════════════ */
let _revealObs = null;

export function observeRevealItems(root = document) {
  if (!('IntersectionObserver' in window) || REDUCED) {
    // Instantly make all items visible in reduced-motion mode
    document
      .querySelectorAll('.content-reveal-item')
      .forEach(el => el.classList.add('in-view'));
    return;
  }

  document.documentElement.classList.add('has-reveal');

  if (!_revealObs) {
    _revealObs = new IntersectionObserver(
      entries => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          e.target.classList.add('in-view');
          _revealObs.unobserve(e.target);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -3% 0px' }
    );
  }

  const selector = root.querySelectorAll
    ? '.content-reveal-item:not(.in-view)'
    : null;

  if (selector) {
    root.querySelectorAll(selector).forEach(el => _revealObs.observe(el));
  }
}

/* ══════════════════════════════════════════════════════════════
   3.  JOURNEY IntersectionObserver
   ══════════════════════════════════════════════════════════════ */
export function setupJourneyObserver(sectionEl) {
  if (!sectionEl || !('IntersectionObserver' in window) || REDUCED) {
    if (sectionEl) {
      sectionEl.classList.add('journey-animate', 'journey-visible');
    }
    return;
  }
  sectionEl.classList.add('journey-animate');
  const obs = new IntersectionObserver(
    entries => {
      if (entries.some(e => e.isIntersecting)) {
        sectionEl.classList.add('journey-visible');
        obs.disconnect();
      }
    },
    { threshold: 0.12 }
  );
  obs.observe(sectionEl);
}

/* ══════════════════════════════════════════════════════════════
   4.  VIDEO play/pause on scroll visibility
   ══════════════════════════════════════════════════════════════ */
export function setupVideoObserver() {
  const videos = document.querySelectorAll('video[data-loop]');
  if (!videos.length) return;

  if (!('IntersectionObserver' in window)) {
    videos.forEach(v => { v.muted = true; v.play().catch(() => {}); });
    return;
  }

  const obs = new IntersectionObserver(
    entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.muted = true;
          e.target.play().catch(() => {});
        } else {
          e.target.pause();
        }
      });
    },
    { threshold: 0.25 }
  );
  videos.forEach(v => obs.observe(v));
}

/* ══════════════════════════════════════════════════════════════
   5.  NUMBER COUNTER ANIMATION
   Animates every .counter[data-target] when it enters the viewport
   ══════════════════════════════════════════════════════════════ */
export function setupCounters() {
  if (!('IntersectionObserver' in window)) return;

  const counters = document.querySelectorAll('.counter[data-target]');
  if (!counters.length) return;

  const obs = new IntersectionObserver(
    entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        obs.unobserve(e.target);

        const el = e.target;
        const target = parseInt(el.getAttribute('data-target'), 10) || 0;

        if (REDUCED) {
          el.textContent = target;
          return;
        }

        // GSAP counter tween  (matches original: 1.8s, power2.out, snap)
        if (typeof gsap !== 'undefined') {
          const obj = { val: 0 };
          gsap.to(obj, {
            val: target,
            duration: 1.8,
            ease: 'power2.out',
            onUpdate() {
              el.textContent = Math.round(obj.val);
            },
            onComplete() {
              el.textContent = target;
            },
          });
        } else {
          // Vanilla fallback
          const duration = 1800;
          const start = performance.now();
          function step(now) {
            const p = Math.min((now - start) / duration, 1);
            el.textContent = Math.round(p * target);
            if (p < 1) requestAnimationFrame(step);
            else el.textContent = target;
          }
          requestAnimationFrame(step);
        }
      });
    },
    { threshold: 0.3 }
  );

  counters.forEach(c => obs.observe(c));
}

/* ══════════════════════════════════════════════════════════════
   6.  SVG PATH DRAW (stroke-dashoffset scrub)
   ══════════════════════════════════════════════════════════════ */
export function setupPathAnimations() {
  if (REDUCED || typeof gsap === 'undefined') return;

  document.querySelectorAll('.path-anim').forEach(path => {
    try {
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: path.closest('section') || path.closest('div'),
          start: 'top 90%',
          end: 'bottom top',
          scrub: 1,
        },
      });
    } catch (_) {}
  });
}

/* ══════════════════════════════════════════════════════════════
   7.  HERO ENTRY TIMELINE (runs once on mount)
   ══════════════════════════════════════════════════════════════ */
export function runHeroTimeline() {
  if (REDUCED || typeof gsap === 'undefined') {
    // Make everything visible immediately
    document
      .querySelectorAll('.gs-title .line-inner, .gs-hero-meta, .gs-hero-main, .gs-nav')
      .forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; });
    return;
  }

  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

  tl.from('.gs-nav', { y: -20, opacity: 0, duration: 1, delay: 0.1 })
    .from(
      '.gs-title .line-inner',
      { y: 100, opacity: 0, rotationZ: 2, duration: 1.3, stagger: 0.15, ease: 'expo.out' },
      '-=0.6'
    )
    .from('.gs-hero-img-small', { width: 0, opacity: 0, duration: 1, ease: 'expo.out' }, '-=1')
    .from(
      '.gs-hero-meta',
      { y: 25, opacity: 0, duration: 0.8, stagger: 0.1 },
      '-=0.8'
    )
    .from(
      '.gs-hero-main',
      { y: 60, scale: 0.96, opacity: 0, duration: 1.4, ease: 'expo.out', clearProps: 'all' },
      '-=1'
    );
}

/* ══════════════════════════════════════════════════════════════
   8.  SCROLL-TRIGGERED GSAP REVEALS
   ══════════════════════════════════════════════════════════════ */
export function setupScrollReveals() {
  if (REDUCED || typeof gsap === 'undefined') return;

  /* gs-reveal-up — single element fade+rise */
  gsap.utils.toArray('.gs-reveal-up').forEach(el => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 88%' },
      y: 40, opacity: 0, duration: 1, ease: 'power4.out',
    });
  });

  /* gs-reveal-text — line-inner fragments slide up */
  gsap.utils.toArray('.gs-reveal-text').forEach(block => {
    const lines = block.querySelectorAll('.line-inner');
    if (!lines.length) return;
    gsap.to(lines, {
      scrollTrigger: { trigger: block, start: 'top 88%' },
      y: 0, opacity: 1, rotationZ: 0,
      duration: 1.1, stagger: 0.03, ease: 'expo.out',
    });
  });

  /* gs-reveal-img — container scale+rotate + parallax on img */
  gsap.utils.toArray('.gs-reveal-img').forEach(container => {
    const img = container.querySelector('img');
    gsap.from(container, {
      scrollTrigger: { trigger: container, start: 'top 92%' },
      scale: 0.85, opacity: 0, rotation: -4, duration: 1.3, ease: 'expo.out',
    });
    if (img) {
      gsap.to(img, {
        yPercent: 12, ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top bottom', end: 'bottom top', scrub: true,
        },
      });
    }
  });

  /* gs-reveal-scale + gs-stat with counter (stats banner) */
  const statsEl = document.querySelector('.gs-reveal-scale');
  if (statsEl) {
    gsap.from(statsEl, {
      scrollTrigger: { trigger: statsEl, start: 'top 88%' },
      scale: 0.96, opacity: 0, duration: 1.2, ease: 'power4.out',
    });

    gsap.utils.toArray('.gs-stat').forEach((stat, i) => {
      gsap.from(stat, {
        scrollTrigger: { trigger: statsEl, start: 'top 75%' },
        y: 30, opacity: 0, duration: 0.9,
        delay: i * 0.1, ease: 'power4.out',
      });
    });
  }
}

/* ══════════════════════════════════════════════════════════════
   9.  PORTFOLIO CAROUSEL
   Desktop: GSAP horizontal pin
   Mobile:  CSS scroll-snap + dot sync
   ══════════════════════════════════════════════════════════════ */
export function setupPortfolioCarousel() {
  const section   = document.getElementById('portfolio-section');
  const track     = document.querySelector('.cards-track');
  const container = document.getElementById('portfolio-container-el');
  if (!section || !track || !container) return;

  const cards = Array.from(container.querySelectorAll('.portfolio-card'));
  const dotsEl = document.getElementById('portfolio-dots');

  /* ── dot helpers ── */
  function getDots() {
    return Array.from(document.querySelectorAll('.portfolio-dot'));
  }

  function syncDots(activeIdx) {
    getDots().forEach((dot, i) => {
      const active = i === activeIdx;
      dot.setAttribute('aria-current', String(active));
      dot.style.width = active ? '1.5rem' : '0.5rem';
      dot.classList.toggle('bg-stone-900', active);
      dot.classList.toggle('bg-stone-300', !active);
    });
    const hint = document.getElementById('portfolio-drag-hint');
    if (hint && activeIdx > 0) hint.style.opacity = '0';
  }

  /* ── global nav helpers (called by JSX buttons) ── */
  window.scrollPortfolioTo = idx => {
    if (cards[idx]) {
      cards[idx].scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'nearest', inline: 'start' });
    }
  };

  /* ── Desktop: GSAP horizontal pin ── */
  if (!REDUCED && typeof gsap !== 'undefined' && window.innerWidth > 768) {
    const getAmount = () => -(track.scrollWidth - window.innerWidth + 80);
    const tween = gsap.to(track, { x: getAmount, ease: 'none' });
    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => `+=${Math.abs(getAmount())}`,
      pin: true,
      animation: tween,
      scrub: 1,
      invalidateOnRefresh: true,
    });

    // Alternating vertical bob on each card
    cards.forEach((card, i) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.abs(getAmount())}`,
          scrub: 1,
        },
        y: i % 2 === 0 ? 25 : -25,
        ease: 'sine.inOut',
      });
    });

    window.portfolioScrollStep = dir => {
      const cardW = (cards[0]?.offsetWidth || 440) + 32;
      const range = Math.abs(st.end - st.start);
      const frac  = (cardW / (track.scrollWidth - window.innerWidth + 80)) * range;
      const docEl = document.scrollingElement || document.documentElement;
      scrollPageTo(docEl.scrollTop + dir * frac, true);
    };

  } else {
    /* ── Mobile fallback ── */
    window.portfolioScrollStep = dir => {
      const step = (cards[0]?.offsetWidth || 320) + 16;
      container.scrollBy({ left: dir * step, behavior: REDUCED ? 'auto' : 'smooth' });
    };

    let raf = 0;
    container.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const cl = container.getBoundingClientRect().left;
        let best = 0, minD = Infinity;
        cards.forEach((c, i) => {
          const d = Math.abs(c.getBoundingClientRect().left - cl);
          if (d < minD) { minD = d; best = i; }
        });
        syncDots(best);
      });
    }, { passive: true });
  }
}
