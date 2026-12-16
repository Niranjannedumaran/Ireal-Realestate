import { useEffect, useRef } from 'react';
import { ArrowDown, BadgeCheck, Shield } from 'lucide-react';
import { getWhatsAppUrl } from '../data/config';
import { runHeroTimeline, setupVideoObserver } from '../hooks/useAnimations';
import WhatsAppIcon from './WhatsAppIcon';

export default function Hero() {
  const waUrl = getWhatsAppUrl();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    requestAnimationFrame(() => {
      runHeroTimeline();
      setupVideoObserver();
    });
  }, []);

  return (
    <section id="hero" className="min-h-screen pt-28 sm:pt-36 pb-12 sm:pb-16 px-4 sm:px-6 md:px-12 max-w-[1400px] mx-auto flex flex-col justify-center">

      <div className="relative z-10 w-full mb-8">

        {/* Eyebrow — animated as gs-hero-meta */}
        <div className="gs-hero-meta inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/90 border border-amber-300 text-amber-950 text-xs font-semibold tracking-wider uppercase mb-5 sm:mb-6 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block"></span>
          <span>Chennai Real Estate Advisory · SVR IREAL CITY</span>
        </div>

        {/* Headline — gs-title, each word wrapped for GSAP line-inner slide */}
        <h1 className="gs-title text-4xl sm:text-6xl md:text-8xl lg:text-[6.8rem] font-normal tracking-tight leading-[1.08] sm:leading-[1.02] text-stone-900 font-serif-display">
          <div className="line-wrapper block">
            <div className="line-inner">Find a Place That</div>
          </div>
          <div className="line-wrapper block mt-1 sm:mt-2">
            <div className="line-inner flex items-center flex-wrap gap-2.5 sm:gap-4 md:gap-5">
              <span>Feels Like Home.</span>
              {/* Architecture pill  */}
              <div className="gs-hero-img-small inline-block w-14 h-9 sm:w-20 sm:h-12 md:w-28 md:h-16 rounded-full overflow-hidden align-middle shadow-md border border-stone-300 shrink-0">
                <img
                  src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=360&q=80"
                  alt="Chennai real estate"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </h1>

        {/* Subtitle */}
        <p className="gs-hero-meta mt-5 sm:mt-6 text-base sm:text-xl md:text-2xl text-stone-700 max-w-3xl font-light leading-relaxed">
          SVR IREAL CITY — ISO 9001:2015 certified real estate developers. Explore DTCP approved residential plots and completed projects across Chennai, Tamil Nadu.
        </p>

        {/* CTAs */}
        <div className="gs-hero-meta mt-7 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
          <a
            href="#projects"
            className="inline-flex items-center justify-center gap-2 bg-stone-900 text-white rounded-full px-7 sm:px-8 py-3.5 sm:py-4 hover:bg-amber-700 transition-all duration-300 text-sm sm:text-base font-medium shadow-md hover:shadow-lg group"
          >
            <span>View Our Projects</span>
            <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-1" />
          </a>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-[#25D366] text-white rounded-full px-6 sm:px-7 py-3.5 sm:py-4 hover:bg-emerald-600 transition-all duration-300 text-sm sm:text-base font-semibold shadow-md hover:shadow-lg"
          >
            <WhatsAppIcon className="w-5 h-5" />
            <span>Chat on WhatsApp</span>
          </a>

          {/* Trust badges */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 sm:gap-3 text-[11px] sm:text-xs font-semibold text-stone-600 bg-white/80 px-4 py-2.5 rounded-2xl sm:rounded-full border border-stone-200">
            <span className="flex items-center gap-1 text-emerald-700">
              <BadgeCheck className="w-3.5 h-3.5" /> DTCP Approved Projects
            </span>
            <span className="text-stone-300 hidden sm:inline">•</span>
            <span className="flex items-center gap-1 text-amber-800">
              <Shield className="w-3.5 h-3.5" /> ISO 9001:2015 Certified
            </span>
          </div>
        </div>
      </div>

      {/* Hero video — gs-hero-main */}
      <div className="gs-hero-main w-full h-[50vh] md:h-[65vh] rounded-[2rem] overflow-hidden relative shadow-2xl border border-stone-200">
        <div className="absolute inset-0 bg-stone-950/20 z-10 rounded-[2rem] pointer-events-none"></div>
        <video
          src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/generated-videos/9109ecbb-cdc4-4815-981e-2ea83be13765/1779682946127-64f8684a-b85f-4722-9f37-cc3ca5858b50.mp4"
          poster="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80"
          data-loop="true"
          muted
          playsInline
          preload="metadata"
          loop
          aria-label="Contemporary residential architectural property"
          className="w-full h-full object-cover object-center scale-105"
        />
        <div className="absolute bottom-6 left-6 z-20 bg-stone-950/80 backdrop-blur-md text-white px-5 py-3 rounded-2xl border border-white/10 flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">Active Chennai Projects</div>
            <div className="text-sm font-medium">8 Completed · 6 Ongoing</div>
          </div>
        </div>
      </div>
    </section>
  );
}
