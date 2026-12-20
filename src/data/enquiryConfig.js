/**
 * Enquiry / notification configuration.
 *
 * All secret-ish values come from Vite environment variables (see .env.example).
 * Nothing is hard-coded here, so the repository stays safe to publish.
 *
 * Where to change the company email:
 *   - Vercel → Project → Settings → Environment Variables → VITE_COMPANY_EMAIL
 *   - or src/data/config.js → businessEmail (used as the default fallback)
 *
 * Where to change the company WhatsApp number:
 *   - src/data/config.js → whatsappNumber (single source of truth for the whole site)
 */
import { CONFIG } from './config';

const env = import.meta.env || {};

function clean(value) {
  return String(value || '').trim();
}

export const ENQUIRY_CONFIG = {
  companyEmail: clean(env.VITE_COMPANY_EMAIL) || CONFIG.businessEmail,
  emailjs: {
    serviceId: clean(env.VITE_EMAILJS_SERVICE_ID),
    companyTemplateId: clean(env.VITE_EMAILJS_COMPANY_TEMPLATE_ID),
    customerTemplateId: clean(env.VITE_EMAILJS_CUSTOMER_TEMPLATE_ID),
    publicKey: clean(env.VITE_EMAILJS_PUBLIC_KEY),
  },
};

/**
 * Tells the UI which email channels are ready.
 * A missing template simply marks that one channel "not configured" —
 * the enquiry is still saved and WhatsApp still opens.
 */
export function getEmailChannelStatus() {
  const { serviceId, companyTemplateId, customerTemplateId, publicKey } = ENQUIRY_CONFIG.emailjs;
  const baseReady = Boolean(serviceId && publicKey);
  return {
    baseReady,
    companyReady: baseReady && Boolean(companyTemplateId),
    customerReady: baseReady && Boolean(customerTemplateId),
  };
}
