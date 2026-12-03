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
| Agents (16, of which 4 `draft: true`, hidden until Steven approves) | `src/content/en/agents.json` |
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

## Before go-live (see docs/handover/CHECKLIST.md)

- Contact form wiring + spam protection (currently shows "not connected yet")
- LinkedIn URLs, company number, registered address, privacy policy, cookie notice
- One-colour client and partner logos, official Microsoft badges
- Analytics
- Hosting: Azure Static Web Apps. Verify the lockfile with `npm ci` on Linux before CI.
