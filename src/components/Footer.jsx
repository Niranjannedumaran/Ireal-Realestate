import { Link } from 'react-router-dom';
import { Mail, MapPin } from 'lucide-react';
import { getWhatsAppUrl, CONFIG } from '../data/config';
import WhatsAppIcon from './WhatsAppIcon';
import InstagramIcon from './InstagramIcon';
import YouTubeIcon from './YouTubeIcon';
import FacebookIcon from './FacebookIcon';
import { slugify } from '../utils/slug';

const links = [
  { to:'/#hero',          label:'Home' },
  { to:'/projects',       label:'Our Projects' },
  { to:'/locations',      label:'Our Sites' },
  { to:'/#reviews',       label:'Reviews' },
  { to:'/#emi-calculator',label:'EMI Calculator' },
  { to:'/#services',      label:'Services' },
  { to:'/#about',         label:'About SVR IREAL CITY' },
  { to:'/#faq',           label:'Buyer FAQs' },
  { to:'/#contact',       label:'Contact' },
  { to:'/enquiry',        label:'Property Enquiry' },
];

const completedProjects = [
  'Krishna Avenue', 'Manimekalai Nagar', 'Paradise Village', 'Hasini Farm Land',
  'Arjun Garden', 'MMM City', 'Srinivasa Nagar', 'Varunapriya Nagar',
];

const ongoingProjects = [
  'Ram Nagar', 'Shankar Nagar', 'High Quality City', 'Sri Padhmavathy Garden',
  'A.G.P Highway Park', 'Sai Ram Garden',
];

export default function Footer() {
  return (
    <footer className="bg-stone-950 text-white pt-20 pb-12 relative overflow-hidden border-t border-stone-800">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent"></div>
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-stone-800">

          {/* Brand */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <img src="/assets/logo-mark.png" alt="SVR IREAL CITY" className="h-12 w-auto contrast-[1.08] saturate-[1.08]" />
              <div>
                <span className="text-xl tracking-tight font-extrabold text-white">SVR IREAL CITY</span>
                <span className="block text-[10px] tracking-widest uppercase font-semibold text-amber-400">ISO 9001:2015 · {CONFIG.experience} Experience</span>
              </div>
            </div>
            <p className="text-stone-400 text-sm leading-relaxed max-w-sm">
              ISO 9001:2015 certified real estate developer founded by <strong className="text-stone-300">Chairman {CONFIG.chairmanName}</strong>. DTCP approved residential plots across Chennai.
            </p>
            <div className="flex items-center gap-3 text-xs text-stone-400">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
              Direct WhatsApp Inquiries Available
            </div>
            <div className="flex items-center gap-2.5 pt-1">
              <a href={CONFIG.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="SVR IREAL CITY on Instagram"
                 className="w-9 h-9 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center text-pink-400 hover:bg-pink-500 hover:text-white hover:border-pink-500 transition-colors">
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a href={CONFIG.youtubeUrl} target="_blank" rel="noopener noreferrer" aria-label="SVR IREAL CITY on YouTube"
                 className="w-9 h-9 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center text-red-500 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors">
                <YouTubeIcon className="w-4 h-4" />
              </a>
              <a href={CONFIG.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="SVR IREAL CITY on Facebook"
                 className="w-9 h-9 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center text-blue-500 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors">
                <FacebookIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Nav */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs uppercase tracking-widest text-amber-400 font-bold">Navigation</h4>
            <ul className="space-y-2.5 text-sm text-stone-400">
              {links.map(l => (
                <li key={l.to}>
                  <Link to={l.to} className="hover:text-white transition-colors">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Projects */}
          <div className="lg:col-span-3 space-y-4">
            <div>
              <h4 className="text-xs uppercase tracking-widest text-amber-400 font-bold mb-4">Ongoing Projects</h4>
              <ul className="text-xs text-stone-400 space-y-1.5">
                {ongoingProjects.map(p => (
                  <li key={p}>
                    <Link to={`/projects/${slugify(p)}`} className="hover:text-amber-300 transition-colors flex items-center gap-1.5">
                      <span className="text-blue-400 font-bold" aria-hidden="true">•</span> {p}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-xs uppercase tracking-widest text-amber-400 font-bold mb-4">Completed Projects</h4>
              <ul className="text-xs text-stone-400 space-y-1.5">
                {completedProjects.map(p => (
                  <li key={p}>
                    <Link to={`/projects/${slugify(p)}`} className="hover:text-amber-300 transition-colors flex items-center gap-1.5">
                      <span className="text-emerald-400 font-bold" aria-hidden="true">✓</span> {p}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs uppercase tracking-widest text-amber-400 font-bold">Contact Us</h4>

            <div className="space-y-3 text-xs text-stone-400">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <div className="text-stone-300 font-semibold mb-0.5">Head Office</div>
                  <div className="leading-relaxed">{CONFIG.headOffice}</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <div className="text-stone-300 font-semibold mb-0.5">Branch Office</div>
                  <div className="leading-relaxed">{CONFIG.branchOffice}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <a href={`mailto:${CONFIG.businessEmail}`} className="text-stone-400 hover:text-white transition-colors">
                  {CONFIG.businessEmail}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
                <a href={getWhatsAppUrl()} target="_blank" rel="noopener noreferrer" className="text-stone-400 hover:text-white transition-colors">
                  {CONFIG.whatsappDisplay}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <InstagramIcon className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                <a href={CONFIG.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-stone-400 hover:text-white transition-colors">
                  @{CONFIG.instagramHandle}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <YouTubeIcon className="w-3.5 h-3.5 text-red-500 shrink-0" />
                <a href={CONFIG.youtubeUrl} target="_blank" rel="noopener noreferrer" className="text-stone-400 hover:text-white transition-colors">
                  SVR IREAL CITY
                </a>
              </div>
              <div className="flex items-center gap-2">
                <FacebookIcon className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <a href={CONFIG.facebookUrl} target="_blank" rel="noopener noreferrer" className="text-stone-400 hover:text-white transition-colors">
                  SVR IREAL CITY
                </a>
              </div>
            </div>

            <a href={getWhatsAppUrl()} target="_blank" rel="noopener noreferrer"
               className="inline-flex items-center gap-2 bg-[#25D366] text-white px-4 py-2.5 rounded-full text-xs font-semibold hover:bg-emerald-600 transition-colors">
              <WhatsAppIcon className="w-4 h-4" />
              Message on WhatsApp
            </a>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-stone-500">
          <div>© 2025 SVR IREAL CITY. All rights reserved. ISO 9001:2015 · {CONFIG.experience} Experience · Chairman: {CONFIG.chairmanName}</div>
          <div className="text-[11px] text-stone-600 text-center md:text-right">
            Specifications subject to verification. Contact for latest project information.
          </div>
        </div>
      </div>
    </footer>
  );
}
