import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { slugify } from '../utils/slug';

export default function LocationCard({ site, compact = false }) {
  return (
    <Link
      to={`/locations/${slugify(site.name)}`}
      className={`content-reveal-item bg-stone-800/80 rounded-2xl border border-stone-700/80 hover:border-amber-500/60 transition-all flex flex-col justify-between group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
        compact ? 'p-5' : 'p-6'
      }`}
    >
      <div>
        <div className="flex justify-between items-start gap-2 mb-3">
          <h3 className={`${compact ? 'text-lg' : 'text-xl sm:text-2xl'} font-serif-display text-white leading-tight group-hover:text-amber-300 transition-colors`}>
            {site.name}
          </h3>
          <span className="text-[10px] sm:text-xs font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full shrink-0">
            {site.tag}
          </span>
        </div>
        <p className="text-stone-300 text-xs leading-relaxed mb-4">{site.description}</p>
        <div className="text-xs text-stone-400 mb-5">
          <span className="text-amber-400 font-semibold">Ideal for:</span>{' '}
          <span className="text-stone-200 font-medium">{site.idealFor}</span>
          {site.projectIds?.length > 0 && (
            <div className="mt-1.5 text-[11px] text-emerald-300 font-semibold">
              {site.projectIds.length} SVR Project{site.projectIds.length !== 1 ? 's' : ''} in this belt
            </div>
          )}
        </div>
      </div>
      <span className="w-full py-2.5 rounded-xl bg-stone-700 group-hover:bg-amber-600 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5">
        <span>View Location</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </span>
    </Link>
  );
}
