import { Mail, MapPin, ArrowRight } from 'lucide-react';
import { CONFIG, getWhatsAppUrl, OWNER_NAME } from '../data/config';
import WhatsAppIcon from './WhatsAppIcon';

export default function Contact() {
  const waUrl = getWhatsAppUrl();

  return (
    <section id="contact" className="py-16 sm:py-24 px-4 sm:px-6 md:px-12 max-w-[1400px] mx-auto scroll-mt-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">

        {/* ── Left column ── */}
        <div className="lg:col-span-5 space-y-8">
          <div>
            <span className="text-xs uppercase font-bold tracking-widest text-amber-700 block mb-2">Get In Touch</span>
            <h2 className="text-4xl md:text-5xl font-serif-display font-normal text-stone-900 mb-4">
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
              <div className="w-10 h-10 rounded-xl bg-[#25D366]/10 text-[#25D366] flex items-center justify-center shrink-0 group-hover:bg-[#25D366] group-hover:text-white transition-colors">
                <WhatsAppIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-500 uppercase tracking-wide mb-0.5">WhatsApp</div>
                <div className="text-sm font-semibold text-stone-900">{CONFIG.whatsappDisplay}</div>
                <div className="text-xs text-stone-400 mt-0.5">{OWNER_NAME} · {CONFIG.ownerTitle}</div>
              </div>
            </a>

            {/* Email */}
            <a href={`mailto:${CONFIG.businessEmail}`}
               className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-stone-200 shadow-sm hover:border-amber-300 hover:shadow-md transition-all group">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                <Mail className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-500 uppercase tracking-wide mb-0.5">Email</div>
                <div className="text-sm font-semibold text-stone-900 truncate">{CONFIG.businessEmail}</div>
              </div>
            </a>

            {/* Head Office */}
            <div className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-stone-200 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-700 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-500 uppercase tracking-wide mb-0.5">Head Office</div>
                <div className="text-sm text-stone-700 leading-relaxed">{CONFIG.headOffice}</div>
              </div>
            </div>

            {/* Branch Office */}
            <div className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-stone-200 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-700 flex items-center justify-center shrink-0">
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
            <WhatsAppIcon className="w-5 h-5" />
            Chat on WhatsApp Now
          </a>
        </div>

        {/* ── Right column: form ── */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-lg border border-stone-200">
            <h3 className="text-2xl font-serif-display text-stone-900 mb-6">Send a Direct Inquiry</h3>
            <form
              onSubmit={e => {
                e.preventDefault();
                const d = new FormData(e.target);
                const msg = `Hi ${OWNER_NAME}, my name is ${d.get('name')} (${d.get('phone')}). I'm interested in ${d.get('interest')}. Budget: ${d.get('budget')}. ${d.get('notes')}`;
                window.open(getWhatsAppUrl(msg), '_blank');
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-1.5">Your Name *</label>
                  <input name="name" required placeholder="e.g. Ramesh Kumar"
                         className="w-full bg-stone-50 border border-stone-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors" />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-1.5">Phone *</label>
                  <input name="phone" required placeholder="+91 98765 43210"
                         className="w-full bg-stone-50 border border-stone-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors" />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-1.5">Project Interest</label>
                <select name="interest" className="w-full bg-stone-50 border border-stone-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                  <option>Residential Plot (Completed Project)</option>
                  <option>Ongoing Project Inquiry</option>
                  <option>Site Visit Request</option>
                  <option>General Inquiry</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-1.5">Budget Range</label>
                <select name="budget" className="w-full bg-stone-50 border border-stone-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                  <option>Under ₹20 Lakhs</option>
                  <option>₹20 – ₹50 Lakhs</option>
                  <option>₹50 Lakhs – ₹1 Crore</option>
                  <option>Above ₹1 Crore</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-1.5">Additional Notes</label>
                <textarea name="notes" rows={3} placeholder="Any specific requirements or questions..."
                          className="w-full bg-stone-50 border border-stone-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none transition-colors" />
              </div>

              <button type="submit"
                      className="w-full bg-stone-900 hover:bg-amber-700 text-white font-bold py-4 px-6 rounded-2xl transition-colors text-sm shadow-md flex items-center justify-center gap-2.5">
                <WhatsAppIcon className="w-5 h-5" />
                Send via WhatsApp
              </button>
            </form>
          </div>
        </div>

      </div>
    </section>
  );
}
