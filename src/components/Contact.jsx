import { Mail, MapPin } from 'lucide-react';
import { CONFIG, getWhatsAppUrl, OWNER_NAME } from '../data/config';
import WhatsAppIcon from './WhatsAppIcon';
import InstagramIcon from './InstagramIcon';
import YouTubeIcon from './YouTubeIcon';
import FacebookIcon from './FacebookIcon';
import EnquiryForm from './EnquiryForm';

export default function Contact() {
  const waUrl = getWhatsAppUrl();

  return (
    <section id="contact" aria-labelledby="contact-heading" className="py-16 sm:py-24 px-4 sm:px-6 md:px-12 max-w-[1400px] mx-auto scroll-mt-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">

        {/* ── Left column ── */}
        <div className="lg:col-span-5 space-y-8">
          <div>
            <span className="text-xs uppercase font-bold tracking-widest text-amber-700 block mb-2">Get In Touch</span>
            <h2 id="contact-heading" className="text-4xl md:text-5xl font-serif-display font-normal text-stone-900 mb-4">
              Contact SVR IREAL CITY
            </h2>
            <p className="text-stone-600 text-base leading-relaxed">
              Reach out for project inquiries, site visits, or documentation. We respond promptly on WhatsApp.
            </p>
          </div>

          {/* Contact cards */}
          <div className="space-y-3">
            {/* WhatsApp */}
            <a href={waUrl} target="_blank" rel="noopener noreferrer"
               className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-stone-200 shadow-sm hover:border-[#25D366]/50 hover:shadow-md transition-all group">
              <div className="w-10 h-10 rounded-xl bg-[#25D366]/10 text-[#25D366] flex items-center justify-center shrink-0 group-hover:bg-[#25D366] group-hover:text-white transition-colors" aria-hidden="true">
                <WhatsAppIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-500 uppercase tracking-wide mb-0.5">WhatsApp</div>
                <div className="text-sm font-semibold text-stone-900">{CONFIG.whatsappDisplay}</div>
                <div className="text-xs text-stone-400 mt-0.5">{OWNER_NAME} · {CONFIG.ownerTitle}</div>
              </div>
            </a>

            {/* Instagram */}
            <a href={CONFIG.instagramUrl} target="_blank" rel="noopener noreferrer"
               className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-stone-200 shadow-sm hover:border-pink-300 hover:shadow-md transition-all group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-100 via-pink-100 to-purple-100 text-pink-600 flex items-center justify-center shrink-0 group-hover:from-amber-500 group-hover:via-pink-500 group-hover:to-purple-600 group-hover:text-white transition-colors" aria-hidden="true">
                <InstagramIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-500 uppercase tracking-wide mb-0.5">Instagram</div>
                <div className="text-sm font-semibold text-stone-900">@{CONFIG.instagramHandle}</div>
                <div className="text-xs text-stone-400 mt-0.5">Follow SVR IREAL CITY</div>
              </div>
            </a>

            {/* YouTube */}
            <a href={CONFIG.youtubeUrl} target="_blank" rel="noopener noreferrer"
               className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-stone-200 shadow-sm hover:border-red-300 hover:shadow-md transition-all group">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0 group-hover:bg-red-600 group-hover:text-white transition-colors" aria-hidden="true">
                <YouTubeIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-500 uppercase tracking-wide mb-0.5">YouTube</div>
                <div className="text-sm font-semibold text-stone-900">@SVRirealcity1000</div>
                <div className="text-xs text-stone-400 mt-0.5">Watch project site videos</div>
              </div>
            </a>

            {/* Facebook */}
            <a href={CONFIG.facebookUrl} target="_blank" rel="noopener noreferrer"
               className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-stone-200 shadow-sm hover:border-blue-300 hover:shadow-md transition-all group">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors" aria-hidden="true">
                <FacebookIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-500 uppercase tracking-wide mb-0.5">Facebook</div>
                <div className="text-sm font-semibold text-stone-900">{CONFIG.companyName}</div>
                <div className="text-xs text-stone-400 mt-0.5">Follow us on Facebook</div>
              </div>
            </a>

            {/* Email */}
            <a href={`mailto:${CONFIG.businessEmail}`}
               className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-stone-200 shadow-sm hover:border-amber-300 hover:shadow-md transition-all group">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 group-hover:bg-amber-600 group-hover:text-white transition-colors" aria-hidden="true">
                <Mail className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-500 uppercase tracking-wide mb-0.5">Email</div>
                <div className="text-sm font-semibold text-stone-900 truncate">{CONFIG.businessEmail}</div>
              </div>
            </a>

            {/* Head Office */}
            <div className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-stone-200 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-700 flex items-center justify-center shrink-0" aria-hidden="true">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-500 uppercase tracking-wide mb-0.5">Head Office</div>
                <div className="text-sm text-stone-700 leading-relaxed">{CONFIG.headOffice}</div>
              </div>
            </div>

            {/* Branch Office */}
            <div className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-stone-200 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-700 flex items-center justify-center shrink-0" aria-hidden="true">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-500 uppercase tracking-wide mb-0.5">Branch Office</div>
                <div className="text-sm text-stone-700 leading-relaxed">{CONFIG.branchOffice}</div>
              </div>
            </div>
          </div>

          {/* Chairman + experience callout */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
            <div className="text-xs font-bold text-amber-800 uppercase tracking-widest mb-1">Chairman</div>
            <div className="text-lg font-serif-display text-stone-900">{CONFIG.chairmanName}</div>
            <div className="text-xs text-stone-500 mt-1">{CONFIG.experience} in Chennai Real Estate · ISO 9001:2015 Certified</div>
          </div>

          {/* Big WhatsApp CTA */}
          <a href={waUrl} target="_blank" rel="noopener noreferrer"
             className="w-full inline-flex items-center justify-center gap-2.5 bg-[#25D366] text-white py-4 px-6 rounded-2xl font-bold hover:bg-emerald-600 transition-colors shadow-lg text-sm">
            <WhatsAppIcon className="w-5 h-5" aria-hidden="true" />
            Chat on WhatsApp Now
          </a>
        </div>

        {/* ── Right column: enquiry form ── */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-lg border border-stone-200">
            <EnquiryForm
              title="Send a Property Enquiry"
              subtitle="Fill in your details and submit — we will email our team and open WhatsApp with your enquiry ready for you to press Send."
            />
          </div>
        </div>

      </div>
    </section>
  );
}
