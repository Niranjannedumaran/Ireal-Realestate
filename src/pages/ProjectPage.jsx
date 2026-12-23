import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Calendar, CheckCircle, Clock, ExternalLink,
  FileText, MapPin, MessageCircle, ShieldCheck,
} from 'lucide-react';
import Seo, { SITE_URL } from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import ProjectVideo from '../components/ProjectVideo';
import ProjectCard from '../components/ProjectCard';
import WhatsAppIcon from '../components/WhatsAppIcon';
import PdfViewer from '../components/PdfViewer';
import NotFoundPage from './NotFoundPage';
import { PROJECTS } from '../data/projects';
import { getWhatsAppUrl, OWNER_NAME } from '../data/config';
import { slugify } from '../utils/slug';
import { observeRevealItems } from '../hooks/useAnimations';

export default function ProjectPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const project = PROJECTS.find(p => slugify(p.title) === slug);
  const [activeImg, setActiveImg] = useState(project?.image || '');
  const [pdfFile, setPdfFile] = useState(null);

  useEffect(() => {
    setActiveImg(project?.image || '');
    setPdfFile(null);
  }, [project?.image]);

  useEffect(() => {
    const id = requestAnimationFrame(() => observeRevealItems());
    return () => cancelAnimationFrame(id);
  }, [slug]);

  if (!project) {
    return (
      <NotFoundPage
        title="Project not found"
        message="We couldn't find that project. Browse all SVR IREAL CITY projects or return to the homepage."
      />
    );
  }

  const {
    title, location, typeName, approval, projectStatus,
    description, features, documentation, gallery, image, video,
  } = project;
  const isCompleted = projectStatus === 'completed';
  const path = `/projects/${slugify(title)}`;
  const galleryImages = gallery && gallery.length > 0 ? gallery : [image];
  const imageUrl = image.startsWith('http') ? image : `${SITE_URL}${image}`;
  const waQuery = `Hi ${OWNER_NAME}, I'm interested in ${title} in ${location}. Please share more details and arrange a site visit.`;

  const related = [
    ...PROJECTS.filter(p => p.id !== project.id && p.projectStatus === project.projectStatus),
    ...PROJECTS.filter(p => p.id !== project.id && p.projectStatus !== project.projectStatus),
  ].slice(0, 3);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'RealEstateListing',
        name: title,
        description,
        url: `${SITE_URL}${path}`,
        image: imageUrl,
        address: {
          '@type': 'PostalAddress',
          addressLocality: location,
          addressRegion: 'Tamil Nadu',
          addressCountry: 'IN',
        },
        provider: {
          '@type': 'RealEstateAgent',
          name: 'SVR IREAL CITY',
          url: SITE_URL,
          telephone: '+919940169572',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Projects', item: `${SITE_URL}/projects` },
          { '@type': 'ListItem', position: 3, name: title, item: `${SITE_URL}${path}` },
        ],
      },
    ],
  };

  return (
    <article className="pt-28 sm:pt-36 pb-16 px-4 sm:px-6 md:px-12 max-w-[1200px] mx-auto">
      <Seo
        title={`${title} – ${typeName} in ${location}`}
        description={description}
        path={path}
        image={imageUrl}
        type="article"
        jsonLd={jsonLd}
      />

      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Projects', to: '/projects' },
          { label: title },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Media */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-3xl overflow-hidden border border-stone-200 bg-stone-900 shadow-lg relative aspect-[4/3]">
            <img
              src={activeImg}
              alt={`${title} – ${typeName} in ${location}`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-transparent" aria-hidden="true" />
            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              {isCompleted
                ? <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-600 text-white shadow flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5" aria-hidden="true" /> Completed</span>
                : <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-blue-600 text-white shadow flex items-center gap-1"><Clock className="w-3.5 h-3.5" aria-hidden="true" /> Ongoing</span>
              }
              <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white/95 text-stone-900 shadow backdrop-blur-sm">{typeName}</span>
            </div>
            <span className="absolute top-4 right-4 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-500 text-stone-950 shadow">
              {approval}
            </span>
          </div>

          {galleryImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Project gallery">
              {galleryImages.map((img, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => setActiveImg(img)}
                  aria-label={`Show gallery image ${i + 1} of ${galleryImages.length}`}
                  aria-pressed={activeImg === img}
                  className={`w-20 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                    activeImg === img ? 'border-amber-600 ring-2 ring-amber-300' : 'border-stone-200 hover:border-amber-500'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {video && (
            <div className="rounded-3xl overflow-hidden border border-stone-200 shadow-sm">
              <ProjectVideo src={video} poster={image} className="w-full aspect-video" />
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <span className="text-xs uppercase font-bold tracking-widest text-amber-700 block mb-2">
            {isCompleted ? 'Completed Project' : 'Ongoing Project'}
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif-display font-normal text-stone-900 leading-tight mb-3">
            {title}
          </h1>
          <p className="flex items-center gap-1.5 text-sm text-stone-600 font-medium mb-5">
            <MapPin className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
            <span>{location}</span>
          </p>
          <p className="text-stone-600 text-base leading-relaxed mb-6">{description}</p>

          <dl className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">Project Type</dt>
              <dd className="text-sm font-semibold text-stone-900">{typeName}</dd>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">Approval</dt>
              <dd className="text-sm font-semibold text-stone-900">{approval}</dd>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">Status</dt>
              <dd className="text-sm font-semibold text-stone-900">{isCompleted ? 'Completed' : 'Ongoing'}</dd>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">Pricing</dt>
              <dd className="text-sm font-semibold text-stone-900">Contact for Pricing</dd>
            </div>
          </dl>

          <div className="mb-6">
            <h2 className="text-xs uppercase tracking-wider font-bold text-stone-500 mb-2">Key Features</h2>
            <ul className="flex flex-wrap gap-2" aria-label="Key features">
              {features.map(feature => (
                <li key={feature} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full text-xs text-stone-700 font-medium border border-stone-200">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <a
              href={getWhatsAppUrl(`Hi ${OWNER_NAME}, I'd like to schedule a site visit for ${title} in ${location}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full border border-amber-600 bg-amber-50 text-amber-900 hover:bg-amber-100 font-bold text-sm transition-colors"
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              Schedule a Site Visit
            </a>
            <a
              href={getWhatsAppUrl(waQuery)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-emerald-600 text-white py-3.5 px-6 rounded-full font-bold text-sm shadow transition-colors"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Documentation */}
      <section className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" aria-labelledby="project-documentation-heading">
        <div className="lg:col-span-7">
          <h2 id="project-documentation-heading" className="text-2xl sm:text-3xl font-serif-display text-stone-900 mb-4">
            Project Documentation
          </h2>
          {documentation && documentation.length > 0 ? (
            <div className="space-y-3">
              {documentation.map(doc => (
                <button
                  type="button"
                  key={doc}
                  onClick={() => setPdfFile(doc)}
                  className="w-full flex items-center justify-between gap-4 p-4 bg-white rounded-2xl border border-stone-200 hover:border-amber-500 hover:bg-amber-50/50 transition-all group text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-11 h-11 rounded-xl bg-red-100 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-red-600" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-stone-900 group-hover:text-amber-900 truncate">{doc}</span>
                      <span className="block text-xs text-stone-500">Click to preview PDF</span>
                    </span>
                  </span>
                  <ExternalLink className="w-4 h-4 text-stone-400 group-hover:text-amber-600 shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          ) : (
            <div className="text-sm text-stone-500 bg-white p-5 rounded-2xl border border-stone-200 flex items-start gap-2.5">
              <FileText className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                No public documentation is currently available for this project. Please contact SVR IREAL CITY for further information.{' '}
                <a
                  href={getWhatsAppUrl(`Hi ${OWNER_NAME}, please share the documentation for ${title}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-amber-800 underline hover:text-amber-950"
                >
                  Request documents on WhatsApp
                </a>
                .
              </span>
            </div>
          )}
        </div>

        <aside className="lg:col-span-5 bg-stone-900 text-white rounded-3xl p-6 sm:p-8" aria-labelledby="project-help-heading">
          <h2 id="project-help-heading" className="text-2xl font-serif-display mb-2">Questions about {title}?</h2>
          <p className="text-stone-300 text-sm leading-relaxed mb-5">
            Speak directly with our team for plot availability, pricing, approvals, and accompanied site visits.
          </p>
          <div className="space-y-2.5 text-sm text-stone-300 mb-6">
            <p className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" /> Approvals and documents explained clearly</p>
            <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" /> Accompanied site visits arranged on request</p>
          </div>
          <a
            href={getWhatsAppUrl(waQuery)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-emerald-600 text-white py-3.5 px-5 rounded-full font-bold text-sm transition-colors"
          >
            <WhatsAppIcon className="w-5 h-5" aria-hidden="true" />
            Message on WhatsApp
          </a>
        </aside>
      </section>

      {/* Related */}
      <section className="mt-16" aria-labelledby="related-projects-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs uppercase font-bold tracking-widest text-amber-700 block mb-1.5">More from SVR IREAL CITY</span>
            <h2 id="related-projects-heading" className="text-2xl sm:text-3xl font-serif-display text-stone-900">Related Projects</h2>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:text-stone-900 transition-colors"
          >
            View all projects <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {related.map(p => (
            <ProjectCard
              key={p.id}
              project={p}
              onDetails={item => navigate(`/projects/${slugify(item.title)}`)}
            />
          ))}
        </div>
      </section>

      <div className="mt-10">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-700 hover:text-amber-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to all projects
        </Link>
      </div>

      {pdfFile && (
        <PdfViewer
          file={pdfFile}
          projectTitle={title}
          onClose={() => setPdfFile(null)}
        />
      )}
    </article>
  );
}
