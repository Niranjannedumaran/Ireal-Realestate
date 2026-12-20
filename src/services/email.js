/**
 * EmailJS delivery helpers (free tier friendly).
 *
 * EmailJS is called directly from the browser with the PUBLIC key only.
 * The private key / SMTP password is never used on the website and must never
 * be added to this repo. See docs/ENQUIRY-SETUP.md for the dashboard setup.
 */
import emailjs from '@emailjs/browser';
import { ENQUIRY_CONFIG } from '../data/enquiryConfig';

function describeError(error) {
  if (!error) return 'Unknown email error.';
  const status = error.status ? `Error ${error.status}: ` : '';
  const text = error.text || error.message || String(error);
  if (status.includes('412')) return 'EmailJS rejected the request (412). Check the public key and that the service is connected.';
  if (status.includes('429')) return 'EmailJS rate limit reached. Please try again in a little while.';
  if (status.includes('400')) return `EmailJS could not send the email (400). Check the template ID and variables. ${text}`;
  return `${status}${text}`.trim();
}

async function sendTemplate(templateId, params) {
  const { serviceId, publicKey } = ENQUIRY_CONFIG.emailjs;

  if (!serviceId || !publicKey || !templateId) {
    return {
      ok: false,
      skipped: true,
      error: 'EmailJS is not configured yet — add the VITE_EMAILJS_* environment variables.',
    };
  }

  try {
    const response = await emailjs.send(serviceId, templateId, params, { publicKey });
    return { ok: true, status: response?.status ?? 200 };
  } catch (error) {
    return { ok: false, skipped: false, error: describeError(error) };
  }
}

/** Step 4 of the flow — notify the company inbox. */
export function sendCompanyNotification(params) {
  return sendTemplate(ENQUIRY_CONFIG.emailjs.companyTemplateId, params);
}

/** Step 5 of the flow — acknowledge the customer. */
export function sendCustomerConfirmation(params) {
  return sendTemplate(ENQUIRY_CONFIG.emailjs.customerTemplateId, params);
}
