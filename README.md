# Opportunity — oppertunity.xyz

A bilingual (**Hindi** `/hi` + **English** `/en`) government information portal inspired by Sarkari Result's category-board UX, built with **Next.js 16 (App Router)**, **Tailwind CSS 4**, and **TypeScript**.

**Every live update comes directly from official sources — never scraped or copied from `sarkariresult.com`.**

## Features

- **6 familiar categories:** Jobs (`/jobs`), Results (`/results`), Admit Cards (`/admit-cards`), Schemes (`/schemes`), Exams (`/exams`), Notifications (`/notifications`).
- **Sarkari 4-column board** on the homepage (Latest Jobs | Results | Admit Cards | Schemes), plus Exams & Notifications boards.
- **Automatic data ingestion** (`scripts/ingest.mjs`) from 8 verified official feeds + Google Trends India:
  - UPSC Active Examinations (`upsc.gov.in`)
  - UPSC Recruitment Results (`upsc.gov.in`)
  - NTA Latest Notices & PDFs (`nta.ac.in`)
  - IBPS Official Recruitment / CRP updates (`ibps.in`)
  - SBI Careers Current Openings (`sbi.co.in`)
  - SBI Recruitment Results Archive (`sbi.co.in`)
  - PIB Press Releases — English (`pib.gov.in`, `reg=3&lang=1`)
  - PIB Press Releases — Hindi (`pib.gov.in`, `reg=48&lang=2`)
  - Google Trends India RSS (`trends.google.com`) — used **only** for trend discovery and trending widget, never as a factual source.
- **Outage protection:** if a source fails or times out during a run, its previously verified items are preserved so categories never go blank.
- **18 curated evergreen official guides** (PM-KISAN, Ayushman Bharat PM-JAY, PMAY, PM Ujjwala, Atal Pension, MUDRA, NSP Scholarships, e-Shram, MGNREGA, PM Surya Ghar, PM Vishwakarma, PMJDY, myScheme, Sukanya Samriddhi, UPSC/NTA/IBPS/NCS official how-to guides) clearly badged as **Official Guide** and separated from live listings.
- **Instant search** (⌘K / Ctrl+K modal, hero live-suggestion dropdown, `/[lang]/search` page, and `/api/search` JSON endpoint) in English and Hindi.
- **SEO:** `sitemap.xml` with hreflang alternates, `robots.txt`, canonical URLs, Open Graph image, JSON-LD (`WebSite` + `SearchAction`, `BreadcrumbList`, `NewsArticle`/`Article`, `FAQPage`).
- **AdSense-ready** `AdSlot` component — ads are clearly labelled and never placed inside or styled like official Apply/Download buttons.
- **Live transparency page:** `/[lang]/sources` shows per-source last fetch status, timings, item counts and errors.
- **Trust & compliance pages:** About, Disclaimer ("Not a government website"), Privacy, Contact, and Editorial Policy in both languages.

---

## Local Development

Requirements: Node.js 20+ (built and tested on Node 22).

```bash
npm install
npm run ingest      # fetch fresh official data into src/data/*.json
npm run dev         # start dev server (http://localhost:3000 → redirects to /en or /hi)
```

Build and start production:

```bash
npm run build
npm start
```

---

## How Auto-Updates Work (Zero Manual Daily Posting)

Serverless hosting (like Vercel) has a read-only filesystem at runtime, so data files must be committed into the repo.

1. `scripts/ingest.mjs` fetches all whitelisted official sources concurrently, cleans HTML with `cheerio`, extracts dates/links/PDFs, fetches PIB release excerpts, builds bilingual titles & summaries without inventing facts, deduplicates by slug, and writes:
   - `src/data/updates.json` (live items)
   - `src/data/trends.json` (Google Trends India)
   - `src/data/meta.json` (per-source fetch status for `/sources` dashboard)
2. The site statically imports these JSON files and uses ISR (`revalidate = 1800`, 30 minutes).
3. **`.github/workflows/auto-ingest.yml`** runs every **30 minutes** on GitHub Actions:
   - runs `npm ci` and `node scripts/ingest.mjs`
   - commits and pushes `src/data/*.json` **only if data changed**
   - pushing to your default branch automatically triggers a new **Vercel** deployment.

### To enable on GitHub + Vercel

1. Create a GitHub repo and push this project (`git push -u origin main`).
2. In GitHub → **Settings → Actions → General → Workflow permissions**, ensure **Read and write permissions** is selected.
3. Import the GitHub repo into Vercel (`vercel.com/new`). Vercel automatically redeploys whenever the Action pushes new JSON data.
4. You can also trigger a fetch anytime from GitHub → **Actions → Auto-sync Official Sources → Run workflow**, or locally with `npm run ingest && git add src/data && git commit -m "data update" && git push`.

---

## Connecting Domain `oppertunity.xyz`

> Note the exact spelling: **`oppertunity.xyz`** (double `p`), brand name shown as **Opportunity**.

1. In **Vercel Dashboard → your project → Settings → Domains**, add:
   - `oppertunity.xyz`
   - `www.oppertunity.xyz`
2. Vercel will show the DNS records to add at your domain registrar (where you bought `oppertunity.xyz`):
   - Typically an **A record** for `@` pointing to Vercel's IP (shown in Vercel), and a **CNAME record** for `www` pointing to `cname.vercel-dns.com`.
3. Set the primary domain and enable the redirect from `www` (or non-www) as preferred in Vercel.
4. Canonical URLs, sitemap and `SITE_URL` in `src/lib/i18n.ts` are already set to `https://oppertunity.xyz`.
5. Once live, submit `https://oppertunity.xyz/sitemap.xml` in **Google Search Console**.

---

## Monetization — Google AdSense Setup

1. Apply for AdSense using your live domain `https://oppertunity.xyz`. (Make sure all policy pages — About, Contact, Privacy, Disclaimer, Editorial Policy — are indexed and reachable; they are linked in the footer.)
2. Once approved, get your Publisher ID (`ca-pub-XXXXXXXXXXXXXXXX`) and create a Display Ad Unit to get a Slot ID.
3. In **Vercel → Settings → Environment Variables**, add:
   - `NEXT_PUBLIC_ADSENSE_CLIENT` = `ca-pub-XXXXXXXXXXXXXXXX`
   - `NEXT_PUBLIC_ADSENSE_SLOT` = `1234567890`
4. Redeploy from Vercel. Once both env vars are set:
   - the AdSense loader script is injected automatically in `[lang]/layout.tsx`
   - all `AdSlot` components render live `<ins class="adsbygoogle">` units.
5. When unset (e.g. locally), clean non-clickable dashed placeholders labelled **Advertisement** render so layout never shifts.

---

## Adding More Official Sources Later

To add a new official source (for example a specific state PSC or PSU):

1. Open `scripts/ingest.mjs` and write a small connector function that fetches the official listing page using `fetchText(url)` and parses rows/cards with `cheerio`.
2. Return `makeBaseItem({...})` objects with the real `sourceUrl`, `originalTitle`, `organization` and only extracted dates/numbers.
3. Add the connector to `connectors` array (and mark `official: true`).
4. Run `npm run ingest` to verify before pushing.

> Keep the whitelist strict: only official `.gov.in`, `.nic.in`, or verified PSU/regulator domains. Never add third-party aggregators.
