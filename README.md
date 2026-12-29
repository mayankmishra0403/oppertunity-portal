# Opportunity — oppertunity.xyz

A bilingual (**Hindi** `/hi` + **English** `/en`) government information portal inspired by Sarkari Result's category-board UX, built with **Next.js 16 (App Router, static export)**, **Tailwind CSS 4**, and **TypeScript**, hosted on **Cloudflare Workers Static Assets**.

🌐 **Live:** <https://oppertunity.xyz> and <https://www.oppertunity.xyz> (also <https://oppertunity.mayankmishra7296.workers.dev>)

> **Brand spelling:** domain is `oppertunity.xyz` (double `p`), brand text is **Opportunity**.

**Every live update comes directly from official sources — never scraped or copied from `sarkariresult.com`.**

## Features

- **6 categories:** Jobs (`/en/jobs`), Results (`/en/results`), Admit Cards (`/en/admit-cards`), Schemes (`/en/schemes`), Exams (`/en/exams`), Notifications (`/en/notifications`), all in Hindi (`/hi/...`) and English (`/en/...`).
- **Sarkari 4-column board** on the homepage (Latest Jobs | Results | Admit Cards | Schemes), plus Exams & Notifications boards.
- **Automatic data ingestion** (`scripts/ingest.mjs`) from 8 official feeds + Google Trends India:
  - UPSC Active Examinations & Results (`upsc.gov.in`)
  - NTA Latest Notices, Admit Cards, Answer Keys & Results (`nta.ac.in`)
  - IBPS Official Recruitment / CRP updates (`ibps.in`)
  - SBI Careers Current Openings & Results Archive (`sbi.co.in`)
  - PIB Press Releases — English & हिन्दी (`pib.gov.in`)
  - Google Trends India RSS (`trends.google.com`) — **topic discovery & trending widget only**, never a factual source.
- **Outage & dedupe protection:** items are deduplicated by `sourceUrl` + title and tagged with connector `feedId`; if a specific feed fails during a run, only that feed's previously verified items are preserved.
- **19 curated evergreen official guides** (PM-KISAN, Ayushman Bharat PM-JAY, PMAY, PM Ujjwala, Atal Pension, MUDRA, NSP Scholarships, e-Shram, MGNREGA, PM Surya Ghar, PM Vishwakarma, PMJDY, myScheme, Sukanya Samriddhi, UPSC/NTA/IBPS/NCS how-to guides) clearly badged as **Official Guide** and never mixed into live counters.
- **Instant client-side search** (⌘K / Ctrl+K modal, hero suggestions, `/[lang]/search` page) in Hindi & English — runs locally in the browser over verified official items, with zero server dependency.
- **SEO:** `sitemap.xml` with hreflang alternates, `robots.txt`, canonical URLs, custom PNG Open Graph image, JSON-LD (`WebSite`, `BreadcrumbList`, `NewsArticle`/`Article`, `FAQPage`).
- **AdSense-ready** `AdSlot` component — ads are clearly labelled and never placed deceptively near Apply/Download buttons.
- **Transparency & trust pages:** `/[lang]/sources` (per-source fetch status), About, Disclaimer ("NOT an official government website"), Privacy, Contact, Editorial Policy.

---

## Hosting Architecture (Cloudflare)

The site uses **Next.js static export** (`output: "export"` in `next.config.ts`) into `./out`, deployed as a **pure static-assets Worker** (`wrangler.toml` — `name = "oppertunity"`):

- Static HTML/CSS/JS/images are served directly from Cloudflare's global CDN edge — **no SSR runtime, no cold starts, unlimited free static asset requests**.
- A tiny `worker/index.js` wrapper (`main`, `[assets] binding = "ASSETS"`, `run_worker_first = true`) serves static files directly while sending `Cloudflare-CDN-Cache-Control: no-store` on HTML pages — so new 30-minute deployments and AdSense verification crawlers always get fresh HTML immediately, never stale edge-cache copies.
- Routing uses Worker Routes `oppertunity.xyz/*` and `www.oppertunity.xyz/*` on the existing Cloudflare-proxied zone, so SSL and DNS work automatically without deleting external DNS records.
- `public/index.html` handles `/` → `/en` or `/hi` based on the `opp_lang` cookie (or browser language), and persists `opp_lang` for a year.
- `scripts/post-export.mjs` adds static redirect pages for non-locale links (`/jobs` → `/en/jobs` or `/hi/jobs`).
- `src/app/[lang]/` is the root layout; unmatched URLs serve a localized 404 (`out/404.html`) with HTTP 404 status via `not_found_handling = "404-page"`.

---

## Local Development & Manual Deploy

Requirements: Node 22, Wrangler CLI (`wrangler login` with your Cloudflare account).

```bash
npm install
npm run ingest      # fetch fresh official data into src/data/*.json
npm run dev         # Next dev server (component development)

# Production-like local check (exact static output):
npm run build       # next build -> out/ + post-export redirect pages
npm start           # serves ./out on http://localhost:3000

# Build fresh + deploy straight to Cloudflare:
npm run deploy:cf
```

---

## How Auto-Updates Work (Zero Manual Daily Posting)

### 1) Active right now on this Mac (LaunchAgent)

A macOS LaunchAgent **`xyz.oppertunity.autoingest`** runs **every 30 minutes** (`StartInterval = 1800`) and has been verified end-to-end (ingest → build → deploy, exit code 0).

Because macOS TCC blocks background `launchd` agents from accessing `~/Desktop`, the scheduler runs from a self-contained mirror **outside Desktop** at `~/.local/share/oppertunity-auto/project` via `~/.local/share/oppertunity-auto/run.sh`:
1. `npm run ingest` — fetches official sources (or preserves cached items for any failing feed).
2. `npm run build` — builds fresh static HTML from the updated JSON.
3. `wrangler deploy` — publishes to Cloudflare Workers on `oppertunity.xyz` and `www.oppertunity.xyz`.

- Uses your saved Wrangler OAuth login in `~/.wrangler/config/default.toml` — no extra credentials needed.
- Log file: `~/.local/share/oppertunity-auto/logs/auto-update.log`.
- Data updates happen automatically every 30 min. **Only if you edit site code/templates** in the Desktop project, sync code into the scheduler mirror with:
  ```bash
  bash scripts/sync-auto-mirror.sh
  ```

Useful commands:
```bash
# Run an update immediately:
launchctl kickstart gui/$(id -u)/xyz.oppertunity.autoingest

# Temporarily pause auto-updates:
launchctl bootout gui/$(id -u)/xyz.oppertunity.autoingest

# Re-enable auto-updates:
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/xyz.oppertunity.autoingest.plist
```

> Note: local `launchd` runs only while this Mac is powered on (missed intervals run when it wakes). For true 24/7 cloud-side scheduling even when your Mac is off, use GitHub Actions below (both can coexist safely — deploys are atomic and overlapping local runs are lock-protected).

### 2) Optional 24/7 cloud-side automation via GitHub Actions

`.github/workflows/auto-ingest.yml` runs every **30 minutes** (`*/30 * * * *`) on GitHub Actions: it ingests, builds, deploys to Cloudflare first, and commits a data snapshot back to the repo as non-blocking backup.

1. Push this repo to GitHub (`git remote add origin ... && git push -u origin main`).
2. Create a Cloudflare API token at <https://dash.cloudflare.com/profile/api-tokens> with permissions **Account → Workers Scripts: Edit** and **Account → Workers Routes / Zone: Read** (template "Edit Cloudflare Workers" works for Workers Static Assets deploys).
3. In GitHub repo → **Settings → Secrets and variables → Actions → New repository secret**, add:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID` = `0d94e3a4450b6285ae0f5841fbc2938a`
4. **Settings → Actions → General → Workflow permissions**: enable **Read and write permissions** (needed for the optional backup commit).

---

## Domain & Google Search Console

- Both `https://oppertunity.xyz` and `https://www.oppertunity.xyz` are attached and serving HTTPS on Cloudflare.
- Canonical URLs in metadata point to `https://oppertunity.xyz` (`SITE_URL` in `src/lib/i18n.ts`).
- Submit `https://oppertunity.xyz/sitemap.xml` in **Google Search Console** (property `https://oppertunity.xyz` — verify via Cloudflare DNS TXT record or HTML tag/file).

---

## Monetization — Google AdSense Setup

**Ownership verification & publisher script are already live:**
- Publisher ID **`ca-pub-1350030335514411`** loader script is rendered directly inside `<head>` of every page (root `/`, `/en`, `/hi`, categories, detail pages, policy pages).
- `https://oppertunity.xyz/ads.txt` is live with `google.com, pub-1350030335514411, DIRECT, f08c47fec0942fa0`.
- Only clean placeholders are shown until an Ad Slot ID is configured — so after AdSense approves the site and gives you a Slot ID, add just `NEXT_PUBLIC_ADSENSE_SLOT` (the Publisher ID is already the default in `layout.tsx` and `ad-slot.tsx`).

1. Apply for AdSense using your live domain `https://oppertunity.xyz` (About, Contact, Privacy, Disclaimer, and Editorial Policy pages are all live and linked in the footer — good for review).
2. Once approved, get a Slot ID by creating a Display Ad Unit in AdSense.
3. Because pages are **prebuilt static HTML**, AdSense variables are read **at build time**:
   - **Local Mac auto-updates:** create `.env.local` in the scheduler mirror project (or in the Desktop project and run `bash scripts/sync-auto-mirror.sh` to copy it over):
     ```bash
     # ~/.local/share/oppertunity-auto/project/.env.local
     NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX
     NEXT_PUBLIC_ADSENSE_SLOT=1234567890
     ```
     The next scheduled run (or `npm run deploy:cf` for Desktop `.env.local`) builds live `<ins class="adsbygoogle">` units into every page.
   - **GitHub Actions:** add `NEXT_PUBLIC_ADSENSE_CLIENT` and `NEXT_PUBLIC_ADSENSE_SLOT` under **Settings → Secrets and variables → Actions → Variables** — already wired into the workflow's `npm run build` step.
4. Until set, clean non-clickable dashed placeholders labelled **Advertisement** render so layout never shifts.

---

## Analytics — PostHog (Project 756801, US Cloud)

PostHog is preconfigured with default project values in `src/lib/posthog.ts` so every build (local, scheduler mirror, and CI) sends analytics out of the box:
- **Ingestion host (US Cloud):** `https://us.i.posthog.com` (`NEXT_PUBLIC_POSTHOG_HOST` overrides at build time).
- **Project API key:** public write-only `phc_...` token (`NEXT_PUBLIC_POSTHOG_KEY` overrides at build time). Project ID: `756801`.
- `src/components/posthog-analytics.tsx` (`<Suspense>`-wrapped in `src/app/[lang]/layout.tsx`) initializes `posthog-js` once and captures `$pageview` on initial load and on every App Router client-side navigation (`usePathname` + `useSearchParams`). Autocapture, pageleave, and `person_profiles: 'identified_only'` are enabled.
- Privacy Policy (`/en/privacy`, `/hi/privacy`) discloses PostHog analytics and Cloudflare hosting.

---

## Adding More Official Sources Later

1. Open `scripts/ingest.mjs` and write a small connector function that fetches the official listing page using `fetchText(url)` and parses rows/cards with `cheerio`.
2. Return `makeBaseItem({...})` objects with the real `sourceUrl`, `originalTitle`, `organization` and only extracted dates/numbers (items automatically get tagged with the connector `feedId`).
3. Add the connector to the `CONNECTORS` array with a unique `id`, `name`, `url` and `categoryHint`.
4. Run `npm run ingest` to verify counts before deploying with `npm run deploy:cf`.

> Keep the whitelist strict: only official `.gov.in`, `.nic.in`, or verified PSU/regulator domains. Never add third-party aggregators.
