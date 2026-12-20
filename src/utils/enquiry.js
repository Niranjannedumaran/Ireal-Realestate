/**
 * Enquiry helpers — validation, WhatsApp message builders, email params,
 * duplicate protection and a local backup of every submission.
 *
 * Kept free of React/browser-only imports so the pure helpers can be tested
 * with plain Node.
 */

export const PROPERTY_TYPES = [
  'Residential Plot',
  'Villa / Independent House',
  'Apartment / Flat',
  'Farm Land',
  'Commercial Plot / Space',
  'Other',
];

export const BUDGET_OPTIONS = [
  'Under ₹20 Lakhs',
  '₹20 – ₹50 Lakhs',
  '₹50 Lakhs – ₹1 Crore',
  '₹1 Crore – ₹2 Crore',
  'Above ₹2 Crore',
  'Not decided yet',
];

export const ENQUIRY_STORAGE_KEY = 'svr_enquiries_v1';
export const LAST_ENQUIRY_KEY = 'svr_last_enquiry_v1';
export const DUPLICATE_WINDOW_MS = 2 * 60 * 1000;

/** Country dialling codes shown in the mobile number dropdown. */
export const COUNTRY_CODES = [
  { code: '+91', label: 'India' },
  { code: '+971', label: 'UAE' },
  { code: '+966', label: 'Saudi Arabia' },
  { code: '+974', label: 'Qatar' },
  { code: '+965', label: 'Kuwait' },
  { code: '+973', label: 'Bahrain' },
  { code: '+968', label: 'Oman' },
  { code: '+65', label: 'Singapore' },
  { code: '+60', label: 'Malaysia' },
  { code: '+94', label: 'Sri Lanka' },
  { code: '+880', label: 'Bangladesh' },
  { code: '+977', label: 'Nepal' },
  { code: '+44', label: 'UK' },
  { code: '+1', label: 'USA / Canada' },
  { code: '+61', label: 'Australia' },
];

export const DEFAULT_COUNTRY_CODE = '+91';

export function isKnownCountryCode(code) {
  return COUNTRY_CODES.some(country => country.code === code);
}

/* ── Validation ─────────────────────────────────────────────── */

export function normalizeMobile(value, countryCode = DEFAULT_COUNTRY_CODE) {
  const cc = isKnownCountryCode(countryCode) ? countryCode : DEFAULT_COUNTRY_CODE;
  const ccDigits = cc.replace(/\D/g, '');
  let local = String(value || '').replace(/\D/g, '');

  if (cc === '+91') {
    if (local.length === 12 && local.startsWith('91')) local = local.slice(2);
    else if (local.length === 11 && local.startsWith('0')) local = local.slice(1);
    const valid = /^[6-9]\d{9}$/.test(local);
    return { valid, local, e164: valid ? `91${local}` : '', countryCode: cc };
  }

  // Other countries: tolerate a typed country code or leading trunk zero.
  if (local.startsWith(ccDigits) && local.length > ccDigits.length + 5) {
    local = local.slice(ccDigits.length);
  }
  local = local.replace(/^0+/, '');
  const valid = /^\d{6,15}$/.test(local);
  return { valid, local, e164: valid ? `${ccDigits}${local}` : '', countryCode: cc };
}

export function isValidEmail(value) {
  const email = String(value || '').trim();
  if (email.length < 6 || email.length > 120) return false;
  if (/\s/.test(email)) return false;
  const at = email.indexOf('@');
  if (at <= 0 || at !== email.lastIndexOf('@')) return false;
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (!local || local.length > 64 || local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false;
  if (!/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)) return false;
  if (!domain || domain.length > 253 || domain.includes('..')) return false;
  const labels = domain.split('.');
  if (labels.length < 2) return false;
  if (!labels.every(label => /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(label))) return false;
  // Top-level domain must be letters only (e.g. .com, .in), at least 2 characters.
  return /^[A-Za-z]{2,}$/.test(labels[labels.length - 1]);
}

export function formatMobile(value, countryCode = DEFAULT_COUNTRY_CODE) {
  const { valid, local, countryCode: cc } = normalizeMobile(value, countryCode);
  if (!valid) return String(value || '').trim();
  if (cc === '+91') return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  return `${cc} ${local}`;
}

function isValidMobileForCountry(rawValue, countryCode) {
  const raw = String(rawValue || '').trim();
  if (!/^\d+$/.test(raw)) return false; // digits only — no letters, spaces or +
  if (countryCode === '+91') return /^[6-9]\d{9}$/.test(raw); // exactly 10 Indian digits
  return /^\d{6,15}$/.test(raw);
}

function mobileErrorMessage(countryCode, isReferrer) {
  if (countryCode === '+91') {
    return isReferrer
      ? 'Enter a valid 10-digit Indian mobile number for the referrer (digits only, starting with 6–9).'
      : 'Enter a valid 10-digit Indian mobile number (digits only, starting with 6–9).';
  }
  return isReferrer
    ? 'Enter a valid mobile number for the referrer (digits only, 6–15 digits).'
    : 'Enter a valid mobile number (digits only, 6–15 digits).';
}

export function validateEnquiry(data) {
  const errors = {};
  const fullName = String(data.fullName || '').trim();
  const email = String(data.email || '').trim();
  const preferredLocation = String(data.preferredLocation || '').trim();
  const message = String(data.message || '').trim();
  const referrerName = String(data.referrerName || '').trim();
  const referrerMobile = String(data.referrerMobile || '').trim();
  const mobileCountry = data.mobileCountry || DEFAULT_COUNTRY_CODE;
  const referrerCountry = data.referrerCountry || DEFAULT_COUNTRY_CODE;

  if (!fullName) errors.fullName = 'Please enter your full name.';
  else if (fullName.length < 2) errors.fullName = 'Name must be at least 2 characters.';
  else if (fullName.length > 80) errors.fullName = 'Name is too long (max 80 characters).';

  if (!isKnownCountryCode(mobileCountry)) {
    errors.mobileCountry = 'Please select a valid country code.';
  }

  if (!String(data.mobile || '').trim()) errors.mobile = 'Please enter your mobile number.';
  else if (!isValidMobileForCountry(data.mobile, mobileCountry)) {
    errors.mobile = mobileErrorMessage(mobileCountry, false);
  }

  if (!email) errors.email = 'Please enter your email address.';
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';

  if (!data.propertyType) errors.propertyType = 'Please select a property type.';
  else if (!PROPERTY_TYPES.includes(data.propertyType)) {
    errors.propertyType = 'Please select a valid property type.';
  }

  if (!preferredLocation) errors.preferredLocation = 'Please enter your preferred location.';
  else if (preferredLocation.length < 2) {
    errors.preferredLocation = 'Location must be at least 2 characters.';
  }

  if (!data.budget) errors.budget = 'Please select a budget range.';
  else if (!BUDGET_OPTIONS.includes(data.budget)) errors.budget = 'Please select a valid budget range.';

  if (!message) errors.message = 'Please tell us what you are looking for.';
  else if (message.length > 2000) errors.message = 'Message is too long (max 2000 characters).';

  if (referrerName || referrerMobile) {
    if (!referrerName) errors.referrerName = 'Please add the referrer’s name (or leave both referral fields blank).';
    else if (referrerName.length < 2) errors.referrerName = 'Referrer name must be at least 2 characters.';
    if (!isKnownCountryCode(referrerCountry)) {
      errors.referrerCountry = 'Please select a valid country code for the referrer.';
    }
    if (!referrerMobile) errors.referrerMobile = 'Please add the referrer’s mobile number (or leave both referral fields blank).';
    else if (!isValidMobileForCountry(referrerMobile, referrerCountry)) {
      errors.referrerMobile = mobileErrorMessage(referrerCountry, true);
    }
  }

  return errors;
}

/* ── Reference / date helpers ───────────────────────────────── */

export function createEnquiryId(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SVR-${y}${m}${d}-${random}`;
}

export function formatEnquiryDate(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Kolkata',
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

/* ── WhatsApp messages ──────────────────────────────────────── */

export function buildCompanyWhatsAppMessage({ data, enquiryId, submittedAt, companyName }) {
  const customerMobile = formatMobile(data.mobile, data.mobileCountry);
  const referrerMobile = data.referrerMobile
    ? formatMobile(data.referrerMobile, data.referrerCountry)
    : 'Not provided';

  return [
    `*${companyName} — New Property Enquiry*`,
    `Ref: ${enquiryId}`,
    `Date: ${submittedAt}`,
    '',
    '*Customer Details*',
    `Name: ${data.fullName.trim()}`,
    `Mobile: ${customerMobile}`,
    `Email: ${data.email.trim()}`,
    '',
    '*Property Requirement*',
    `Type: ${data.propertyType}`,
    `Preferred location: ${data.preferredLocation.trim()}`,
    `Budget: ${data.budget}`,
    '',
    '*Enquiry Message*',
    data.message.trim(),
    '',
    '*Referral Details*',
    `Referrer: ${data.referrerName.trim() || 'Not provided'}`,
    `Referrer mobile: ${referrerMobile}`,
    '',
    'Please contact the customer and arrange a site visit.',
  ].join('\n');
}

export function buildCustomerWhatsAppMessage({ data, enquiryId, companyName, companyWhatsAppDisplay, companyEmail }) {
  const firstName = data.fullName.trim().split(/\s+/)[0] || 'there';

  return [
    `Hi ${firstName},`,
    '',
    `Thank you for your property enquiry with *${companyName}*.`,
    '',
    `Your enquiry reference is *${enquiryId}*.`,
    '',
    '*Your requirement*',
    `Property type: ${data.propertyType}`,
    `Preferred location: ${data.preferredLocation.trim()}`,
    `Budget: ${data.budget}`,
    '',
    'Our team will contact you shortly on this WhatsApp number. Keep this message for your records.',
    '',
    companyName,
    `${companyWhatsAppDisplay} · ${companyEmail}`,
  ].join('\n');
}

export function whatsappUrl(numberE164, message) {
  return `https://wa.me/${String(numberE164 || '').replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
}

/* ── Email params (escaped for safe HTML) ───────────────────── */

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildEmailParams({ data, enquiryId, submittedAt, company }) {
  const customerNormalized = normalizeMobile(data.mobile, data.mobileCountry);
  const customerMobile = formatMobile(data.mobile, data.mobileCountry);
  const referrerNormalized = data.referrerMobile
    ? normalizeMobile(data.referrerMobile, data.referrerCountry)
    : { e164: '', local: '' };
  const referrerMobile = data.referrerMobile
    ? formatMobile(data.referrerMobile, data.referrerCountry)
    : '';

  return {
    enquiry_id: escapeHtml(enquiryId),
    submitted_at: escapeHtml(submittedAt),
    company_name: escapeHtml(company.name),
    company_email: escapeHtml(company.email),
    company_whatsapp_display: escapeHtml(company.whatsappDisplay),
    company_whatsapp_url: company.whatsappUrl,
    customer_name: escapeHtml(data.fullName.trim()),
    customer_first_name: escapeHtml(data.fullName.trim().split(/\s+/)[0] || ''),
    customer_mobile: escapeHtml(customerMobile),
    customer_mobile_raw: escapeHtml(customerNormalized.local),
    customer_mobile_e164: escapeHtml(customerNormalized.e164),
    customer_country_code: escapeHtml(data.mobileCountry || DEFAULT_COUNTRY_CODE),
    customer_email: escapeHtml(data.email.trim()),
    property_type: escapeHtml(data.propertyType),
    preferred_location: escapeHtml(data.preferredLocation.trim()),
    budget: escapeHtml(data.budget),
    message: escapeHtml(data.message.trim()),
    message_html: escapeHtml(data.message.trim()).replace(/\n/g, '<br />'),
    referral_name: escapeHtml(data.referrerName.trim() || '—'),
    referral_mobile: escapeHtml(referrerMobile || '—'),
    referral_mobile_e164: escapeHtml(referrerNormalized.e164 || ''),
    has_referral: Boolean(data.referrerName.trim() || data.referrerMobile.trim()) ? 'Yes' : 'No',
  };
}

/* ── Duplicate protection ───────────────────────────────────── */

export function fingerprintEnquiry(data) {
  return JSON.stringify([
    String(data.fullName || '').trim().toLowerCase(),
    normalizeMobile(data.mobile, data.mobileCountry).e164,
    String(data.email || '').trim().toLowerCase(),
    data.propertyType,
    String(data.preferredLocation || '').trim().toLowerCase(),
    data.budget,
    String(data.message || '').trim().toLowerCase(),
    String(data.referrerName || '').trim().toLowerCase(),
    normalizeMobile(data.referrerMobile, data.referrerCountry).e164,
  ]);
}

export function findRecentDuplicate(data, windowMs = DUPLICATE_WINDOW_MS) {
  try {
    const raw = sessionStorage.getItem(LAST_ENQUIRY_KEY);
    if (!raw) return null;
    const last = JSON.parse(raw);
    if (!last || !last.at || !last.fingerprint) return null;
    if (Date.now() - last.at > windowMs) return null;
    if (last.fingerprint !== fingerprintEnquiry(data)) return null;
    return last;
  } catch {
    return null;
  }
}

export function rememberSubmission(data, enquiryId) {
  try {
    sessionStorage.setItem(LAST_ENQUIRY_KEY, JSON.stringify({
      fingerprint: fingerprintEnquiry(data),
      at: Date.now(),
      id: enquiryId,
    }));
  } catch {
    /* sessionStorage can be unavailable in private mode — submission still works */
  }
}

/* ── Local backup (so an enquiry is never lost) ─────────────── */

export function getStoredEnquiries() {
  try {
    const raw = localStorage.getItem(ENQUIRY_STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveEnquiry(record) {
  try {
    const list = getStoredEnquiries();
    list.unshift(record);
    localStorage.setItem(ENQUIRY_STORAGE_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    /* storage full/blocked — the current submission still continues */
  }
}

export function updateStoredEnquiry(id, patch) {
  try {
    const list = getStoredEnquiries();
    const index = list.findIndex(item => item.id === id);
    if (index === -1) return;
    list[index] = { ...list[index], ...patch };
    localStorage.setItem(ENQUIRY_STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* ignore storage errors */
  }
}
