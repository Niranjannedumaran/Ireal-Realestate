import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight, CheckCircle, ChevronRight, Home, MapPin, ShieldCheck, Users,
} from 'lucide-react';
import Seo, { SITE_URL } from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import ProjectCard from '../components/ProjectCard';
import WhatsAppIcon from '../components/WhatsAppIcon';
import NotFoundPage from './NotFoundPage';
import { SITES } from '../data/sites';
import { PROJECTS } from '../data/projects';
import { getWhatsAppUrl, OWNER_NAME } from '../data/config';
import { slugify } from '../utils/slug';
import { observeRevealItems } from '../hooks/useAnimations';

export default function LocationPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const site = SITES.find(s => slugify(s.name) === slug);

  useEffect(() => {
    const id = requestAnimationFrame(() => observeRevealItems());
    return () => cancelAnimationFrame(id);
  }, [slug]);

  if (!site) {
    return (
      <NotFoundPage
        title="Location not found"
        message="We couldn't find that location. Explore all SVR IREAL CITY locations or return to the homepage."
      />
    );
  }

  const path = `/locations/${slugify(site.name)}`;
  const needle = site.name.toLowerCase();
  const matchingProjects = site.projectIds?.length
    ? site.projectIds.map(id => PROJECTS.find(p => p.id === id)).filter(Boolean)
    : PROJECTS.filter(p => `${p.title} ${p.location} ${p.description}`.toLowerCase().includes(needle));
  const hasMatches = matchingProjects.length > 0;
  const relatedProjects = hasMatches ? matchingProjects : PROJECTS.filter(p => p.projectStatus === 'completed').slice(0, 3);
  const otherLocations = SITES.filter(s => s.name !== site.name);
  const metaDescription = `${site.name} (${site.tag}): ${site.description} Ideal for ${site.idealFor}.`;
  const waQuery = `Hi ${OWNER_NAME}, I'd like to know more about plots and projects in ${site.name}.`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Place',
        name: site.name,
        description: site.description,
        url: `${SITE_URL}${path}`,
        address: {
          '@type': 'PostalAddress',
          addressLocality: site.name,
          addressRegion: 'Tamil Nadu',
          addressCountry: 'IN',
        },
        containedInPlace: {
          '@type': 'State',
          name: 'Tamil Nadu',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Locations', item: `${SITE_URL}/locations` },
          { '@type': 'ListItem', position: 3, name: site.name, item: `${SITE_URL}${path}` },
        ],
      },
    ],
  };

  return (
    <article className="pt-28 sm:pt-36 pb-16 px-4 sm:px-6 md:px-12 max-w-[1200px] mx-auto">
      <Seo
        title={`${site.name} – ${site.tag} Plots & Investment Guide`}
        description={metaDescription}
        path={path}
        type="article"
        jsonLd={jsonLd}
      />

      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Locations', to: '/locations' },
          { label: site.name },
        ]}
      />

      {/* Hero */}
      <section className="bg-stone-900 rounded-[2rem] p-6 sm:p-10 md:p-14 text-white relative overflow-hidden mb-12">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-amber-500/10 blur-2xl" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5 mb-5">
            <span className="text-xs font-bold text-amber-300 bg-amber-500/15 border border-amber-500/30 px-3 py-1.5 rounded-full">
              {site.tag}
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-300 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
              Location Guide
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif-display font-normal leading-tight mb-4">
            {site.name}
          </h1>
          <p className="text-stone-300 text-base sm:text-lg leading-relaxed mb-6">
            {site.description}
          </p>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5 mb-8">
            <div className="text-xs uppercase tracking-widest font-bold text-amber-400 mb-1">Ideal for</div>
            <div className="text-white font-medium text-sm sm:text-base">{site.idealFor}</div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={getWhatsAppUrl(waQuery)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-emerald-600 text-white rounded-full px-6 py-3.5 text-sm font-bold transition-colors"
            >
              <WhatsAppIcon className="w-5 h-5" aria-hidden="true" />
              Enquire about {site.name}
            </a>
            <Link
              to="/projects"
              className="inline-flex items-center justify-center gap-2 border border-white/25 hover:border-white/60 hover:bg-white/5 text-white rounded-full px-6 py-3.5 text-sm font-semibold transition-colors"
            >
              Explore Projects
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main content */}
        <div className="lg:col-span-7">
          <h2 className="text-2xl sm:text-3xl font-serif-display text-stone-900 mb-3">
            Why consider {site.name}?
          </h2>
          <p className="text-stone-600 text-sm sm:text-base leading-relaxed mb-6">
            SVR IREAL CITY helps buyers evaluate each corridor on connectivity, approvals, and end-use suitability before shortlisting a plot.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
                <MapPin className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-serif-display text-stone-900 mb-1.5">Location Profile</h3>
              <p className="text-sm text-stone-600 leading-relaxed">{site.tag} · {site.description}</p>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
                <Users className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-serif-display text-stone-900 mb-1.5">Best Suited For</h3>
              <p className="text-sm text-stone-600 leading-relaxed">{site.idealFor}</p>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-serif-display text-stone-900 mb-1.5">Documentation Checklist</h3>
              <ul className="text-sm text-stone-600 space-y-1.5">
                {['DTCP approval / layout sanction', 'Parent title deed & EC', 'Patta / Chitta records', 'Road access & plot measurements'].map(item => (
                  <li key={item} className="flex items-start gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-stone-900 text-white rounded-2xl p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-300 flex items-center justify-center mb-4">
                  <Home className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-serif-display mb-1.5">Next Step</h3>
                <p className="text-sm text-stone-300 leading-relaxed mb-4">
                  Share your budget and preferred plot size. Our team will suggest suitable projects and arrange an accompanied site visit.
                </p>
              </div>
              <Link
                to="/#contact"
                className="inline-flex items-center justify-between gap-2 bg-amber-600 hover:bg-amber-500 text-white rounded-full px-4 py-2.5 text-xs font-bold transition-colors"
              >
                <span>Request a Callback</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* Other locations */}
        <aside className="lg:col-span-5 bg-white rounded-3xl border border-stone-200 shadow-sm p-6" aria-labelledby="other-locations-heading">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 id="other-locations-heading" className="text-xl font-serif-display text-stone-900">Other Locations</h2>
            <Link to="/locations" className="text-xs font-bold text-amber-800 hover:text-stone-900 transition-colors">
              View all
            </Link>
          </div>
          <ul className="divide-y divide-stone-100">
            {otherLocations.map(other => (
              <li key={other.name}>
                <Link
                  to={`/locations/${slugify(other.name)}`}
                  className="flex items-center justify-between gap-3 py-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-stone-800 group-hover:text-amber-800 transition-colors">{other.name}</span>
                    <span className="block text-[11px] text-stone-500">{other.tag}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-stone-400 group-hover:text-amber-700 shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {/* Projects */}
      <section className="mt-16" aria-labelledby="location-projects-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs uppercase font-bold tracking-widest text-amber-700 block mb-1.5">
              {hasMatches ? 'Related Projects' : 'Featured Projects'}
            </span>
            <h2 id="location-projects-heading" className="text-2xl sm:text-3xl font-serif-display text-stone-900">
              {hasMatches ? `Projects in or near ${site.name}` : 'Explore SVR IREAL CITY Projects'}
            </h2>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:text-stone-900 transition-colors"
          >
            View all projects <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {relatedProjects.map(project => (
            <ProjectCard
              key={project.id}
              project={project}
              onDetails={item => navigate(`/projects/${slugify(item.title)}`)}
            />
          ))}
        </div>
      </section>

      <div className="mt-10">
        <Link
          to="/locations"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-700 hover:text-amber-700 transition-colors"
        >
          <ArrowRight className="w-4 h-4 rotate-180" aria-hidden="true" />
          Back to all locations
        </Link>
      </div>
    </article>
  );
}
