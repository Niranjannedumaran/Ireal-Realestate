# Property Enquiry & Referral Notification System — Setup Guide

This guide explains the enquiry system that is now built into the SVR IREAL CITY React website, how to switch on the free EmailJS emails, how to run it locally, and how to deploy it on Vercel's free plan.

---

## 1. What was built

The existing "Send a Direct Inquiry" form in the **Contact** section is now a full **Property Enquiry form**. A shareable standalone page is also available at **`/enquiry`**, and the footer links to it.

### Submission flow

1. Visitor fills the form once (customer, property and optional referral details).
2. Visitor presses **Submit Enquiry**.
3. All fields are validated in the browser (required fields except the optional referral pair, strict email format, mobile fields accept digits only — exactly 10 digits for India starting 6–9, 6–15 digits for other country codes, referral pair validation).
4. The enquiry is saved to browser storage first, so it is **never lost** if email fails.
5. A WhatsApp tab to the company opens instantly with a professionally formatted enquiry message.
6. Two emails are sent through EmailJS in parallel:
   - Company notification → `NEW PROPERTY ENQUIRY - [Customer Name]`
   - Customer acknowledgement → `Your Property Enquiry Has Been Received`
7. A confirmation panel shows the enquiry reference, the status of **each channel separately**, a WhatsApp link to the company (in case the pop-up was blocked), and a separate WhatsApp confirmation link addressed to the customer's own number.
8. If one or both emails fail, the visitor sees exactly which channel failed and can press **Retry email notifications**. The enquiry stays saved and the WhatsApp message is still ready.

> **Important:** WhatsApp is used through official **Click-to-Chat** (`wa.me`) links. Messages are **never** sent automatically by the website — the visitor (and later the team) presses **Send** inside WhatsApp. The UI never claims automatic WhatsApp delivery.

### Files created

| File | Purpose |
|---|---|
| `src/utils/enquiry.js` | Pure helpers: validation, mobile normalisation/formatting with country codes, enquiry ID + date, WhatsApp message builders, EmailJS parameter builder with HTML escaping, duplicate detection, localStorage backup. |
| `src/data/enquiryConfig.js` | Reads `VITE_*` environment variables and reports which email channels are configured. Company email falls back to `CONFIG.businessEmail`. |
| `src/services/email.js` | EmailJS wrapper (`sendCompanyNotification`, `sendCustomerConfirmation`) using only the public key. Never blocks the form: every send resolves to `{ ok, skipped, error }`. |
| `src/components/EnquiryForm.jsx` | The complete accessible form, loading state, error summary, per-field errors, duplicate guard, success/status panel, retry button, "Submit another enquiry". |
| `src/pages/EnquiryPage.jsx` | Standalone `/enquiry` page (also supports `?ref=Name&refMobile=91XXXXXXXXXX` to prefill the referral fields). |
| `docs/email-templates/company-notification.html` | Ready-to-paste responsive HTML template for the company email. |
| `docs/email-templates/customer-confirmation.html` | Ready-to-paste responsive HTML template for the customer email. |
| `docs/ENQUIRY-SETUP.md` | This guide. |
| `.env.example` | Template for local environment variables (safe to commit; contains no real credentials). |

### Files modified

| File | Change |
|---|---|
| `src/components/Contact.jsx` | Left column (contact cards, WhatsApp, chairman) unchanged. Right-column form replaced with `<EnquiryForm />`. |
| `src/App.jsx` | Added the `/enquiry` route. |
| `src/components/Footer.jsx` | Added a "Property Enquiry" link to the footer navigation only. Desktop/mobile navbars are unchanged. |
| `src/data/config.js` | **Not modified** — it remains the single source of truth for the company WhatsApp number. |
| `package.json` / `package-lock.json` | Added `@emailjs/browser` (free, MIT-licensed SDK). |
| `.gitignore` | Ignores `.env` and `.env.*` (except `.env.example`) so credentials are never committed. |
| `public/sitemap.xml` | Added `/enquiry`. |

---

## 2. Where to enter the company email address

- **Recommended (per deployment):** Vercel → your project → **Settings → Environment Variables** → `VITE_COMPANY_EMAIL` = `contact@svrirealcity.com` (then redeploy).
- **Local development:** put `VITE_COMPANY_EMAIL=contact@svrirealcity.com` in `.env`.
- **Fallback in code:** `src/data/config.js` → `businessEmail`. If `VITE_COMPANY_EMAIL` is empty, this address is used.

To change the company inbox in one place, update `businessEmail` in `src/data/config.js`.

---

## 3. Where to enter the company WhatsApp number

- File: **`src/data/config.js`**

```js
whatsappNumber: '919342044778',     // country code + number, digits only, no + or spaces
whatsappDisplay: '+91 93420 44778', // how it appears on the site
secondaryWhatsappNumber: '919840169572', // alternate WhatsApp contact shown in Contact + Footer
secondaryWhatsappDisplay: '+91 98401 69572',
instagramHandle: 'svrirealcity_1000',
instagramUrl: 'https://www.instagram.com/svrirealcity_1000/',
```

This single value is used everywhere: WhatsApp buttons, floating button, enquiry message, and the customer WhatsApp confirmation link.

---

## 4. EmailJS setup (free plan)

EmailJS lets a static site send email without its own backend. The free plan supports **2 templates** — exactly what this feature needs.

### Step A — Create the account

1. Go to <https://dashboard.emailjs.com/sign-up> and create a free account.
2. Verify your email address.

### Step B — Connect an email service

1. In the dashboard open **Email Services → Add New Service**.
2. Choose **Gmail** (or your own SMTP/email provider).
3. Connect the account that should receive/send the notifications (e.g. `contact@svrirealcity.com`). If you use Gmail, EmailJS walks you through Google sign-in; using an app password with SMTP is also possible.
4. Copy the **Service ID** (looks like `service_xxxxxxx`).

### Step C — Get your Public Key

1. Open **Account → General** (or **Account → API Keys** depending on dashboard version).
2. Copy the **Public Key** (looks like `AbCdEfGhIjKlMnOp`).
3. **Never copy or use the Private Key** on the website. The site only needs the Public Key.

### Step D — Create the two email templates

1. Open **Email Templates → Create New Template**.
2. **Template 1 — Company notification**
   - Name it e.g. `Company - New Property Enquiry`.
   - **To Email:** `{{to_email}}` (this is filled with the company email by the site).
   - **Subject:** `NEW PROPERTY ENQUIRY - {{customer_name}}`
   - **Content:** open `docs/email-templates/company-notification.html`, copy the whole file, and paste it into the **HTML** body editor (use the code/HTML view, not the visual editor, so the markup is preserved). Save.
   - Copy the **Template ID** (looks like `template_xxxxxxx`).
3. **Template 2 — Customer acknowledgement**
   - Name it e.g. `Customer - Enquiry Received`.
   - **To Email:** `{{to_email}}` (the site fills this with the customer's email address).
   - **Subject:** `Your Property Enquiry Has Been Received`
   - **Content:** paste `docs/email-templates/customer-confirmation.html` into the **HTML** body editor. Save.
   - Copy the **Template ID**.

> If your dashboard shows a "Reply To" field for the customer template, set it to `{{company_email}}`. For the company template you can set Reply To to `{{customer_email}}` so the team can reply directly to the visitor.

### Step E — Template variables reference

The site sends these variables to both templates. Every one of them is already available — just keep the names exactly as written (EmailJS also supports `{{name}}` shorthand; the templates use the full names below).

| Variable | Example | Notes |
|---|---|---|
| `to_email` | `contact@svrirealcity.com` (company) / customer email | Recipient for that template. Must be used in the template's **To Email** field. |
| `enquiry_id` | `SVR-20261221-AB12` | Reference number. |
| `submitted_at` | `21 Dec 2026, 5:42 pm` | Formatted in India time. |
| `company_name` | `SVR IREAL CITY` | |
| `company_email` | `contact@svrirealcity.com` | |
| `company_whatsapp_display` | `+91 93420 44778` | |
| `company_whatsapp_url` | `https://wa.me/919342044778?text=...` | Opens WhatsApp chat with the company. |
| `customer_name` | `Ramesh Kumar` | |
| `customer_first_name` | `Ramesh` | |
| `customer_mobile` | `+91 98765 43210` | Formatted with the selected country code (`+91`, `+971`, `+44`, …). |
| `customer_mobile_raw` | `9876543210` | Local digits without country code. |
| `customer_mobile_e164` | `919876543210` | Country code + local digits, no `+` (used in `tel:+{{customer_mobile_e164}}`). |
| `customer_country_code` | `+91` | Selected dialling code. |
| `customer_email` | `ramesh@example.com` | |
| `property_type` | `Residential Plot` | One of the dropdown values. |
| `preferred_location` | `Chrompet` | |
| `budget` | `₹20 – ₹50 Lakhs` | One of the dropdown values. |
| `message` | plain-text message | HTML-escaped. |
| `message_html` | message with `<br />` line breaks | Safe HTML, use in the body. |
| `referral_name` | `Suresh R.` or `—` | |
| `referral_mobile` | `+91 98765 43210` or `—` | |
| `referral_mobile_e164` | `919876543210` or empty | For `tel:` / WhatsApp links. |
| `has_referral` | `Yes` or `No` | |

### Step F — Add the credentials to the website

Create a file named **`.env`** in the project root (next to `package.json`):

```env
VITE_COMPANY_EMAIL=contact@svrirealcity.com
VITE_EMAILJS_PUBLIC_KEY=your_public_key
VITE_EMAILJS_SERVICE_ID=service_xxxxxxx
VITE_EMAILJS_COMPANY_TEMPLATE_ID=template_xxxxxxx
VITE_EMAILJS_CUSTOMER_TEMPLATE_ID=template_xxxxxxx
```

Restart `npm run dev` (or `npm run build` / `npm run preview`) after changing `.env` — Vite reads these values at build time.

`.env` is git-ignored. `.env.example` is the safe template you can commit. On Vercel, add the same five variables in **Project → Settings → Environment Variables** for the Production (and Preview if desired) environment, then redeploy.

> Vite only exposes variables that start with `VITE_`. Everything here is intentionally safe for browser use (the EmailJS Public Key is designed to be public). Never put the EmailJS **Private Key**, SMTP passwords or API secrets in `VITE_*` variables.

### Step G — (Recommended) Restrict origins in EmailJS

In the EmailJS dashboard, set the allowed origin(s) to `https://svrirealcity.com` (and `http://localhost:5173` / `http://127.0.0.1:4173` while testing) if your dashboard version offers origin restrictions. This reduces abuse of the public key. This is optional on the free tier.

---

## 5. Behaviour when EmailJS is not configured

The site is fully functional even before credentials are added:

- The form still validates and saves every enquiry in the visitor's browser.
- WhatsApp still opens with the pre-filled message.
- The form shows a small note that email notifications are not configured.
- The confirmation panel marks email channels as **Not configured** and shows the WhatsApp option clearly.

Once the environment variables are present and the site is rebuilt, both emails start sending automatically.

---

## 6. Duplicate protection and data storage

- **Double-click / double-submit:** blocked by an in-flight guard and a disabled button while sending.
- **Accidental resubmission:** the exact same enquiry (same name, mobile, email, property details, message and referral) is blocked for **2 minutes** using a fingerprint stored in `sessionStorage`. The visitor sees the previous reference number.
- **Local backup:** every enquiry is saved in the visitor's `localStorage` under `svr_enquiries_v1` (last 50 enquiries). This is a convenience backup in the visitor's own browser — it is **not** a shared server database. The company receives enquiries by email (and WhatsApp once the visitor presses Send).
- **No backend or paid database is required.** If you later want a central database or an admin dashboard, that would need a separate backend (e.g. a free serverless function + database) — it is intentionally not part of this lightweight build.

---

## 7. Testing procedure

Run locally:

```bash
npm install
npm run dev
# open the printed URL; or build + preview:
npm run build
npm run preview
```

Open `http://localhost:5173/#contact` (or the preview URL `/#contact`) and also `http://localhost:5173/enquiry`.

### Check 1 — Validation

1. Press **Submit Enquiry** with everything empty → an error summary appears, all required fields are highlighted with messages, and focus moves to the first invalid field. Every field is required except the two referral fields.
2. Enter `abc`, `a@b`, `a@b.c`, `a@b.123` or `a..b@x.com` as email → "Enter a valid email address." A proper address like `ramesh.kumar@gmail.com` is accepted.
3. Mobile fields accept **digits only** (letters and symbols are ignored as you type). With country code `+91`, the field stops at **10 digits**: `12345`, `98765` or `5876543210` (starts with 5) → rejected; `9876543210` → accepted. Switch the dropdown to another country code (e.g. `+971`, `+44`) → up to 15 digits, and the WhatsApp confirmation number, email mobile and Call link use that country code. Switching back to `+91` trims the field to 10 digits.
4. Enter only a referrer name (no referrer mobile) or only a referrer mobile → the missing pair is flagged. Leave both blank → allowed.
5. Fix everything → errors disappear as you type / leave fields.

### Check 2 — Successful submission (with EmailJS configured)

Use your own email as the customer email so you can see both messages.

1. Fill all fields and press **Submit Enquiry**.
2. The button changes to **Sending your enquiry…** with a spinner.
3. A new WhatsApp tab opens with the company number `+91 93420 44778` and the full enquiry message. **Press Send in WhatsApp** (or close the tab to skip in testing).
4. Check the company inbox (`VITE_COMPANY_EMAIL`) → email subject `NEW PROPERTY ENQUIRY - <Customer Name>`, HTML layout intact, referral section reads "—" / "No" when not provided.
5. Check the customer inbox → subject `Your Property Enquiry Has Been Received`, summary and message correct.
6. Back on the site, the confirmation panel shows reference ID, each channel as **Sent**, and two buttons:
   - **Open WhatsApp to our team** (reopens the company chat)
   - **WhatsApp confirmation to yourself** (opens a pre-filled chat addressed to the customer's own number — press Send there to save a copy)
7. Click **Submit another enquiry** → the form returns, empty and ready.

### Check 3 — Duplicate protection

1. Submit an enquiry.
2. Click **Submit another enquiry**, enter exactly the same details, and submit within 2 minutes → a red message says the enquiry was already submitted and shows the reference number; no second email is sent.
3. Change the message (or wait > 2 minutes) → submission is allowed.

### Check 4 — Failure handling

1. Temporarily set a wrong `VITE_EMAILJS_COMPANY_TEMPLATE_ID` or turn off the email service, rebuild, and submit.
2. The WhatsApp tab still opens, the enquiry is still saved, the confirmation panel shows the company email as **Failed** with the reason, and a **Retry email notifications** button appears.
3. Fix the setting and press **Retry** → status changes to **Sent**.
4. To test pop-up blocking: in Chrome, block pop-ups for the site (Settings → Privacy → Site settings → Pop-ups) and submit → the confirmation panel shows **Tab blocked** and the manual WhatsApp button still works.

### Check 5 — No credentials

1. Remove/blank the `.env` variables and rebuild.
2. Submit → emails show **Not configured**, WhatsApp still opens, and the form explains how to enable emails.

### Check 6 — Responsive & content

- Check at mobile (~375px), tablet (~768px) and desktop (~1440px): fields stack cleanly, no horizontal scroll, labels stay readable.
- Keyboard-only: Tab through every field, submit with Enter, verify focus moves to the error summary/first invalid field and then to the confirmation panel.
- The homepage Contact section and `/enquiry` page both show the form; the existing desktop and mobile navigation are unchanged.
- Footer link **Property Enquiry** opens `/enquiry`; optional query prefill works: `/enquiry?ref=Suresh%20R.&refMobile=9876543210`.

---

## 8. Vercel deployment (free Hobby plan)

The project already includes `vercel.json` with an SPA rewrite so routes like `/projects/…`, `/locations/…` and `/enquiry` work on refresh.

1. Push the code to GitHub (`main`).
2. Go to <https://vercel.com> → **Add New… → Project** → import the repository `Niranjannedumaran/Ireal-Realestate`.
3. Framework preset: **Vite** (auto-detected).
   - Build command: `npm run build`
   - Output directory: `dist`
4. Before deploying, open **Environment Variables** and add:
   - `VITE_COMPANY_EMAIL`
   - `VITE_EMAILJS_PUBLIC_KEY`
   - `VITE_EMAILJS_SERVICE_ID`
   - `VITE_EMAILJS_COMPANY_TEMPLATE_ID`
   - `VITE_EMAILJS_CUSTOMER_TEMPLATE_ID`
5. Click **Deploy**.
6. After deployment, add the Vercel domain (e.g. `https://svrirealcity.com`) to your EmailJS allowed origins if you enabled origin restrictions.
7. For a custom domain: Vercel → Project → **Settings → Domains** → add `svrirealcity.com` and `www.svrirealcity.com`, then update DNS records as instructed by Vercel.
8. Any later push to `main` redeploys automatically. If you add/change environment variables, press **Redeploy** so the new values are compiled into the static site.

> `public/videos/` contains the project videos (several MB each). They are served as static files by Vercel and are not counted in the build function. Vercel Hobby has a **100 GB/month** data transfer allowance, which is normally plenty for a small brochure site; very popular videos can consume it faster.

---

## 9. Free-tier limits, paid features and limitations

| Service | Free tier | Paid upgrade | Needed for this feature? |
|---|---|---|---|
| **EmailJS** | **200 email requests/month**, **2 templates**, 50 KB request size, limited contact history | Personal $9/mo: 2,000 requests/mo, 6 templates, etc. | Yes — free tier is enough for 2 templates and a small enquiry volume (each enquiry = 2 email requests, so ~100 enquiries/month). |
| **Vercel Hobby** | Free static hosting, HTTPS, automatic deploys, 100 GB bandwidth/month | Pro $20/user/mo for team features | No — Hobby is enough. |
| **GitHub** | Free public/private repositories | Paid plans for advanced features | No. |
| **WhatsApp Click-to-Chat (`wa.me`)** | Free — opens a chat with pre-filled text | **WhatsApp Business Platform / Cloud API** is a separate paid/metered service for automated messaging | No — we intentionally use free Click-to-Chat; messages are sent manually by pressing Send. |
| **EmailJS Private Key / premium features** | Not used | — | No. |

### Honest limitations

- **WhatsApp is not automatic.** The website opens a pre-filled chat; the customer must press Send, and the company must press Send on replies. The site never claims otherwise.
- **Emails are sent from the browser** using EmailJS's public key. The Public Key is visible in the built bundle by design; the Private Key is never used. For extra protection, configure allowed origins in EmailJS and monitor usage in the EmailJS dashboard. If someone abuses the key, rotate it in EmailJS and update the Vercel environment variable.
- **EmailJS free quota is 200 requests/month** (~100 enquiries, 2 emails each). Watch usage in the EmailJS dashboard; upgrades are optional and paid.
- **No server-side database.** Enquiries are backed up only in the visitor's browser and delivered by email/WhatsApp. If both emails fail and the visitor ignores the WhatsApp option, the company will not receive it.
- **Pop-up blockers.** Since the WhatsApp tab opens when the visitor clicks Submit (so browsers allow it), a strict pop-up blocker may still prevent it; in that case the confirmation panel always provides a direct WhatsApp button.
- **Spam/bots.** Because it is a serverless client-side form, it relies on validation and EmailJS rate limits. For heavy spam, consider adding a CAPTCHA (not included to keep the form simple and free) or a serverless backend with rate limiting.
- **Email deliverability.** With a free EmailJS account, recipients are limited to the connected email service/verified addresses as per EmailJS rules; use a properly connected company mailbox so the customer confirmation emails land in inboxes rather than spam.
- **Bulk emailing / marketing automation is not included** — only the two transactional notifications described above.

---

## 10. Quick troubleshooting

| Symptom | Likely cause / fix |
|---|---|
| Emails show **Not configured** | `.env` missing/incomplete or you did not rebuild/restart after adding variables. On Vercel, add variables and redeploy. |
| EmailJS error **412** | Wrong `VITE_EMAILJS_PUBLIC_KEY`, or the email service is disconnected in EmailJS. |
| EmailJS error **400** | Wrong template ID or a template variable mismatch. Re-copy the template IDs and make sure **To Email** is `{{to_email}}`. |
| EmailJS error **429** | Free-tier rate limit reached. Wait and try again, or upgrade EmailJS. |
| Company email not arriving | Check spam, confirm the EmailJS service account is the intended sender, and confirm **To Email** in the template is `{{to_email}}` and `VITE_COMPANY_EMAIL` is set. |
| WhatsApp tab did not open | Browser pop-up blocker — use the WhatsApp button shown in the confirmation panel. |
| WhatsApp opens but no message text | Some desktop WhatsApp clients ignore pre-filled text; the message still appears on `wa.me` in the mobile/browser flow and can be copied from the confirmation panel. |
| Enquiry says "already submitted" | Duplicate guard triggered for identical details within 2 minutes. Change a field or wait; or click **Submit another enquiry** and modify the message. |
| Form styling looks broken after deploy | Hard-refresh (`Ctrl+Shift+R`) to clear an old cached bundle. |
