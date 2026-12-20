import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Mail, MapPin } from 'lucide-react';
import Seo, { SITE_URL } from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import EnquiryForm from '../components/EnquiryForm';
import WhatsAppIcon from '../components/WhatsAppIcon';
import { CONFIG, getWhatsAppUrl, OWNER_NAME } from '../data/config';
import { normalizeMobile } from '../utils/enquiry';

const description =
  'Submit a property enquiry with SVR IREAL CITY — share your requirement, add a referral, and receive email confirmation plus a ready-to-send WhatsApp message.';

const steps = [
  'Fill in your contact, property requirement and optional referral details.',
  'Press Submit Enquiry — your details are validated and saved first.',
  'Email notifications are sent to our team and to your inbox.',
  'WhatsApp opens with a pre-filled message for you to press Send.',
  'You also get a WhatsApp confirmation link addressed to your own number.',
];

export default function EnquiryPage() {
  const [searchParams] = useSearchParams();
  const initialValues = {};
  const refName = (searchParams.get('ref') || searchParams.get('referrer') || '').trim();
  const refMobile = (searchParams.get('refMobile') || searchParams.get('refPhone') || '').trim();
  if (refName) initialValues.referrerName = refName;
  if (refMobile) {
    const parsed = normalizeMobile(refMobile, '+91');
    initialValues.referrerMobile = parsed.valid
      ? parsed.local
      : refMobile.replace(/\D/g, '').slice(0, 10);
  }

  return (
    <>
      <Seo
        title="Property Enquiry & Referral – SVR IREAL CITY"
        description={description}
        path="/enquiry"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Property Enquiry & Referral – SVR IREAL CITY',
          description,
          url: `${SITE_URL}/enquiry`,
          isPartOf: { '@type': 'WebSite', name: 'SVR IREAL CITY', url: SITE_URL },
        }}
      />

      <section className="pt-28 sm:pt-36 pb-16 sm:pb-24 px-4 sm:px-6 md:px-12 max-w-[1400px] mx-auto">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Property Enquiry' }]} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left column */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <span className="text-xs uppercase font-bold tracking-widest text-amber-700 block mb-2">Enquiry &amp; Referral</span>
              <h1 className="text-4xl md:text-5xl font-serif-display font-normal text-stone-900 mb-4">
                Property Enquiry
              </h1>
              <p className="text-stone-600 text-base leading-relaxed">
                Looking for a DTCP approved plot or a completed layout in Chennai? Share your
                requirement below and our team will get back to you. If a friend or family
                member referred you, add their details so we can thank them.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6">
              <h2 className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-4">What happens after you submit</h2>
              <ol className="space-y-3">
                {steps.map((step, index) => (
                  <li key={step} className="flex items-start gap-3 text-sm text-stone-700 leading-relaxed">
                    <span className="w-6 h-6 rounded-full bg-amber-50 text-amber-800 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <p className="text-xs text-stone-500 mt-4 flex items-start gap-2 leading-relaxed">
                <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
                WhatsApp messages are never sent automatically — you press Send inside WhatsApp.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-widest text-stone-500">Reach us directly</h2>
              <div className="flex items-start gap-3 text-sm text-stone-700">
                <Mail className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" aria-hidden="true" />
                <a href={`mailto:${CONFIG.businessEmail}`} className="hover:text-amber-700 transition-colors break-all">
                  {CONFIG.businessEmail}
                </a>
              </div>
              <div className="flex items-start gap-3 text-sm text-stone-700">
                <MapPin className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" aria-hidden="true" />
                <span className="leading-relaxed">{CONFIG.headOffice}</span>
              </div>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] text-white px-4 py-2.5 rounded-full text-xs font-semibold hover:bg-emerald-600 transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" aria-hidden="true" />
                Chat with {OWNER_NAME} on WhatsApp
              </a>
            </div>

            <p className="text-xs text-stone-500">
              Prefer browsing first?{' '}
              <Link to="/projects" className="font-semibold text-amber-800 underline hover:text-amber-900">
                View all projects
              </Link>{' '}
              or{' '}
              <Link to="/" className="font-semibold text-amber-800 underline hover:text-amber-900">
                return to the homepage
              </Link>
              .
            </p>
          </div>

          {/* Right column: form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-lg border border-stone-200">
              <EnquiryForm
                title="Submit Your Enquiry"
                initialValues={initialValues}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
