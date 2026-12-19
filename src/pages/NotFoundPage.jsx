import { Link, useLocation } from 'react-router-dom';
import { Home, MapPin, SearchX } from 'lucide-react';
import Seo from '../components/Seo';

export default function NotFoundPage({ title = 'Page not found', message }) {
  const location = useLocation();
  const description =
    message || 'The page you are looking for does not exist or may have moved. Explore SVR IREAL CITY projects and locations instead.';

  return (
    <section className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 md:px-12 max-w-2xl mx-auto text-center">
      <Seo title={title} description={description} path={location.pathname} noindex />
      <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-8 sm:p-12">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto mb-6">
          <SearchX className="w-8 h-8" aria-hidden="true" />
        </div>
        <p className="text-xs uppercase font-bold tracking-widest text-amber-700 mb-2">404</p>
        <h1 className="text-3xl sm:text-4xl font-serif-display text-stone-900 mb-4">{title}</h1>
        <p className="text-stone-600 text-sm sm:text-base leading-relaxed mb-8">{description}</p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 bg-stone-900 hover:bg-amber-700 text-white rounded-full px-6 py-3 text-sm font-semibold transition-colors"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            to="/projects"
            className="inline-flex items-center justify-center gap-2 border border-stone-300 hover:border-stone-900 text-stone-800 rounded-full px-6 py-3 text-sm font-semibold transition-colors"
          >
            View Projects
          </Link>
          <Link
            to="/locations"
            className="inline-flex items-center justify-center gap-2 border border-stone-300 hover:border-stone-900 text-stone-800 rounded-full px-6 py-3 text-sm font-semibold transition-colors"
          >
            <MapPin className="w-4 h-4" aria-hidden="true" />
            Locations
          </Link>
        </div>
      </div>
    </section>
  );
}
