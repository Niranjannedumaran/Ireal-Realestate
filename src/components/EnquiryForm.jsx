import { useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle, CheckCircle2, Loader2, RefreshCw, Send, ShieldCheck,
} from 'lucide-react';
import { CONFIG, OWNER_NAME } from '../data/config';
import { ENQUIRY_CONFIG, getEmailChannelStatus } from '../data/enquiryConfig';
import {
  BUDGET_OPTIONS, COUNTRY_CODES, DEFAULT_COUNTRY_CODE, PROPERTY_TYPES,
  buildCompanyWhatsAppMessage, buildCustomerWhatsAppMessage, buildEmailParams,
  createEnquiryId, findRecentDuplicate, formatEnquiryDate, formatMobile,
  normalizeMobile, rememberSubmission, saveEnquiry, updateStoredEnquiry,
  validateEnquiry, whatsappUrl,
} from '../utils/enquiry';
import { sendCompanyNotification, sendCustomerConfirmation } from '../services/email';
import WhatsAppIcon from './WhatsAppIcon';

const FIELD_ORDER = [
  'fullName', 'mobileCountry', 'mobile', 'email', 'propertyType', 'preferredLocation',
  'budget', 'message', 'referrerName', 'referrerCountry', 'referrerMobile',
];

const EMPTY_VALUES = {
  fullName: '',
  mobileCountry: DEFAULT_COUNTRY_CODE,
  mobile: '',
  email: '',
  propertyType: '',
  preferredLocation: '',
  budget: '',
  message: '',
  referrerName: '',
  referrerCountry: DEFAULT_COUNTRY_CODE,
  referrerMobile: '',
};

function mergeValues(overrides) {
  const merged = { ...EMPTY_VALUES };
  if (overrides && typeof overrides === 'object') {
    for (const key of Object.keys(EMPTY_VALUES)) {
      if (typeof overrides[key] === 'string') merged[key] = overrides[key];
    }
  }
  return merged;
}

/* Run both EmailJS sends in parallel; each resolves to its own status so one
   failing channel never blocks the other or loses the enquiry. */
async function deliverEmails(params) {
  const safeSend = async (send, payload) => {
    try {
      return await send(payload);
    } catch (error) {
      return {
        ok: false,
        skipped: false,
        error: error?.text || error?.message || String(error || 'Unexpected email error.'),
      };
    }
  };

  const [company, customer] = await Promise.all([
    safeSend(sendCompanyNotification, { ...params, to_email: params.company_email }),
    safeSend(sendCustomerConfirmation, { ...params, to_email: params.customer_email }),
  ]);
  return { company, customer };
}

function channelToStored(status) {
  if (!status) return 'pending';
  if (status.ok) return 'sent';
  if (status.skipped) return 'not-configured';
  return 'failed';
}

function statusPill(status) {
  if (!status) return { text: 'Pending', className: 'bg-stone-100 text-stone-600' };
  if (status.ok) return { text: 'Sent', className: 'bg-emerald-50 text-emerald-700 border border-emerald-200' };
  if (status.skipped) return { text: 'Not configured', className: 'bg-amber-50 text-amber-800 border border-amber-200' };
  return { text: 'Failed', className: 'bg-red-50 text-red-700 border border-red-200' };
}

export default function EnquiryForm({ title, subtitle, initialValues, className = '' }) {
  const uid = useId().replace(/[:]/g, '');
  const formRef = useRef(null);
  const resultRef = useRef(null);
  const submittingRef = useRef(false);
  const [values, setValues] = useState(() => mergeValues(initialValues));
  const [errors, setErrors] = useState({});
  const [phase, setPhase] = useState('idle'); // idle | submitting | done
  const [emailStatus, setEmailStatus] = useState(null);
  const [retrying, setRetrying] = useState(false);
  const [result, setResult] = useState(null);

  const channels = useMemo(() => getEmailChannelStatus(), []);
  const errorFields = FIELD_ORDER.filter(name => errors[name]);
  const fieldId = name => `${uid}-${name}`;
  const errorId = name => `${uid}-${name}-error`;

  function focusField(name) {
    const el = formRef.current?.elements?.namedItem(name);
    if (el && typeof el.focus === 'function') el.focus();
  }

  function handleChange(event) {
    const { name } = event.target;
    let { value } = event.target;

    // Mobile fields accept digits only, capped to the selected country's length.
    if (name === 'mobile' || name === 'referrerMobile') {
      const country = name === 'mobile' ? values.mobileCountry : values.referrerCountry;
      const maxDigits = country === '+91' ? 10 : 15;
      value = value.replace(/\D/g, '').slice(0, maxDigits);
    }

    const next = { ...values, [name]: value };

    // Switching a country code back to India keeps at most 10 digits.
    if (name === 'mobileCountry' && value === '+91') {
      next.mobile = next.mobile.replace(/\D/g, '').slice(0, 10);
    }
    if (name === 'referrerCountry' && value === '+91') {
      next.referrerMobile = next.referrerMobile.replace(/\D/g, '').slice(0, 10);
    }

    setValues(next);
    if (errors[name] || errors.mobile || errors.mobileCountry || errors.referrerName || errors.referrerMobile || errors.referrerCountry) {
      const nextErrors = validateEnquiry(next);
      setErrors(prev => {
        const updated = { ...prev };
        const fields = ['fullName', 'mobileCountry', 'mobile', 'email', 'propertyType', 'preferredLocation', 'budget', 'message', 'referrerName', 'referrerCountry', 'referrerMobile'];
        for (const field of fields) {
          const related = field === name
            || (name.startsWith('referrer') && field.startsWith('referrer'))
            || ((name === 'mobileCountry' || name === 'mobile') && (field === 'mobileCountry' || field === 'mobile'));
          if (related) {
            if (nextErrors[field]) updated[field] = nextErrors[field];
            else delete updated[field];
          }
        }
        return updated;
      });
    }
  }

  function handleBlur(event) {
    const { name } = event.target;
    const all = validateEnquiry(values);
    setErrors(prev => {
      const updated = { ...prev };
      if (all[name]) updated[name] = all[name];
      else delete updated[name];
      return updated;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (phase === 'submitting' || submittingRef.current) return;

    const data = { ...values };
    const nextErrors = validateEnquiry(data);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const first = FIELD_ORDER.find(name => nextErrors[name]);
      if (first) focusField(first);
      return;
    }

    // Prevent accidental double-clicks / resubmits of the same enquiry.
    const duplicate = findRecentDuplicate(data);
    if (duplicate) {
      setErrors({
        _form: `This enquiry was already submitted a moment ago (Ref: ${duplicate.id}). Please wait a couple of minutes before sending it again.`,
      });
      return;
    }

    const enquiryId = createEnquiryId();
    const submittedAt = formatEnquiryDate();
    const companyWaNumber = normalizeMobile(CONFIG.whatsappNumber).e164;
    const customerWaNumber = normalizeMobile(data.mobile, data.mobileCountry).e164;
    const companyWaMessage = buildCompanyWhatsAppMessage({
      data, enquiryId, submittedAt, companyName: CONFIG.companyName,
    });
    const customerWaMessage = buildCustomerWhatsAppMessage({
      data, enquiryId, companyName: CONFIG.companyName,
      companyWhatsAppDisplay: CONFIG.whatsappDisplay, companyEmail: ENQUIRY_CONFIG.companyEmail,
    });
    const companyWaUrl = whatsappUrl(companyWaNumber, companyWaMessage);
    const customerWaUrl = whatsappUrl(customerWaNumber, customerWaMessage);
    const emailParams = buildEmailParams({
      data, enquiryId, submittedAt,
      company: {
        name: CONFIG.companyName,
        email: ENQUIRY_CONFIG.companyEmail,
        whatsappDisplay: CONFIG.whatsappDisplay,
        whatsappUrl: whatsappUrl(companyWaNumber, `Hi ${OWNER_NAME}, I have a property enquiry.`),
      },
    });

    submittingRef.current = true;
    setPhase('submitting');
    setErrors({});
    setResult(null);

    // Save locally first so the enquiry survives even if email fails.
    const record = {
      id: enquiryId,
      submittedAt,
      ...data,
      emails: { company: 'pending', customer: 'pending' },
      whatsappCompanyOpened: false,
    };
    saveEnquiry(record);

    // Open WhatsApp synchronously on the click so pop-up blockers allow it.
    let waWindow = null;
    try {
      waWindow = window.open(companyWaUrl, '_blank');
      if (waWindow) {
        try { waWindow.opener = null; } catch { /* ignore */ }
      }
    } catch {
      waWindow = null;
    }
    const whatsappOpened = Boolean(waWindow);

    const emails = await deliverEmails(emailParams);

    updateStoredEnquiry(enquiryId, {
      emails: {
        company: channelToStored(emails.company),
        customer: channelToStored(emails.customer),
      },
      whatsappCompanyOpened: whatsappOpened,
    });
    rememberSubmission(data, enquiryId);

    setEmailStatus(emails);
    setResult({
      enquiryId,
      submittedAt,
      firstName: data.fullName.trim().split(/\s+/)[0],
      formattedMobile: formatMobile(data.mobile, data.mobileCountry),
      customerEmail: data.email.trim(),
      companyEmail: ENQUIRY_CONFIG.companyEmail,
      companyWaUrl,
      customerWaUrl,
      whatsappOpened,
      emailParams,
    });
    submittingRef.current = false;
    setPhase('done');
    setValues(mergeValues());
    requestAnimationFrame(() => resultRef.current?.focus({ preventScroll: false }));
  }

  async function handleRetryEmails() {
    if (!result || retrying) return;
    setRetrying(true);
    const emails = await deliverEmails(result.emailParams);
    setEmailStatus(emails);
    updateStoredEnquiry(result.enquiryId, {
      emails: {
        company: channelToStored(emails.company),
        customer: channelToStored(emails.customer),
      },
    });
    setRetrying(false);
  }

  function handleNewEnquiry() {
    setResult(null);
    setEmailStatus(null);
    setErrors({});
    setPhase('idle');
    requestAnimationFrame(() => focusField('fullName'));
  }

  const inputBase = 'w-full bg-stone-50 border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 transition-colors';
  const inputOk = 'border-stone-300 focus:ring-amber-500 focus:border-amber-500';
  const inputBad = 'border-red-300 focus:ring-red-400 focus:border-red-400 bg-red-50/40';
  const labelBase = 'text-xs font-bold uppercase tracking-wider text-stone-600 block mb-1.5';

  function fieldProps(name) {
    const hasError = Boolean(errors[name]);
    return {
      id: fieldId(name),
      name,
      value: values[name],
      onChange: handleChange,
      onBlur: handleBlur,
      'aria-invalid': hasError ? 'true' : undefined,
      'aria-describedby': hasError ? errorId(name) : undefined,
      className: `${inputBase} ${hasError ? inputBad : inputOk}`,
    };
  }

  function FieldError({ name }) {
    if (!errors[name]) return null;
    return (
      <p id={errorId(name)} className="mt-1.5 text-xs text-red-600 flex items-start gap-1.5">
        <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
        <span>{errors[name]}</span>
      </p>
    );
  }

  /* ── Success / status panel ─────────────────────────────── */
  if (phase === 'done' && result) {
    const companyStatus = emailStatus?.company;
    const customerStatus = emailStatus?.customer;
    const companyPill = statusPill(companyStatus);
    const customerPill = statusPill(customerStatus);
    const failedEmails = [companyStatus, customerStatus].filter(s => s && !s.ok && !s.skipped);
    const anyEmailOk = Boolean(companyStatus?.ok || customerStatus?.ok);
    const allEmailsSent = Boolean(companyStatus?.ok && customerStatus?.ok);

    return (
      <section aria-label="Enquiry confirmation" className={className}>
        <div
          ref={resultRef}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          className="bg-white rounded-3xl p-6 sm:p-9 shadow-lg border border-stone-200 focus:outline-none"
        >
          <div className="flex items-start gap-4 mb-5">
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${allEmailsSent ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-700'}`} aria-hidden="true">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-2xl font-serif-display text-stone-900">
                Thank you, {result.firstName} — your enquiry is recorded
              </h3>
              <p className="text-sm text-stone-600 mt-1">
                Reference <strong className="text-stone-800">{result.enquiryId}</strong> · {result.submittedAt}
              </p>
            </div>
          </div>

          <p className="text-sm text-stone-600 leading-relaxed mb-5">
            WhatsApp has been opened in a new tab with your enquiry message ready.
            {' '}<strong className="text-stone-800">Press Send in WhatsApp</strong> to deliver it to our team —
            WhatsApp messages are sent manually by you, never automatically.
          </p>

          {/* Notification status per channel */}
          <div className="rounded-2xl border border-stone-200 overflow-hidden mb-5">
            <div className="bg-stone-50 px-4 py-2.5 text-[11px] font-bold uppercase tracking-widest text-stone-500">
              Notification status
            </div>
            <ul className="divide-y divide-stone-100 text-sm">
              <li className="px-4 py-3 flex items-start gap-3">
                <span className="mt-0.5 text-stone-400 font-mono text-xs">1</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-stone-800">Company notification email</span>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${companyPill.className}`}>{companyPill.text}</span>
                  </div>
                  <div className="text-xs text-stone-500 mt-0.5 break-all">{result.companyEmail}</div>
                  {companyStatus && !companyStatus.ok && (
                    <div className="text-xs text-stone-600 mt-1">
                      {companyStatus.skipped ? 'EmailJS keys are not configured yet.' : companyStatus.error}
                    </div>
                  )}
                </div>
              </li>
              <li className="px-4 py-3 flex items-start gap-3">
                <span className="mt-0.5 text-stone-400 font-mono text-xs">2</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-stone-800">Customer acknowledgement email</span>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${customerPill.className}`}>{customerPill.text}</span>
                  </div>
                  <div className="text-xs text-stone-500 mt-0.5 break-all">{result.customerEmail}</div>
                  {customerStatus && !customerStatus.ok && (
                    <div className="text-xs text-stone-600 mt-1">
                      {customerStatus.skipped ? 'EmailJS keys are not configured yet.' : customerStatus.error}
                    </div>
                  )}
                </div>
              </li>
              <li className="px-4 py-3 flex items-start gap-3">
                <span className="mt-0.5 text-stone-400 font-mono text-xs">3</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-stone-800">WhatsApp to our team</span>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${result.whatsappOpened ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}>
                      {result.whatsappOpened ? 'Opened — press Send' : 'Tab blocked'}
                    </span>
                  </div>
                  <div className="text-xs text-stone-500 mt-0.5">
                    {result.whatsappOpened
                      ? 'WhatsApp opened in a new tab. Press Send there to deliver your message.'
                      : 'Your browser blocked the pop-up. Use the WhatsApp button below to open it.'}
                  </div>
                </div>
              </li>
            </ul>
          </div>

          {!allEmailsSent && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 mb-5 text-xs text-amber-900 leading-relaxed">
              {failedEmails.length > 0
                ? 'Some emails could not be sent. Your enquiry is still saved and your WhatsApp message is ready — and you can retry the emails below.'
                : 'Email notifications are not switched on yet. Your enquiry is still saved and your WhatsApp message is ready.'}
              {anyEmailOk && failedEmails.length > 0 && ' At least one email was delivered successfully.'}
            </div>
          )}

          {/* Action links */}
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={result.companyWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2.5 bg-[#25D366] hover:bg-emerald-600 text-white font-bold py-3.5 px-5 rounded-2xl transition-colors text-sm shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
            >
              <WhatsAppIcon className="w-5 h-5" aria-hidden="true" />
              Open WhatsApp to our team
            </a>
            <a
              href={result.customerWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2.5 bg-stone-900 hover:bg-stone-800 text-white font-bold py-3.5 px-5 rounded-2xl transition-colors text-sm shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
            >
              <WhatsAppIcon className="w-5 h-5" aria-hidden="true" />
              WhatsApp confirmation to yourself
            </a>
          </div>
          <p className="text-[11px] text-stone-500 mt-2 leading-relaxed">
            The second button opens a pre-filled WhatsApp chat addressed to your own number ({result.formattedMobile}) so you can keep a confirmation copy. Tap Send inside WhatsApp to save it.
            If the message does not open, use the link above directly.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-5 border-t border-stone-100">
            {failedEmails.length > 0 && channels.baseReady && (
              <button
                type="button"
                onClick={handleRetryEmails}
                disabled={retrying}
                className="inline-flex items-center justify-center gap-2 bg-white border border-stone-300 hover:border-amber-500 hover:text-amber-800 text-stone-800 font-semibold py-3 px-5 rounded-2xl text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                {retrying ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <RefreshCw className="w-4 h-4" aria-hidden="true" />}
                {retrying ? 'Retrying emails…' : 'Retry email notifications'}
              </button>
            )}
            <button
              type="button"
              onClick={handleNewEnquiry}
              className="inline-flex items-center justify-center gap-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold py-3 px-5 rounded-2xl text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              Submit another enquiry
            </button>
          </div>

          <p className="text-[11px] text-stone-400 mt-4 leading-relaxed">
            Your enquiry is also kept in this browser as a backup, and our team will
            follow up on WhatsApp once your message is sent.
          </p>
        </div>
      </section>
    );
  }

  /* ── Form ───────────────────────────────────────────────── */
  return (
    <div className={className}>
      {title && (
        <h3 className="text-2xl font-serif-display text-stone-900 mb-2">{title}</h3>
      )}
      <p className="text-xs text-stone-500 mb-6">
        {subtitle || 'Fields marked * are required. We will email our team and open WhatsApp with your enquiry ready to send.'}
      </p>

      {errors._form && (
        <div role="alert" className="mb-5 rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-800 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{errors._form}</span>
        </div>
      )}

      {errorFields.length > 0 && (
        <div role="alert" className="mb-5 rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-800 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Please correct the highlighted fields below.</p>
            <p className="text-xs mt-0.5">{errorFields.length} field{errorFields.length === 1 ? '' : 's'} need attention before we can send your enquiry.</p>
          </div>
        </div>
      )}

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-7" aria-describedby={`${uid}-form-hint`}>
        <p id={`${uid}-form-hint`} className="sr-only">
          Enquiry form. Required fields: full name, mobile number, email address, property type, preferred location, budget and message. Referral details are optional.
        </p>

        {/* Customer details */}
        <fieldset className="space-y-4 border-0 p-0 m-0 min-w-0">
          <legend className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-1">Customer Details</legend>

          <div>
            <label htmlFor={fieldId('fullName')} className={labelBase}>
              Full Name <span aria-hidden="true">*</span><span className="sr-only">(required)</span>
            </label>
            <input
              {...fieldProps('fullName')}
              type="text"
              required
              autoComplete="name"
              placeholder="e.g. Ramesh Kumar"
              maxLength={80}
            />
            <FieldError name="fullName" />
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor={fieldId('mobile')} className={labelBase}>
                Mobile Number <span aria-hidden="true">*</span><span className="sr-only">(required)</span>
              </label>
              <div className="flex gap-2">
                <select
                  {...fieldProps('mobileCountry')}
                  required
                  aria-label="Mobile country code"
                  className={`${inputBase} ${errors.mobileCountry ? inputBad : inputOk} w-[8.75rem] sm:w-[9.5rem] shrink-0 px-2.5`}
                >
                  {COUNTRY_CODES.map(country => (
                    <option key={country.code} value={country.code}>
                      {country.code} {country.label}
                    </option>
                  ))}
                </select>
                <input
                  {...fieldProps('mobile')}
                  type="tel"
                  required
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="tel-national"
                  placeholder={values.mobileCountry === '+91' ? '10-digit number' : 'Mobile number'}
                  maxLength={values.mobileCountry === '+91' ? 10 : 15}
                  className={`${inputBase} ${errors.mobile ? inputBad : inputOk} min-w-0 flex-1 px-3`}
                />
              </div>
              <FieldError name="mobileCountry" />
              <FieldError name="mobile" />
            </div>
            <div>
              <label htmlFor={fieldId('email')} className={labelBase}>
                Email Address <span aria-hidden="true">*</span><span className="sr-only">(required)</span>
              </label>
              <input
                {...fieldProps('email')}
                type="email"
                required
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                maxLength={120}
              />
              <FieldError name="email" />
            </div>
          </div>
        </fieldset>

        {/* Property details */}
        <fieldset className="space-y-4 pt-1 border-0 p-0 m-0 min-w-0">
          <legend className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-1">Property Details</legend>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor={fieldId('propertyType')} className={labelBase}>
                Property Type <span aria-hidden="true">*</span><span className="sr-only">(required)</span>
              </label>
              <select {...fieldProps('propertyType')} required>
                <option value="" disabled>Select property type</option>
                {PROPERTY_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
              <FieldError name="propertyType" />
            </div>
            <div>
              <label htmlFor={fieldId('budget')} className={labelBase}>
                Budget <span aria-hidden="true">*</span><span className="sr-only">(required)</span>
              </label>
              <select {...fieldProps('budget')} required>
                <option value="" disabled>Select budget range</option>
                {BUDGET_OPTIONS.map(range => <option key={range} value={range}>{range}</option>)}
              </select>
              <FieldError name="budget" />
            </div>
          </div>

          <div>
            <label htmlFor={fieldId('preferredLocation')} className={labelBase}>
              Preferred Location <span aria-hidden="true">*</span><span className="sr-only">(required)</span>
            </label>
            <input
              {...fieldProps('preferredLocation')}
              type="text"
              required
              placeholder="e.g. Chrompet, Madharahagam, Kalpakkam"
              maxLength={100}
            />
            <FieldError name="preferredLocation" />
          </div>

          <div>
            <label htmlFor={fieldId('message')} className={labelBase}>
              Enquiry Message <span aria-hidden="true">*</span><span className="sr-only">(required)</span>
            </label>
            <textarea
              {...fieldProps('message')}
              required
              rows={4}
              placeholder="Tell us what you are looking for — plot size, site visit, documents needed..."
              maxLength={2000}
              className={`${inputBase} ${errors.message ? inputBad : inputOk} resize-none`}
            />
            <div className="flex items-center justify-between gap-2">
              <FieldError name="message" />
              <span className="text-[11px] text-stone-400 ml-auto mt-1 shrink-0">{values.message.length}/2000</span>
            </div>
          </div>
        </fieldset>

        {/* Referral details */}
        <fieldset className="space-y-4 pt-1 border-0 p-0 m-0 min-w-0">
          <legend className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-1">
            Referral Details <span className="normal-case font-medium tracking-normal text-stone-400">(optional)</span>
          </legend>
          <p className="text-xs text-stone-500 -mt-1">
            Were you referred by a friend or family member? Add their details so we can thank them.
            Leave both blank if not applicable.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor={fieldId('referrerName')} className={labelBase}>
                Referrer&apos;s Name <span className="normal-case font-medium tracking-normal text-stone-400">(optional)</span>
              </label>
              <input
                {...fieldProps('referrerName')}
                type="text"
                autoComplete="off"
                placeholder="e.g. Suresh R."
                maxLength={80}
              />
              <FieldError name="referrerName" />
            </div>
            <div>
              <label htmlFor={fieldId('referrerMobile')} className={labelBase}>
                Referrer&apos;s Mobile Number <span className="normal-case font-medium tracking-normal text-stone-400">(optional)</span>
              </label>
              <div className="flex gap-2">
                <select
                  {...fieldProps('referrerCountry')}
                  aria-label="Referrer mobile country code"
                  className={`${inputBase} ${errors.referrerCountry ? inputBad : inputOk} w-[8.75rem] sm:w-[9.5rem] shrink-0 px-2.5`}
                >
                  {COUNTRY_CODES.map(country => (
                    <option key={country.code} value={country.code}>
                      {country.code} {country.label}
                    </option>
                  ))}
                </select>
                <input
                  {...fieldProps('referrerMobile')}
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  placeholder={values.referrerCountry === '+91' ? '10-digit number' : 'Mobile number'}
                  maxLength={values.referrerCountry === '+91' ? 10 : 15}
                  className={`${inputBase} ${errors.referrerMobile ? inputBad : inputOk} min-w-0 flex-1 px-3`}
                />
              </div>
              <FieldError name="referrerCountry" />
              <FieldError name="referrerMobile" />
            </div>
          </div>
        </fieldset>

        <div>
          <button
            type="submit"
            disabled={phase === 'submitting'}
            className="w-full bg-stone-900 hover:bg-amber-700 text-white font-bold py-4 px-6 rounded-2xl transition-colors text-sm shadow-md flex items-center justify-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {phase === 'submitting'
              ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              : <Send className="w-4 h-4" aria-hidden="true" />}
            {phase === 'submitting' ? 'Sending your enquiry…' : 'Submit Enquiry'}
          </button>

          <div role="status" aria-live="polite" className="min-h-[1.25rem] mt-3">
            {phase === 'submitting' && (
              <p className="text-xs text-stone-600 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                Saving your enquiry and sending emails — WhatsApp has already opened in a new tab.
              </p>
            )}
          </div>

          <p className="text-[11px] text-stone-500 flex items-start gap-1.5 mt-2 leading-relaxed">
            <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>
              We never claim automatic WhatsApp delivery — WhatsApp opens with your message pre-filled and you press Send yourself.
              Your details are only used to respond to this enquiry.
            </span>
          </p>

          {!channels.baseReady && (
            <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mt-3 leading-relaxed">
              Email notifications are not configured in this build yet — your enquiry will still open in WhatsApp and be saved in this browser.
              See <code className="font-mono">docs/ENQUIRY-SETUP.md</code> to enable EmailJS.
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
