import { useEffect, useRef, useState } from 'react';
import { Mail, MapPin, Send } from 'lucide-react';
import { CONFIG, getWhatsAppUrl, OWNER_NAME } from '../data/config';
import WhatsAppIcon from './WhatsAppIcon';

export default function Contact() {
  const waUrl = getWhatsAppUrl();
  const [inquiry, setInquiry] = useState({ url: '', id: 0 });
  const statusRef = useRef(null);

  useEffect(() => {
    if (inquiry.url) statusRef.current?.focus({ preventScroll: true });
  }, [inquiry.id, inquiry.url]);

  function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const interest = String(data.get('interest') || '');
    const budget = String(data.get('budget') || '');
    const notes = String(data.get('notes') || '').trim();
    const message = `Hi ${OWNER_NAME}, my name is ${name} (${phone}). I'm interested in ${interest}. Budget: ${budget}.${notes ? ` Notes: ${notes}` : ''}`;
    const url = getWhatsAppUrl(message);

    window.open(url, '_blank', 'noopener,noreferrer');
    setInquiry(prev => ({ url, id: prev.id + 1 }));
  }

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

        {/* ── Right column: form ── */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-lg border border-stone-200">
            <h3 className="text-2xl font-serif-display text-stone-900 mb-2">Send a Direct Inquiry</h3>
            <p className="text-xs text-stone-500 mb-6">
              Fill in your details and we&apos;ll open WhatsApp with your inquiry ready to send.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4" aria-describedby="contact-form-hint">
              <p id="contact-form-hint" className="sr-only">
                Fields marked with an asterisk are required. Submitting opens WhatsApp with your message pre-filled.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-1.5">
                    Your Name <span aria-hidden="true">*</span><span className="sr-only">(required)</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="contact-phone" className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-1.5">
                    Phone <span aria-hidden="true">*</span><span className="sr-only">(required)</span>
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    required
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-interest" className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-1.5">Project Interest</label>
                <select id="contact-interest" name="interest" className="w-full bg-stone-50 border border-stone-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                  <option>Residential Plot (Completed Project)</option>
                  <option>Ongoing Project Inquiry</option>
                  <option>Site Visit Request</option>
                  <option>General Inquiry</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-budget" className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-1.5">Budget Range</label>
                <select id="contact-budget" name="budget" className="w-full bg-stone-50 border border-stone-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                  <option>Under ₹20 Lakhs</option>
                  <option>₹20 – ₹50 Lakhs</option>
                  <option>₹50 Lakhs – ₹1 Crore</option>
                  <option>Above ₹1 Crore</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-notes" className="text-xs font-bold uppercase tracking-wider text-stone-600 block mb-1.5">
                  Additional Notes <span className="normal-case font-medium text-stone-400">(optional)</span>
                </label>
                <textarea id="contact-notes" name="notes" rows={3} placeholder="Any specific requirements or questions..."
                          className="w-full bg-stone-50 border border-stone-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none transition-colors" />
              </div>

              <button type="submit"
                      className="w-full bg-stone-900 hover:bg-amber-700 text-white font-bold py-4 px-6 rounded-2xl transition-colors text-sm shadow-md flex items-center justify-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2">
                <Send className="w-4 h-4" aria-hidden="true" />
                Send via WhatsApp
              </button>

              <div
                ref={statusRef}
                role="status"
                aria-live="polite"
                tabIndex={-1}
                className={`rounded-xl text-xs leading-relaxed focus:outline-none ${
                  inquiry.url ? 'bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5' : ''
                }`}
              >
                {inquiry.url && (
                  <p>
                    Opening WhatsApp in a new tab with your inquiry. If it did not open,{' '}
                    <a href={inquiry.url} target="_blank" rel="noopener noreferrer" className="font-bold underline hover:text-emerald-950">
                      tap here to continue on WhatsApp
                    </a>
                    .
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>

      </div>
    </section>
  );
}
