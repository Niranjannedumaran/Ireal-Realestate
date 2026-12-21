import { useCallback, useEffect, useRef, useState } from 'react';
import { REVIEWS } from '../data/projects';
import StarRating from './StarRating';

const MOBILE_QUERY = '(max-width: 639px)';
const CARDS_PER_PAGE = 2;
const TOTAL_PAGES = Math.ceil(REVIEWS.length / CARDS_PER_PAGE);
const AUTO_SLIDE_MS = 3800;
const RESUME_DELAY_MS = 2500;
const CARD_GAP = 12;

function ReviewCard({ review: r, compact = false }) {
  if (compact) {
    return (
      <article className="bg-white rounded-2xl p-3.5 border border-stone-200 shadow-sm flex flex-col h-full">
        <div className="flex items-center gap-0.5 mb-2.5">
          <StarRating rating={r.rating} size="w-3.5 h-3.5" />
          <span className="ml-0.5 text-[10px] font-bold text-stone-500">{r.rating}.0</span>
        </div>
        <p className="text-stone-700 text-[11px] leading-relaxed mb-3 grow">{r.text}</p>
        <div className="flex items-center gap-2 pt-2.5 border-t border-stone-100">
          <div className={`w-7 h-7 rounded-full ${r.color} flex items-center justify-center font-bold text-[10px] shrink-0`}>{r.initials}</div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-stone-900 leading-tight truncate">{r.name}</div>
            <div className="text-[10px] text-stone-500 leading-tight truncate">Plot Buyer · {r.project}</div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="content-reveal-item bg-white rounded-3xl p-6 border border-stone-200 shadow-sm hover:shadow-md transition-all">
      <div className="flex items-center gap-1 mb-4">
        <StarRating rating={r.rating} />
        <span className="ml-1 text-xs font-bold text-stone-500">{r.rating}.0</span>
      </div>
      <p className="text-stone-700 text-sm leading-relaxed mb-5">{r.text}</p>
      <div className="flex items-center gap-3 pt-4 border-t border-stone-100">
        <div className={`w-10 h-10 rounded-full ${r.color} flex items-center justify-center font-bold text-sm shrink-0`}>{r.initials}</div>
        <div>
          <div className="text-sm font-bold text-stone-900">{r.name}</div>
          <div className="text-xs text-stone-500">Plot Buyer · {r.project}</div>
        </div>
      </div>
    </div>
  );
}

export default function Reviews() {
  const [page, setPage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches
  );
  const trackRef = useRef(null);
  const resumeTimerRef = useRef(null);
  const scrollTimerRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const handleChange = () => setIsMobile(mq.matches);
    handleChange();
    mq.addEventListener?.('change', handleChange);
    return () => mq.removeEventListener?.('change', handleChange);
  }, []);

  const scrollToPage = useCallback((targetPage) => {
    const track = trackRef.current;
    if (!track) return;
    const firstCard = track.children[0];
    if (!firstCard) return;
    const step = firstCard.getBoundingClientRect().width + CARD_GAP;
    track.scrollTo({
      left: Math.round(step * targetPage * CARDS_PER_PAGE),
      behavior: 'smooth',
    });
  }, []);

  useEffect(() => {
    if (!isMobile) return;
    scrollToPage(page);
  }, [page, isMobile, scrollToPage]);

  useEffect(() => {
    if (!isMobile || paused) return undefined;
    const id = window.setInterval(() => {
      setPage(prev => (prev + 1) % TOTAL_PAGES);
    }, AUTO_SLIDE_MS);
    return () => window.clearInterval(id);
  }, [isMobile, paused]);

  useEffect(() => {
    if (!isMobile) return undefined;
    const handleResize = () => scrollToPage(page);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isMobile, page, scrollToPage]);

  useEffect(() => () => {
    window.clearTimeout(resumeTimerRef.current);
    window.clearTimeout(scrollTimerRef.current);
  }, []);

  const pauseAutoSlide = useCallback(() => {
    window.clearTimeout(resumeTimerRef.current);
    setPaused(true);
  }, []);

  const resumeAutoSlide = useCallback(() => {
    window.clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = window.setTimeout(() => setPaused(false), RESUME_DELAY_MS);
  }, []);

  const handleTrackScroll = useCallback(() => {
    window.clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = window.setTimeout(() => {
      const track = trackRef.current;
      if (!track) return;
      const firstCard = track.children[0];
      if (!firstCard) return;
      const step = firstCard.getBoundingClientRect().width + CARD_GAP;
      const nextPage = Math.round(track.scrollLeft / (step * CARDS_PER_PAGE));
      const clamped = Math.max(0, Math.min(TOTAL_PAGES - 1, nextPage));
      setPage(prev => (prev === clamped ? prev : clamped));
    }, 140);
  }, []);

  const handleDotClick = (index) => {
    pauseAutoSlide();
    setPage(index);
    resumeAutoSlide();
  };

  return (
    <section id="reviews" className="py-16 sm:py-24 px-4 sm:px-6 md:px-12 max-w-[1400px] mx-auto">
      <div className="text-center mb-10 sm:mb-14">
        <span className="text-xs uppercase font-bold tracking-widest text-amber-700 block mb-2">What Our Customers Say</span>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif-display font-normal text-stone-900 mb-3">Customer Reviews</h2>
        <div className="inline-flex flex-col sm:flex-row items-center gap-3 mt-4 bg-white border border-stone-200 rounded-2xl px-6 py-4 shadow-sm">
          <div className="text-5xl font-serif-display font-normal text-amber-600">4.6</div>
          <div className="flex flex-col items-center sm:items-start gap-1">
            <StarRating rating={4.6} size="w-5 h-5" />
            <div className="text-sm font-semibold text-stone-700">4.6 / 5 from our customers</div>
            <div className="text-xs text-stone-500">Based on verified buyer feedback</div>
          </div>
        </div>
      </div>

      {/* Mobile: auto-sliding carousel (2 cards per view, pauses on touch) */}
      <div className="sm:hidden">
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          onTouchStart={pauseAutoSlide}
          onTouchEnd={resumeAutoSlide}
          onTouchCancel={resumeAutoSlide}
          className="flex items-stretch gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Customer reviews carousel"
        >
          {REVIEWS.map(r => (
            <div key={r.id} className="snap-start shrink-0 w-[calc(50%_-_6px)]">
              <ReviewCard review={r} compact />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center gap-2 mt-4" role="tablist" aria-label="Review slides">
          {Array.from({ length: TOTAL_PAGES }).map((_, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              aria-selected={page === index}
              aria-label={`Show review slide ${index + 1} of ${TOTAL_PAGES}`}
              onClick={() => handleDotClick(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                page === index ? 'w-6 bg-amber-600' : 'w-2 bg-stone-300 hover:bg-stone-400'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Tablet / desktop: grid */}
      <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {REVIEWS.map(r => (
          <ReviewCard key={r.id} review={r} />
        ))}
      </div>
    </section>
  );
}
