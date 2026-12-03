# Appstrato website: build handover

Hi Therese. This pack has everything you need to build the new Appstrato services website. The design and copy are signed off by Steven, apart from the items in `CHECKLIST.md`.

**Live prototype:** https://claude.ai/artifact/K9YkyDFYrHNRbG713FsQuA (Steven can share access). A local copy is in `prototype/index.html`. Open it in any browser.

---

## 1. What this site is

Appstrato is going back to a **services-led** business. The website positions Appstrato as a fractional SAM (Software Asset Management), ITAM (IT Asset Management) and FinOps (cloud financial management) practice. It is built around three ideas:

1. **Fractional specialists.** Steven leads. The senior team is described as "senior associates" and is not named yet.
2. **AI agents.** These are template agents that sit on the client's side and pull in data from their existing tools. Clients buy them on a perpetual licence with a maintenance fee.
3. **Technology.** SAMPulse365 is the flagship product and sits under the **Technology** tab, which bolts on to the services site.

Audiences: organisations, outsourcers, IT resellers, and (lightly) private equity operating partners.

Tone: confident, plain-spoken and **friendly to the sector**. Don't knock resellers, outsourcers or in-house ITAM teams anywhere.

## 2. What's in the pack

| Folder | What it is | How to use it |
|---|---|---|
| `prototype/index.html` | The full working prototype in one file | The reference for layout, spacing and behaviour. Not production code. |
| `content/01–09 *.md` | All the page copy, one file per page, plus the shared call to action and footer | The source of truth for the words. Load into your CMS (content management system) or templates. |
| `content/use-cases.json` | 17 use cases: area, title, gotchas, service, agent and technology | A content collection. Drives the filterable Use cases page. |
| `content/agents.json` | 12 agents: name, what it does, data it uses, outcome | A content collection. Drives the Agents list. |
| `design/tokens.json` | Colours, fonts, type scale, layout rules | Lock these into the theme. |
| `design/styles-reference.css` | The full prototype stylesheet | Lift the CSS variables and component styles. |
| `screenshots/` | Every page at desktop (1440px) and mobile (390px) widths | Visual reference. **These were rendered without the web fonts loaded**, so the fallback font shows. Open the prototype for the true look. |
| `CHECKLIST.md` | Items to resolve before go-live | Work through it with Steven. |

## 3. Site map

| Page | Suggested URL | Key components |
|---|---|---|
| Home | `/` | Hero headline and hero chart (SVG engagement curve), clients and partners strip, credentials row, comparison table, three-layer model, four-stop route, three audience cards |
| Fractional services | `/fractional-services` | Four role cards with day rates, outsourcing band, three fixed-fee offers, "Twenty years of automation" timeline |
| AI agents | `/ai-agents` | Intro, data flow diagram (sources → agents → reports), three commercial cards (licence, support, data), agent list, "How we build" route, "Beyond ITAM" |
| Use cases | `/use-cases` | Filter chips by area, free-text search, use-case rows (gotchas plus how we help) |
| Who we help | `/who-we-help` | "Why this model" intro, three audience cards, private equity band |
| About | `/about` | Founder intro and quote, career timeline, standards, clients and partners, team, why fractional |
| Technology | `/technology/sampulse365` | Flagship hero with sample dashboard, six capability cards, MSP (managed service provider) and CSP (Cloud Solution Provider) band, pricing |
| Contact | `/contact` | Enquiry form and "Also find us on" |

**Shared on every page:** sticky top navigation (Technology tab shaded slightly to show it's the product section), the red closing call-to-action band, and the dark footer.

The prototype uses hash routing (`#home`, `#agents` and so on) because it's a single file. Use real routes in the build.

## 4. Design rules: please don't change these

- **Colours:** red `#FF4A1C`, black `#111111`, white, and the grey panel `#F3F1EF`. Text on red is always black.
- **Fonts:** Sofia Sans Condensed 800 for headings and Instrument Sans for body text, both from Google Fonts.
- **Square corners and no drop shadows.** The flat, bold, print-like feel is deliberate. It echoes Steven's original FAST red and black.
- **Dark mode:** the prototype supports it. Keep it if your stack makes it easy, otherwise light only is fine.
- **Accessibility:** 44px minimum touch targets, a visible red focus outline, and body text no smaller than 16px.
- **Abbreviations:** spell them out on first use on each page, with a short plain-English explanation (for example, "MACC (Microsoft Azure Consumption Commitment)"). Please keep to this as copy changes.

## 5. Components that need build work

1. **Hero chart (Home).** An SVG drawn from two data arrays (`days` and `auto` in the prototype script). It redraws on resize and uses shorter labels below 520px. You could also export it as a static SVG for each breakpoint. It must keep the caption "Illustrative engagement shape".
2. **Use case filter and search.** The chips come from the unique `area` values in `use-cases.json`. Search matches any text in a use case. Show the count ("x of 17 use cases") and an empty state with a link to Contact.
3. **Agents list.** Rendered from `agents.json`.
4. **Data flow diagram (AI agents).** Three columns with arrows on desktop, stacked with the arrows rotated on mobile.
5. **Sample dashboard (Technology).** Static sample figures, clearly labelled "Sample data for illustration." You could swap in a real SAMPulse365 screenshot later.
6. **Contact form.** Not wired up. Connect it to the Appstrato inbox or CRM (customer relationship management system), add spam protection, and show a success state.
7. **Clients and partners strip.** Currently set in text. Replace with **one-colour logos** once permission is confirmed (see the checklist).

## 6. Content model (if you're using a CMS)

- **Pages:** title, intro text, sections (rich text).
- **Use case:** area (select), title, gotchas (list), service, agents, technology.
- **Agent:** name, what it does, data it uses, outcome.
- **Service or role:** name, tag, day rate, summary, bullet points.
- **Client logo and partner logo:** name, logo file, show on site (yes or no).

That way Steven can edit the words and add use cases or agents without touching the design.

## 7. SEO (search engine optimisation) starter

| Page | Title tag | Meta description |
|---|---|---|
| Home | Appstrato: Fractional ITAM, SAM and FinOps with AI agents | Senior IT asset management leadership a few days a month, with AI agents doing the routine work. For organisations, outsourcers and IT resellers. |
| Fractional | Fractional Head of ITAM and SAM services: Appstrato | Fractional ITAM strategy, service and technology leads from £800 a day. Set up, transition and govern ITAM without a full-time team. |
| AI agents | AI agents for IT asset management: Appstrato | Template AI agents that clean, normalise and report on your ITAM data from Intune, ServiceNow, Flexera and Snow. No data leaves your site. |
| Use cases | Where ITAM goes wrong: Appstrato use cases | Common SAM, ITAM, Microsoft, AI and audit mistakes, and how to fix them. |
| Who we help | Who we help: organisations, outsourcers and resellers | How Appstrato works alongside ITAM teams, outsourcers and IT resellers. |
| About | About Steven and Appstrato | 25+ years in SAM and ITAM. ITIL SAM co-author, ISO 19770-1 contributor, FinOps Foundation-certified tool designer. |
| Technology | SAMPulse365: Microsoft commercial management for the AI era | See where your Microsoft 365, Copilot and Azure AI spend goes within minutes. Listed on the Azure Marketplace. |
| Contact | Contact Appstrato | Book a 30-minute conversation with Steven. |
