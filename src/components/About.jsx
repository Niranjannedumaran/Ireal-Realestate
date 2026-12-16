import { ArrowRight, Award, MessageCircle, FileCheck } from 'lucide-react';
import { OWNER_NAME, CONFIG } from '../data/config';
import WhatsAppIcon from './WhatsAppIcon';

export default function About() {
  const waUrl = `https://wa.me/${CONFIG.whatsappNumber}`;

  return (
    <section id="about" className="py-16 sm:py-24 px-4 sm:px-6 md:px-12 max-w-[1400px] mx-auto scroll-mt-24">
      <div className="bg-stone-900 text-white rounded-2xl sm:rounded-[3rem] p-6 sm:p-12 md:p-16 relative overflow-hidden border border-stone-800 shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">

          {/* ── Text ── */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold tracking-wider uppercase">
              About SVR IREAL CITY
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif-display font-normal text-white tracking-tight leading-tight">
              Your property journey starts with the right guidance.
            </h2>

            <p className="text-stone-300 text-base md:text-lg leading-relaxed font-light">
              SVR IREAL CITY is an ISO 9001:2015 certified real estate developer based in Chennai, Tamil Nadu — trusted for over <strong className="text-white">15 years</strong> of transparent, quality-driven residential development.
            </p>

            <p className="text-stone-400 text-sm leading-relaxed">
              Founded by <strong className="text-amber-300">Chairman Dr. K. Ramkumar</strong>, SVR IREAL CITY specialises in DTCP approved residential plots, completed layouts, and new developments across Chennai. With a proven track record of 14 projects and ISO-certified processes, we ensure every buyer receives clear documentation, honest pricing, and accompanied site visits.
            </p>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4 py-4 border-y border-stone-800">
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-serif-display font-normal text-amber-300">15+</div>
                <div className="text-xs text-stone-400 mt-0.5 uppercase tracking-wider font-semibold">Years Experience</div>
              </div>
              <div className="text-center border-x border-stone-800">
                <div className="text-2xl sm:text-3xl font-serif-display font-normal text-amber-300">14</div>
                <div className="text-xs text-stone-400 mt-0.5 uppercase tracking-wider font-semibold">Projects</div>
              </div>
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-serif-display font-normal text-amber-300">ISO</div>
                <div className="text-xs text-stone-400 mt-0.5 uppercase tracking-wider font-semibold">9001:2015</div>
              </div>
            </div>

            {/* Features grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {[
                { Icon: Award,       title: 'ISO Certified',      desc: 'ISO 9001:2015 quality standards in every project delivery.' },
                { Icon: WhatsAppIcon,title: 'Direct Contact',     desc: 'One-on-one via WhatsApp — zero middlemen, full transparency.' },
                { Icon: FileCheck,   title: 'Clear Documentation',desc: 'DTCP approvals, title deeds, and EC for all completed projects.' },
              ].map(item => (
                <div key={item.title}>
                  <div className="flex items-center gap-2 text-amber-400 font-bold text-sm mb-1">
                    <item.Icon className="w-4 h-4" />
                    {item.title}
                  </div>
                  <div className="text-xs text-stone-400 leading-relaxed">{item.desc}</div>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <a href="#contact"
                 className="inline-flex items-center gap-2 bg-amber-600 text-white px-6 py-3 rounded-full hover:bg-amber-500 transition-colors text-sm font-semibold shadow">
                <span>Discuss Your Requirements</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a href={waUrl} target="_blank" rel="noopener noreferrer"
                 className="inline-flex items-center gap-2 bg-[#25D366] text-white px-6 py-3 rounded-full hover:bg-emerald-600 transition-colors text-sm font-semibold shadow">
                <WhatsAppIcon className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* ── Photo + Card ── */}
          <div className="lg:col-span-5 relative">
            <div className="rounded-3xl overflow-hidden shadow-2xl border border-stone-700/80 aspect-[4/5] relative">
              <img src="/assets/owner.jpg"
                   alt={`${OWNER_NAME} - ${CONFIG.ownerTitle}`}
                   className="w-full h-full object-cover object-center" />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-transparent to-transparent"></div>
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-stone-900/90 backdrop-blur-md border border-stone-700">
                <div className="text-xs uppercase tracking-wider text-amber-400 font-bold mb-0.5">{CONFIG.chairmanName}</div>
                <div className="text-sm font-medium text-white">{CONFIG.ownerTitle}</div>
                <div className="text-xs text-stone-400 mt-0.5">SVR IREAL CITY</div>
                <div className="text-xs text-stone-400 mt-1">ISO 9001:2015 · {CONFIG.experience} Experience</div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
