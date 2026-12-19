import { SITES } from '../data/sites';
import LocationCard from './LocationCard';

export default function LocationsSection() {
  return (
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
        {SITES.map(site => (
          <LocationCard key={site.name} site={site} />
        ))}
      </div>
    </section>
  );
}
