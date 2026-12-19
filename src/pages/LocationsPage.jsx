import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Seo, { SITE_URL } from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import LocationCard from '../components/LocationCard';
import { SITES } from '../data/sites';
import { observeRevealItems } from '../hooks/useAnimations';
import { slugify } from '../utils/slug';

const description =
  'Explore the 12 locations SVR IREAL CITY serves across Chennai and Tamil Nadu — GST Road, OMR, ECR, Mahabalipuram, Chengalpattu, Maduranthakam, Global City and more.';

export default function LocationsPage() {
  useEffect(() => {
    const id = requestAnimationFrame(() => observeRevealItems());
    return () => cancelAnimationFrame(id);
  }, []);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'SVR IREAL CITY Locations',
    description,
    url: `${SITE_URL}/locations`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: SITES.map((site, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: site.name,
        url: `${SITE_URL}/locations/${slugify(site.name)}`,
      })),
    },
  };

  return (
    <div className="pt-28 sm:pt-36 pb-16 px-4 sm:px-6 md:px-12 max-w-[1400px] mx-auto">
      <Seo title="Our Locations in Chennai & Tamil Nadu" description={description} path="/locations" jsonLd={jsonLd} />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Locations' }]} />

      <div className="max-w-3xl mb-8">
        <span className="text-xs uppercase font-bold tracking-widest text-amber-700 block mb-2">Our Sites</span>
        <h1 className="text-4xl md:text-5xl font-serif-display font-normal text-stone-900 mb-4">
          Our Locations
        </h1>
        <p className="text-stone-600 text-base md:text-lg leading-relaxed">
          SVR IREAL CITY developments across Chennai&apos;s key growth corridors and surrounding towns. Open any location to see what it is best suited for.
        </p>
      </div>

      <section aria-label="SVR IREAL CITY locations" className="bg-stone-900 rounded-[2rem] p-5 sm:p-8 md:p-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SITES.map(site => (
            <LocationCard key={site.name} site={site} />
          ))}
        </div>
      </section>

      <div className="mt-10 text-center">
        <p className="text-sm text-stone-600 mb-4">Not sure which corridor fits your budget or goals?</p>
        <Link
          to="/#contact"
          className="inline-flex items-center gap-2 bg-stone-900 hover:bg-amber-700 text-white rounded-full px-6 py-3 text-sm font-semibold transition-colors"
        >
          Talk to our team
        </Link>
      </div>
    </div>
  );
}
