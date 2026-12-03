# Appstrato website

The Appstrato services site (appstrato.com), built with [Astro](https://astro.build) as a static site.
It is separate from the 365SAMPulse app, which stays at sampulse365.com and is linked from `/technology`.

## Commands

```bash
npm install
npm run dev       # local site with live reload
npm run build     # content check, then static build into dist/
npm run preview   # serve dist/ locally
```

## Where things live

| What | Where |
|---|---|
| Pages (one file per URL) | `src/pages/*.astro` -> `/`, `/fractional`, `/agents`, `/use-cases`, `/who`, `/about`, `/technology`, `/contact` |
| Header, nav, closing call to action, footer | `src/layouts/Base.astro` |
| Agents (16; add `"draft": true` to hide one until approved) | `src/content/en/agents.json` |
| Use cases (17) | `src/content/en/use-cases.json` |
| Interface strings (nav, footer, form, filters) | `src/i18n/en.json` |
| Links and contact details (Bookings, email, Marketplace, LinkedIn) | `src/config.ts` |
| Styles (lifted from the prototype) | `src/styles/global.css` |
| Steven's original handover pack | `docs/handover/` (reference only) |

## Rules

- The product is **365SAMPulse**. `npm run build` fails if the reversed spelling appears in `src/`.
- Every agent named in a use case must exist in `agents.json` (checked at build).
- Design: red `#FF4A1C`, black `#111111`, panel `#F3F1EF`; text on red is black; square corners, no shadows.
- Fonts are self-hosted (fontsource), no Google Fonts call.
- Spell out abbreviations on first use on each page.
- French and German are planned: add the locale in `astro.config.mjs`, then `src/i18n/<locale>.json`,
  `src/content/<locale>/` and `src/pages/<locale>/`.

## Contact form

The form posts to `/api/contact` (`api/src/functions/contact.js`), an Azure Static Web Apps managed function.
It emails contact@appstrato.com, copied to steven.davison@appstrato.com, through Azure Communication Services (ACS)
Email, the same service the 365SAMPulse app uses. Spam protection: a hidden field and a minimum fill time.

Set these in the Static Web App's environment variables (never in code):
`ACS_CONNECTION_STRING`, `ACS_SENDER_EMAIL`, and optionally `CONTACT_TO`, `CONTACT_CC`.
With `npm run dev` the form shows its "could not be sent" message, because the function only runs on Azure
or under the Static Web Apps CLI (`swa start`).

## Before go-live (see docs/handover/CHECKLIST.md)

- Steven to review the privacy notice draft (`src/pages/privacy.astro`)
- Official Microsoft badges (partner and Azure Marketplace); one-colour client and partner logos
- ACS settings above, then send a test enquiry from the live site
- Analytics, if wanted: then add a cookie banner and update the privacy notice
- Hosting: Azure Static Web Apps (app location `/`, API location `api`, output `dist`).
  Verify the lockfile with `npm ci` on Linux before CI.
