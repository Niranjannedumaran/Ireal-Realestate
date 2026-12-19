import { useEffect, useRef, useState } from 'react';
import {
  TrendingUp, Waves, Landmark, ArrowRight,
  Home, Building2, Map, Key, Calendar, BarChart2,
  MessageSquare, CheckCircle2, MapPin, ChevronDown, ChevronRight
} from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Projects from './components/Projects';
import Reviews from './components/Reviews';
import EMICalculator from './components/EMICalculator';
import About from './components/About';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Milestones from './components/Milestones';
import WhatsAppFloat from './components/WhatsAppFloat';
import WhatsAppIcon from './components/WhatsAppIcon';
import {
  observeRevealItems,
  setupScrollReveals,
  setupPathAnimations,
  setupPortfolioCarousel,
  setupJourneyObserver,
  setupSmoothScroll,
  setupCounters,
  setupVideoObserver,
} from './hooks/useAnimations';
import { getWhatsAppUrl, OWNER_NAME } from './data/config';
import { PROJECTS } from './data/projects';
import { SITES } from './data/sites';
import ProjectModal from './components/ProjectModal';

/* ─── Featured carousel projects ──────────────────────────── */
const FEATURED = [
  PROJECTS.find(p => p.id === 101),
  PROJECTS.find(p => p.id === 103),
  PROJECTS.find(p => p.id === 108),
  PROJECTS.find(p => p.id === 201),
  PROJECTS.find(p => p.id === 205),
];

/* ─── FAQ data ─────────────────────────────────────────────── */
const FAQS = [
  { q: 'What is SVR IREAL CITY?', a: 'SVR IREAL CITY is an ISO 9001:2015 certified real estate developer based in Chennai, Tamil Nadu. We specialize in DTCP approved residential plots, completed layouts and new residential developments across Chennai.' },
  { q: 'What is the difference between CMDA and DTCP approvals?', a: 'CMDA (Chennai Metropolitan Development Authority) governs urban planning within the Chennai metropolitan area, whereas DTCP (Directorate of Town and Country Planning) covers peripheral suburban and non-metropolitan Tamil Nadu areas. Verified CMDA or DTCP layout sanction guarantees that roads, parks, and basic civic approvals are legitimate.' },
  { q: 'Are there any hidden brokerage charges for buyers?', a: 'No. For primary sales, there is zero brokerage charged to the buyer. Terms are fully transparent and agreed upon upfront before any site visits or paperwork.' },
  { q: 'How do I arrange an accompanied physical site visit?', a: 'Tap the "Chat on WhatsApp" or "Details" button on any project card. Let Niranjan know your preferred day and time. Niranjan will coordinate gate access, accompany you, and provide local orientation.' },
  { q: 'What documents should I verify before purchasing a plot?', a: 'Essential documents include the Parent Title Deed, Patta / Chitta, DTCP Layout Approval, Encumbrance Certificate (EC) for at least 30 years, and clear title documentation. SVR IREAL CITY maintains these for all completed projects.' },
];

/* ─── Services data ─────────────────────────────────────────── */
const SERVICES = [
  { Icon: Home,       title: 'Property Buying Assistance',  desc: 'Identify DTCP approved plots and completed layouts across Chennai that match your budget and desired timeline.',               msg: `Hi ${OWNER_NAME}, I would like assistance with buying a property in Chennai.` },
  { Icon: Building2,  title: 'Ongoing Project Inquiries',   desc: 'Get the latest updates on our ongoing projects — High Quality City, Shankar Nagar, Sri Padhmavathy Nagar and more.',         msg: `Hi ${OWNER_NAME}, I would like information about your ongoing projects.` },
  { Icon: Map,        title: 'Residential Plot Discovery',  desc: 'Discover verified DTCP approved plots along developing Chennai corridors for building or long-term investment growth.',       msg: `Hi ${OWNER_NAME}, I am looking for residential plots in Chennai.` },
  { Icon: CheckCircle2,title:'Documentation Support',       desc: 'Full documentation support including DTCP approvals, title deeds, and clear title for all completed projects.',               msg: `Hi ${OWNER_NAME}, I need help understanding the documentation for a project.` },
  { Icon: Calendar,   title: 'Site Visit Coordination',     desc: 'Accompanied property walkthroughs scheduled around your availability. Inspect the layout, road access, and infrastructure.', msg: `Hi ${OWNER_NAME}, I would like to schedule a site visit.` },
  { Icon: BarChart2,  title: 'Market Insights',             desc: 'Practical advice on Chennai property locations, prevailing square-foot prices, and realistic value comparisons across localities.', msg: `Hi ${OWNER_NAME}, I would like advice on Chennai property market rates.` },
];

/* ─── Journey steps ─────────────────────────────────────────── */
const STEPS = [
  { num: '01', phase: 'Phase 1', title: 'Understand Your Needs', desc: 'We start with an honest discussion about your preferred Chennai location, budget, family requirements, and timeline.', note: 'Free consultation', img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80' },
  { num: '02', phase: 'Phase 2', title: 'Discover Suitable Projects', desc: 'Review our completed and ongoing DTCP approved projects that align with your criteria, with full documentation available.', note: '14 projects available', img: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80' },
  { num: '03', phase: 'Phase 3', title: 'Arrange a Site Visit', desc: 'Schedule accompanied site visits at your convenience to inspect the layout, infrastructure, road access, and approvals.', note: 'Accompanied inspection', img: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80' },
  { num: '04', phase: 'Phase 4', title: 'Move Forward with Confidence', desc: 'Receive clear assistance coordinating documentation, transparent DTCP verification, and key milestones to complete your purchase.', note: 'DTCP documentation support', img: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80', isLast: true },
];

export default function App() {
  const journeyRef = useRef(null);
  const [openFaq, setOpenFaq] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const didInit = useRef(false);

  /* Keep the scroll position across reloads (SPA renders after load, so the
     browser's native scroll restoration often resets to the top). */
  useEffect(() => {
    const KEY = 'svr-scroll-y';
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const saved = Number(sessionStorage.getItem(KEY) || 0);
    let raf = 0;
    let restoreTimer;
    let settleTimer;

    const saveScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        sessionStorage.setItem(KEY, String(window.scrollY));
      });
    };
    window.addEventListener('scroll', saveScroll, { passive: true });

    if (saved > 0 && !window.location.hash) {
      const restore = () => {
        const html = document.documentElement;
        const prev = html.style.scrollBehavior;
        html.style.scrollBehavior = 'auto';
        window.scrollTo(0, saved);
        requestAnimationFrame(() => { html.style.scrollBehavior = prev; });
      };
      // Wait for layout + ScrollTrigger pinning, then settle once more.
      restoreTimer = setTimeout(() => {
        restore();
        settleTimer = setTimeout(restore, 250);
      }, 180);
    }

    return () => {
      window.removeEventListener('scroll', saveScroll);
      cancelAnimationFrame(raf);
      clearTimeout(restoreTimer);
      clearTimeout(settleTimer);
    };
  }, []);

  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;
    // After full paint
    setTimeout(() => {
      setupSmoothScroll();
      setupScrollReveals();
      setupPathAnimations();
      setupPortfolioCarousel();
      setupCounters();
      setupVideoObserver();
      observeRevealItems();
      if (journeyRef.current) setupJourneyObserver(journeyRef.current);
    }, 100);
  }, []);

  function toggleFaq(i) {
    setOpenFaq(prev => (prev === i ? null : i));
  }

  return (
    <div className="relative w-full" style={{ fontFamily: "'DM Sans', sans-serif", backgroundColor: '#F7F5F0', color: '#1A1A1A' }}>

      {/* Background decorative gold flow lines */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden hidden md:block">
        <svg className="absolute top-0 w-[150vw] h-[150vh] left-[-25vw]" viewBox="0 0 1000 1000" fill="none" preserveAspectRatio="xMidYMid slice">
          <path id="bg-line-1" d="M -100 200 C 300 100, 600 500, 1100 300" stroke="#C98B32" strokeWidth="1.8" opacity="0.22" className="path-anim" />
          <path id="bg-line-2" d="M -100 600 C 400 800, 500 200, 1100 700" stroke="#C98B32" strokeWidth="1.2" opacity="0.18" className="path-anim" />
        </svg>
      </div>

      {/* gs-nav — the header inner div carries this class so GSAP can target it */}
      <Navbar />

      <main className="relative z-10">
        <Hero />

        {/* ── MARKET SNAPSHOT ─────────────────────────────── */}
        <section className="py-6 px-4 sm:px-6 md:px-12 max-w-[1400px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {[
              { key:'OMR',        label:'OMR IT Corridor',    price:'₹5,200 – ₹7,800 / sq.ft',     note:'High rental yields & tech proximity',  Icon: TrendingUp },
              { key:'ECR',        label:'ECR Coastal Belt',   price:'Luxury Villas & Retreats',      note:'Serene beachside gated living',         Icon: Waves      },
              { key:'Anna Nagar', label:'Anna Nagar & Central',price:'Heritage & Metro Connected',   note:'Prime residential appreciation',        Icon: Landmark   },
            ].map(item => (
              <a key={item.key} href="#projects"
                 className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center justify-between gap-4 cursor-pointer hover:border-amber-500 hover:shadow-md transition-all group active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-amber-500">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                    <item.Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-stone-400 uppercase tracking-wider">{item.label}</div>
                    <div className="text-sm font-bold text-stone-900 group-hover:text-amber-800 transition-colors">{item.price}</div>
                    <div className="text-xs text-emerald-700 font-medium">{item.note}</div>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-stone-100 group-hover:bg-amber-500 text-stone-400 group-hover:text-white flex items-center justify-center shrink-0 transition-colors shadow-sm">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* ── QUOTE SECTION ────────────────────────────────── */}
        <section className="py-20 px-6 md:px-12 max-w-[1400px] mx-auto relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-8 relative">
              <h2 className="text-3xl sm:text-4xl md:text-6xl font-normal tracking-tight leading-tight gs-reveal-text font-serif-display text-stone-900">
                {['Discover','Chennai','living','spaces—'].map(w => (
                  <div key={w} className="line-wrapper mr-2 mb-2 inline-block">
                    <div className="line-inner translate-y-[110%] opacity-0 rotate-2">{w}</div>
                  </div>
                ))}
              </h2>
              <div className="my-6 w-60 h-40 sm:w-72 sm:h-48 rounded-2xl overflow-hidden shadow-2xl relative inline-block gs-reveal-img ml-0 md:ml-20 border border-stone-200">
                <img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80"
                     alt="Modern Chennai real estate" className="w-full h-full object-cover" />
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-6xl font-normal tracking-tight leading-tight text-right gs-reveal-text font-serif-display text-stone-900">
                {['Where','comfort','meets','peace','of','mind.'].map(w => (
                  <div key={w} className="line-wrapper mr-2 mb-2 inline-block">
                    <div className="line-inner translate-y-[110%] opacity-0 rotate-2">{w}</div>
                  </div>
                ))}
              </h2>
            </div>
            <div className="lg:col-span-4 flex flex-col items-start lg:items-end text-left lg:text-right gs-reveal-up">
              <div className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-3 w-full border-t border-stone-300 pt-4">
                Straightforward Property Guidance
              </div>
              <p className="text-stone-600 text-sm leading-relaxed max-w-sm mb-4">
                Navigating Chennai's real estate landscape requires transparent advice, accurate pricing, and direct communication without unnecessary complexity.
              </p>
              <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
                Direct WhatsApp Inquiries Available
              </div>
            </div>
          </div>
        </section>

        {/* ── STATS BANNER ─────────────────────────────────── */}
        <section className="py-8 px-6 md:px-12 max-w-[1400px] mx-auto">
          <div className="w-full rounded-[2rem] overflow-hidden relative min-h-[340px] flex items-center justify-center py-12 gs-reveal-scale shadow-xl border border-stone-300">
            <div className="absolute inset-0 z-0">
              <img src="https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1920&q=80"
                   alt="Real estate" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-stone-950/75 backdrop-blur-[2px]"></div>
            </div>
            <div className="relative z-10 w-full grid grid-cols-2 lg:grid-cols-4 gap-8 px-6 md:px-12 text-white text-center">
              {[
                { val:'14', target:'14', suffix:'+', label:'Projects Delivered' },
                { val:'8',  target:'8',  suffix:'',  label:'Completed Projects' },
                { val:'ISO',target:null, suffix:'',  label:'9001:2015 Certified' },
                { val:'4.5★',target:null,suffix:'',  label:'Customer Rating' },
              ].map((s, i) => (
                <div key={s.label} className="gs-stat">
                  <div className="text-4xl md:text-6xl tracking-tight mb-2 font-serif-display font-normal text-amber-300">
                    {s.target
                      ? <><span className="counter" data-target={s.target}>{s.val}</span>{s.suffix}</>
                      : s.val
                    }
                  </div>
                  <div className="text-xs md:text-sm font-semibold tracking-wider uppercase opacity-90 text-stone-300">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── FEATURED CAROUSEL ────────────────────────────── */}
        <section id="portfolio-section" className="py-16 sm:py-24 relative bg-[#F2EFEB] w-full border-y border-stone-200 overflow-hidden">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12 mb-6 sm:mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
              <span className="text-xs uppercase font-bold tracking-widest text-amber-700 block mb-1.5">Curated Highlights</span>
              <h2 className="text-3xl sm:text-4xl md:text-6xl font-normal tracking-tight leading-tight gs-reveal-text font-serif-display text-stone-900">
                {['Featured','SVR','IREAL','CITY','Projects'].map(w => (
                  <div key={w} className="line-wrapper mr-2 mb-1 inline-block">
                    <div className="line-inner translate-y-[110%] opacity-0 rotate-2">{w}</div>
                  </div>
                ))}
              </h2>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto flex-wrap justify-between md:justify-end">
              <div id="portfolio-drag-hint" className="flex items-center gap-1.5 text-xs text-stone-500 font-medium md:hidden transition-opacity duration-500">
                <ArrowRight className="w-4 h-4 text-amber-600 rotate-90" /><span>Swipe to explore</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => window.portfolioScrollStep?.(-1)} aria-label="Previous"
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-stone-300 bg-white/80 hover:bg-stone-900 hover:text-white hover:border-stone-900 flex items-center justify-center transition-all shadow-sm group">
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 rotate-180 text-stone-700 group-hover:text-white transition-colors" />
                </button>
                <button onClick={() => window.portfolioScrollStep?.(1)} aria-label="Next"
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-stone-900 bg-stone-900 text-white hover:bg-amber-700 hover:border-amber-700 flex items-center justify-center transition-all shadow-sm">
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
              <a href="#projects" className="inline-flex items-center gap-2 border border-stone-400 rounded-full px-5 sm:px-6 py-2 sm:py-2.5 hover:bg-stone-900 hover:text-white transition-colors text-xs sm:text-sm font-medium">
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 rotate-45" />
              </a>
            </div>
          </div>

          {/* Mobile dots */}
          <div id="portfolio-dots" className="flex justify-center gap-2 mb-4 md:hidden" aria-label="Carousel navigation">
            {FEATURED.map((_, i) => (
              <button key={i} type="button" onClick={() => window.scrollPortfolioTo?.(i)}
                      aria-label={`Card ${i+1}`}
                      className={`portfolio-dot h-2 rounded-full transition-all duration-300 ${i === 0 ? 'bg-stone-900' : 'bg-stone-300'}`}
                      style={{ width: i === 0 ? '1.5rem' : '0.5rem' }} />
            ))}
          </div>

          {/* Carousel container */}
          <div id="portfolio-container-el"
               className="w-full overflow-x-auto md:overflow-visible no-scrollbar scroll-smooth snap-x snap-mandatory md:snap-none py-2 relative"
               style={{ WebkitOverflowScrolling: 'touch' }}>
            <svg className="hidden md:block absolute inset-0 w-[200%] h-full -z-10 pointer-events-none" viewBox="0 0 2000 500" fill="none">
              <path d="M -100 250 Q 500 0, 1000 250 T 2100 250" stroke="#C98B32" strokeWidth="2.5" opacity="0.3" className="path-anim" />
            </svg>
            <div className="cards-track flex gap-4 md:gap-8 px-4 sm:px-6 md:px-12 w-max min-h-[440px] h-[min(480px,calc(100svh-11rem))] md:h-[540px] items-stretch md:items-center">
              {FEATURED.filter(Boolean).map((p, i) => {
                const isComp = p.projectStatus === 'completed';
                return (
                  <div key={p.id}
                       className="portfolio-card snap-start shrink-0 relative w-[calc(100vw-2.5rem)] max-w-[350px] sm:w-[min(80vw,380px)] md:w-[440px] min-h-[440px] h-full rounded-3xl sm:rounded-[2rem] overflow-hidden group shadow-xl cursor-pointer border border-stone-200/90 bg-stone-900"
                       onClick={() => setSelectedProject(p)}>
                    <img src={p.image} alt={p.title}
                         className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/40 to-transparent"></div>
                    <div className="portfolio-card-badges absolute top-4 left-4 sm:top-5 sm:left-5 flex gap-2 z-10">
                      {isComp
                        ? <span className="bg-emerald-600 text-white rounded-full px-3.5 py-1 text-xs font-bold shadow">✓ Completed</span>
                        : <span className="bg-blue-600 text-white rounded-full px-3.5 py-1 text-xs font-bold shadow">⏳ Ongoing</span>
                      }
                      <span className="bg-white/95 backdrop-blur-md rounded-full px-3.5 py-1 text-xs font-semibold text-stone-900 shadow">{p.typeName}</span>
                    </div>
                    <div className="absolute bottom-0 left-0 w-full p-5 sm:p-7 text-white">
                      <div className="flex justify-between items-center mb-2.5">
                        <div className={`${isComp ? 'bg-amber-500 text-stone-950' : 'bg-blue-500 text-white'} rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold shadow-md shrink-0`}>
                          Contact for Pricing
                        </div>
                        <button type="button" onClick={e => { e.stopPropagation(); setSelectedProject(p); }}
                                className="portfolio-card-save w-10 h-10 sm:w-11 sm:h-11 bg-white text-stone-900 rounded-full flex items-center justify-center hover:bg-amber-500 hover:text-white transition-colors shadow shrink-0">
                          <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 -rotate-45" />
                        </button>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-serif-display font-normal text-white mb-1 leading-snug line-clamp-1">{p.title}</h3>
                      <p className="text-xs sm:text-sm text-stone-200 font-sans mb-2.5">DTCP Approved · {p.typeName}</p>
                      <div className="flex flex-wrap gap-2 text-[11px] sm:text-xs font-semibold text-amber-200">
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {p.location}</span>
                        <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> {p.approval}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── PROJECTS GRID ────────────────────────────────── */}
        <Projects onModalOpen={setSelectedProject} />

        {/* ── SERVICES ─────────────────────────────────────── */}
        <section id="services" className="py-16 sm:py-20 px-4 sm:px-6 md:px-12 max-w-[1400px] mx-auto scroll-mt-24">
          <div className="max-w-2xl mb-10">
            <span className="text-xs uppercase font-bold tracking-widest text-amber-700 block mb-2">What We Offer</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif-display font-normal text-stone-900 mb-4">Our Services</h2>
            <p className="text-stone-600 text-base">Complete real estate services from plot discovery to documentation support across Chennai.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {SERVICES.map(s => (
              <div key={s.title} className="content-reveal-item bg-white rounded-2xl p-8 border border-stone-200 shadow-sm hover:shadow-md transition-shadow group">
                <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-6 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                  <s.Icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-serif-display text-stone-900 mb-3">{s.title}</h3>
                <p className="text-stone-600 text-sm leading-relaxed mb-5">{s.desc}</p>
                <a href={getWhatsAppUrl(s.msg)} target="_blank" rel="noopener noreferrer"
                   className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-stone-900 transition-colors">
                  <span>Inquire on WhatsApp</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* ── HOW IT WORKS (Journey) ────────────────────────── */}
        <section id="process" ref={journeyRef} className="py-16 sm:py-20 px-4 sm:px-6 md:px-12 max-w-[1400px] mx-auto scroll-mt-24">
          <div className="space-y-10">
            <div className="journey-heading max-w-3xl">
              <span className="text-xs uppercase font-bold tracking-widest text-amber-700 block mb-3">Customer Journey</span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif-display font-normal text-stone-900 tracking-tight leading-tight mb-5">
                Navigating your real estate journey in Chennai.
              </h2>
              <p className="text-stone-600 text-base md:text-lg mb-8 leading-relaxed">
                Finding the right property does not have to be stressful. Follow a transparent, four-step approach designed to keep you in full control.
              </p>
              <a href="#contact" className="inline-flex items-center gap-2 bg-stone-900 text-white rounded-full px-6 py-3 hover:bg-amber-700 transition-colors text-sm font-medium">
                <span>Start Your Inquiry</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <div className="journey-card-grid relative grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 items-stretch">
              {/* SVG connector (desktop only) */}
              <svg aria-hidden="true" className="absolute hidden xl:block inset-x-0 top-5 w-full h-10 z-0 pointer-events-none" viewBox="0 0 1200 40" preserveAspectRatio="none">
                <path className="journey-line" d="M 285 30 Q 300 8 315 30 M 585 30 Q 600 8 615 30 M 885 30 Q 900 8 915 30"
                      pathLength="1" fill="none" stroke="#C98B32" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
                <circle className="journey-node" cx="300" cy="20" r="3.5" fill="#C98B32" />
                <circle className="journey-node" cx="600" cy="20" r="3.5" fill="#C98B32" />
                <circle className="journey-node" cx="900" cy="20" r="3.5" fill="#C98B32" />
              </svg>

              {STEPS.map(step => (
                <div key={step.num} className="journey-card relative z-10 bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-stone-200 w-full h-full flex flex-col hover:border-amber-400/80 transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-amber-600 font-serif-display text-2xl">{step.num}</div>
                    <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${step.isLast ? 'text-emerald-800 bg-emerald-50' : 'text-amber-700 bg-amber-50'}`}>{step.phase}</span>
                  </div>
                  <div className="journey-image w-full h-40 sm:h-44 rounded-2xl overflow-hidden mb-4">
                    <img src={step.img} alt={step.title} loading="lazy" className="w-full h-full object-cover" />
                  </div>
                  <h3 className="text-xl font-serif-display text-stone-900 mb-2">{step.title}</h3>
                  <p className="text-stone-600 text-sm leading-relaxed mb-4 grow">{step.desc}</p>
                  <div className="pt-3 border-t border-stone-100 flex flex-col items-start gap-3 mt-auto">
                    <span className="text-xs text-stone-500 font-medium">{step.note}</span>
                    <a href={getWhatsAppUrl(`Hi ${OWNER_NAME}, I'd like to ${step.title.toLowerCase()}.`)}
                       target="_blank" rel="noopener noreferrer"
                       className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-white text-xs font-semibold shadow-sm transition-colors ${step.isLast ? 'bg-[#25D366] hover:bg-emerald-600' : 'bg-stone-900 hover:bg-amber-700'}`}>
                      {step.isLast
                        ? <><WhatsAppIcon className="w-3.5 h-3.5" /><span>Consult on WhatsApp</span></>
                        : <><span>Get Started</span><ArrowRight className="w-3.5 h-3.5" /></>
                      }
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── REVIEWS ──────────────────────────────────────── */}
        <Reviews />

        {/* ── 15 YEARS MILESTONES ──────────────────────────── */}
        <Milestones />

        {/* ── ABOUT ────────────────────────────────────────── */}
        <About />

        {/* ── OUR SITES ────────────────────────────────────── */}
        <section id="sites" className="py-16 sm:py-20 px-4 sm:px-6 md:px-12 max-w-[1400px] mx-auto bg-stone-900 rounded-[2rem] my-8 scroll-mt-24">
          <div className="mb-10">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <span className="text-xs uppercase font-bold tracking-widest text-amber-400">Our Sites</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-300 bg-stone-800 px-2.5 py-1 rounded-full border border-stone-700">12 Locations</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif-display font-normal text-white mb-4">Our Locations</h2>
            <p className="text-stone-400 text-sm max-w-2xl">SVR IREAL CITY developments across Chennai&apos;s key growth corridors and surrounding towns. Explore what each location is best suited for.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SITES.map(loc => (
              <div key={loc.name} className="content-reveal-item bg-stone-800/80 rounded-2xl p-6 border border-stone-700/80 hover:border-amber-500/60 transition-all flex flex-col justify-between group">
                <div>
                  <div className="flex justify-between items-start gap-2 mb-3">
                    <h3 className="text-xl sm:text-2xl font-serif-display text-white leading-tight">{loc.name}</h3>
                    <span className="text-[10px] sm:text-xs font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full shrink-0">{loc.tag}</span>
                  </div>
                  <p className="text-stone-300 text-xs leading-relaxed mb-4">{loc.description}</p>
                  <div className="text-xs text-stone-400 mb-5">
                    <span className="text-amber-400 font-semibold">Ideal for:</span>{' '}
                    <span className="text-stone-200 font-medium">{loc.idealFor}</span>
                  </div>
                </div>
                <a href="#projects" className="w-full py-2.5 rounded-xl bg-stone-700 hover:bg-amber-600 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5">
                  <span>Explore Projects</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* ── EMI CALCULATOR ───────────────────────────────── */}
        <EMICalculator />

        {/* ── FAQ ──────────────────────────────────────────── */}
        <section id="faq" className="py-20 px-6 md:px-12 max-w-[1400px] mx-auto scroll-mt-24">
          {/* Decorative arc */}
          <svg className="absolute left-1/2 -translate-x-1/2 w-full h-[250px] -z-10 pointer-events-none" viewBox="0 0 1000 300" fill="none">
            <path d="M 0 300 Q 500 -100, 1000 300" stroke="#C98B32" strokeWidth="2" opacity="0.3" className="path-anim" />
          </svg>
          <div className="max-w-3xl mx-auto text-center mb-12">
            <span className="text-xs uppercase font-bold tracking-widest text-amber-700 block mb-2">Help & Answers</span>
            <h2 className="text-3xl md:text-5xl font-serif-display text-stone-900 mb-4">Frequently Asked Questions</h2>
            <p className="text-stone-600 text-sm md:text-base">Got questions about SVR IREAL CITY projects, documentation, or site visits? Find answers below.</p>
          </div>
          <div className="max-w-3xl mx-auto space-y-4">
            {FAQS.map((faq, i) => (
              <div key={i} className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
                <button onClick={() => toggleFaq(i)} aria-expanded={openFaq === i}
                        className="w-full px-6 py-5 text-left flex justify-between items-center focus:outline-none">
                  <span className="text-sm md:text-base font-bold text-stone-900">{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-amber-700 transition-transform duration-300 shrink-0 ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-5 text-xs md:text-sm text-stone-600 leading-relaxed border-t border-stone-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ── CONTACT ──────────────────────────────────────── */}
        <Contact />
      </main>

      <Footer />
      <WhatsAppFloat />

      {/* Project detail modal */}
      {selectedProject && (
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      )}
    </div>
  );
}
