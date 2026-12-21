import { Award, Users, Star, Trophy } from 'lucide-react';
import { CONFIG } from '../data/config';

/**
 * Milestones / "15 Years of Excellence" section
 * Images: /assets/milestone-1.jpg, milestone-2.jpg, milestone-3.jpg
 * (Save the three collage images from chat into public/assets/ with these names)
 */

const ACHIEVEMENTS = [
  { Icon: Trophy,  value: '15+',  label: 'Years of Excellence' },
  { Icon: Star,    value: '14',   label: 'Projects Delivered' },
  { Icon: Users,   value: '1000+', label: 'Happy Customers' },
  { Icon: Award,   value: 'ISO',  label: '9001:2015 Certified' },
];

const COLLAGES = [
  {
    src: '/assets/milestone-1.jpg',
    alt: 'SVR IREAL CITY – Branch inauguration, happy customers, team events and community milestones',
    caption: 'Branch Inaugurations & Customer Milestones',
  },
  {
    src: '/assets/milestone-2.jpg',
    alt: 'SVR IREAL CITY – Dignitaries, awards, and industry recognition',
    caption: 'Industry Recognition & Distinguished Guests',
  },
  {
    src: '/assets/milestone-3.jpg',
    alt: 'SVR IREAL CITY – International recognition, CSR activities, community support',
    caption: 'International Honours & CSR Activities',
  },
];

export default function Milestones() {
  return (
    <section id="milestones" className="py-16 sm:py-24 px-4 sm:px-6 md:px-12 max-w-[1400px] mx-auto scroll-mt-24">

      {/* ── Header ── */}
      <div className="text-center mb-12 sm:mb-16">
        <span className="text-xs uppercase font-bold tracking-widest text-amber-700 block mb-2">
          Since 2010
        </span>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif-display font-normal text-stone-900 mb-4">
          15 Years of Excellence
        </h2>
        <p className="text-stone-600 text-base max-w-2xl mx-auto leading-relaxed">
          Under the leadership of <strong>Chairman {CONFIG.chairmanName}</strong>, SVR IREAL CITY has
          built a legacy of trust, transparency, and quality real estate development across Chennai — earning
          recognition from dignitaries, industry leaders, and thousands of satisfied buyers.
        </p>
      </div>

      {/* ── Achievement stats row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-14">
        {ACHIEVEMENTS.map(({ Icon, value, label }) => (
          <div key={label}
               className="content-reveal-item bg-white rounded-2xl p-6 sm:p-8 border border-stone-200 shadow-sm text-center hover:shadow-md hover:border-amber-300 transition-all">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto mb-4">
              <Icon className="w-6 h-6" />
            </div>
            <div className="text-3xl sm:text-4xl font-serif-display font-normal text-stone-900 mb-1">{value}</div>
            <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">{label}</div>
          </div>
        ))}
      </div>

      {/* ── Collage images grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        {COLLAGES.map((item, i) => (
          <div key={i}
               className="content-reveal-item group rounded-2xl overflow-hidden border border-stone-200 shadow-sm hover:shadow-xl transition-all duration-300 bg-white flex flex-col">
            {/* Image */}
            <div className="relative overflow-hidden bg-stone-100">
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                style={{ aspectRatio: '3/4' }}
                onError={e => {
                  // Show a placeholder until file is saved
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
              {/* Placeholder (shown until image file is saved) */}
              <div className="absolute inset-0 bg-amber-50 border-2 border-dashed border-amber-200 items-center justify-center text-center p-6"
                   style={{ display: 'none' }}>
                <div>
                  <Trophy className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                  <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1">
                    Milestone {i + 1}
                  </p>
                  <p className="text-xs text-stone-400">{item.caption}</p>
                  <p className="text-[10px] text-amber-600 mt-3 font-medium">
                    Save milestone-{i + 1}.jpg to public/assets/
                  </p>
                </div>
              </div>
            </div>

            {/* Caption */}
            <div className="p-4 border-t border-stone-100">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
                <span className="text-xs font-semibold text-stone-700">{item.caption}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Tagline banner ── */}
      <div className="mt-12 bg-stone-900 rounded-2xl sm:rounded-3xl px-8 py-10 text-center relative overflow-hidden">
        {/* Gold decorative line */}
        <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-amber-500/60 to-transparent"></div>
        <div className="relative z-10">
          <div className="text-amber-400 font-serif-display text-xl sm:text-2xl mb-2 font-normal italic">
            உச்சம் தொடுவோம்
          </div>
          <p className="text-stone-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            "Let us reach the peak" — SVR IREAL CITY's promise to every buyer for 15 years and counting.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-stone-500">
            <span className="inline-block w-2 h-2 rounded-full bg-amber-500"></span>
            <span>{CONFIG.chairmanName} · Chairman, SVR IREAL CITY · ISO 9001:2015</span>
          </div>
        </div>
      </div>

    </section>
  );
}
