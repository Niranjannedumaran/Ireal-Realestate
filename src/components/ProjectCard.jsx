import { Link } from 'react-router-dom';
import { MapPin, Calendar, MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '../data/config';
import ProjectVideo from './ProjectVideo';
import { slugify } from '../utils/slug';

export default function ProjectCard({ project, onDetails }) {
  const { projectStatus, title, location, typeName, approval, image, video, description } = project;
  const isCompleted = projectStatus === 'completed';
  const waMsg = `Hi, I'm interested in ${title} in ${location}. Please share more details.`;
  const waUrl = getWhatsAppUrl(waMsg);

  return (
    <div className="content-reveal-item bg-white rounded-3xl overflow-hidden border border-stone-200/90 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group">

      {/* Media — video if available, else image */}
      <div className="relative h-60 w-full overflow-hidden bg-stone-100 cursor-pointer"
           onClick={() => !video && onDetails?.(project)}>

        {video ? (
          <ProjectVideo
            src={video}
            poster={image}
            className="w-full h-60 object-cover"
          />
        ) : (
          <>
            <img src={image} alt={title}
                 className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                 loading="lazy"
                 onError={e => { e.target.src = 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=80'; }} />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/65 via-transparent to-transparent opacity-80"></div>
          </>
        )}

        {/* Status badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10 pointer-events-none">
          {isCompleted
            ? <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-600 text-white shadow-sm">✓ Completed</span>
            : <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-600 text-white shadow-sm">⏳ Ongoing</span>
          }
          <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white/90 text-stone-800 backdrop-blur-md">{typeName}</span>
        </div>

        {/* Approval badge */}
        <div className="absolute top-3 right-3 bg-amber-500 text-stone-950 text-[9px] font-bold px-2 py-1 rounded-full shadow z-10 pointer-events-none">
          {approval}
        </div>

        {/* Price (only shown when no video) */}
        {!video && (
          <div className="absolute bottom-3 left-4 text-white font-bold text-lg sm:text-xl font-serif-display drop-shadow pointer-events-none">
            Contact for Pricing
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 sm:p-6 flex flex-col grow">
        <div className="flex items-start gap-1.5 text-xs text-amber-700 font-semibold mb-1.5">
          <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{location}</span>
        </div>

        <h3 className="text-lg sm:text-xl font-serif-display text-stone-900 mb-2 break-words">
          <Link
            to={`/projects/${slugify(title)}`}
            className="hover:text-amber-800 transition-colors focus:outline-none focus-visible:underline focus-visible:decoration-amber-600 focus-visible:decoration-2"
          >
            {title}
          </Link>
        </h3>

        <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed mb-4 grow">{description}</p>

        {/* Specs */}
        <div className="grid grid-cols-3 gap-1 sm:gap-2 py-3 border-y border-stone-100 text-[10px] sm:text-[11px] text-stone-600 mb-5">
          <div className="flex items-center gap-1">🏗 <span>Plot</span></div>
          <div className="flex items-center gap-1">📐 <span>Various</span></div>
          <div className="flex items-center gap-1">📄 <span>{isCompleted ? 'DTCP' : 'In Progress'}</span></div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          <button type="button" onClick={() => onDetails?.(project)}
                  className="w-full py-2.5 px-1 sm:px-2 rounded-full border border-stone-300 hover:border-stone-900 hover:bg-stone-900 hover:text-white transition-all text-[11px] sm:text-xs font-medium text-stone-800 text-center">
            Details
          </button>
          <a href={waUrl} target="_blank" rel="noopener noreferrer"
             aria-label={`Schedule a visit for ${title} on WhatsApp`}
             className="w-full py-2.5 px-1 sm:px-2 rounded-full border border-amber-600 bg-amber-50 text-amber-900 hover:bg-amber-100 transition-all text-[11px] sm:text-xs font-semibold text-center flex items-center justify-center gap-1">
            <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Visit</span>
          </a>
          <a href={waUrl} target="_blank" rel="noopener noreferrer"
             aria-label={`Chat on WhatsApp about ${title}`}
             className="w-full py-2.5 px-1 sm:px-2 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-[#25D366] hover:text-white hover:border-[#25D366] transition-all text-[11px] sm:text-xs font-semibold text-center flex items-center justify-center gap-1">
            <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Chat</span>
          </a>
        </div>
      </div>
    </div>
  );
}
