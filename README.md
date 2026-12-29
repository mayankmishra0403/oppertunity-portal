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
- **Hindi-first default:** visiting `/` (or bare `/jobs`, `/results`, etc.) 302-redirects straight to `/hi...` so users always land in Hindi first and switch to English via the header `English` link. `/hi` and `/en` remain 100% indexable and cross-linked with reciprocal `hreflang` (`hi`, `en`, `x-default` → `/hi...`).
- **SEO stack:** shared complete-metadata builder (`src/lib/seo.ts`) — self-referencing canonicals, `hreflang` (`hi`, `en`, `x-default` → Hindi), `sitemap.xml` with `xhtml:link` alternates and dedupe, `robots.txt` (allows AdSense `Mediapartners-Google`; `/search` is `noindex, follow` and crawlable so `noindex` is read), Open Graph 16:9 + 4:3 + 1:1 images, Twitter cards, `googlebot` `max-image-preview:large`/`max-snippet:-1`, `manifest.webmanifest` (`start_url: /hi`), RSS 2.0 feed `/feed.xml`, and JSON-LD (`Organization` with 512×512 logo, `WebSite`, `CollectionPage` + `ItemList`, `BreadcrumbList` with full item URLs, `Article` with publisher logo and multi-ratio images, `FAQPage`). All category items render directly in static HTML (no hidden behind JS-only Load More) plus Prev/Next internal links on detail pages.
- **AdSense-ready** `AdSlot` component — ads are clearly labelled and never placed deceptively near Apply/Download buttons.
- **Transparency & trust pages:** `/[lang]/sources` (per-source fetch status), About, Disclaimer ("NOT an official government website"), Privacy, Contact, Editorial Policy.

---

## Hosting Architecture (Cloudflare)

The site uses **Next.js static export** (`output: "export"` in `next.config.ts`) into `./out`, deployed as a **pure static-assets Worker** (`wrangler.toml` — `name = "oppertunity"`):

- Static HTML/CSS/JS/images are served directly from Cloudflare's global CDN edge — **no SSR runtime, no cold starts, unlimited free static asset requests**.
- A tiny `worker/index.js` wrapper (`main`, `[assets] binding = "ASSETS"`, `run_worker_first = true`) serves static files directly while sending `Cloudflare-CDN-Cache-Control: no-store` on HTML pages — so new 30-minute deployments and AdSense verification crawlers always get fresh HTML immediately, never stale edge-cache copies.
- Routing uses Worker Routes `oppertunity.xyz/*` and `www.oppertunity.xyz/*` on the existing Cloudflare-proxied zone, so SSL and DNS work automatically without deleting external DNS records.
- `worker/index.js` handles locale/host redirects at the edge (single hop, no splash screen):
  - `https://www.oppertunity.xyz/*` → **301** to `https://oppertunity.xyz/...` (canonical host consolidation).
  - `/` (and `/index.html`) and non-locale paths (`/jobs`, `/results`, `/search?q=...`, etc.) → **302** to `/hi...` (query string preserved; 302 keeps both `/hi` and `/en` independently indexable).
  - `/sitemap.xml`, `/robots.txt`, `/feed.xml`, `/manifest.webmanifest` get short, explicit cache headers (`max-age=120`) so new URLs appear quickly after each 30-minute deploy.
- `public/index.html` and `scripts/post-export.mjs` also provide Hindi-first static fallbacks (AdSense `<head>` script preserved on both).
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

### 1) 24/7 Cloud Auto-Updates (ACTIVE — GitHub Actions → Cloudflare)

The site updates **every 30 minutes 24/7 even when your Mac is shut down, asleep, or offline** via **GitHub Actions** building and deploying directly to your Cloudflare Worker `oppertunity`.

- **Repository:** <https://github.com/mayankmishra0403/oppertunity-portal> (public — GitHub Actions is free and unlimited on public repos; each run takes ~1 minute).
- **Workflow:** `.github/workflows/auto-ingest.yml` — triggers on `schedule` (`*/30 * * * *` UTC) and manual `workflow_dispatch`. Runs with `concurrency.group = auto-ingest` (`cancel-in-progress: false`) so deploys never overlap.
- **Steps:** checkout `main` → `npm ci` → `node scripts/ingest.mjs` → `npm run build` (with `NEXT_PUBLIC_ADSENSE_CLIENT` / `NEXT_PUBLIC_ADSENSE_SLOT` Variables) → `npm exec -- wrangler deploy` (uses pinned `wrangler@4.156.0` from `devDependencies`) → non-blocking commit of `src/data/*` snapshot back to `main` (`git pull --rebase` first).
- **Configured on GitHub:**
  - Secrets: `CLOUDFLARE_API_TOKEN` (Workers Scripts Edit + Zone Workers Routes), `CLOUDFLARE_ACCOUNT_ID` (`0d94e3a4450b6285ae0f5841fbc2938a`).
  - Variables: `NEXT_PUBLIC_ADSENSE_CLIENT` (`ca-pub-1350030335514411`).
  - Actions workflow permissions: **Read and write**.
- **Source behaviour from GitHub cloud IPs (verified by live CI test):**
  - `ok` from cloud: UPSC exams, UPSC results, NTA notices, IBPS, PIB English & Hindi (via `indexd.aspx` release list + `PressReleseDetailm.aspx` detail pages, merged with a 7-day rolling PIB archive), and Google Trends IN.
  - Intermittent WAF blocks on datacenter IPs (`empty`): SBI Careers (`sbi-jobs`, `sbi-results` sometimes return a WAF page to cloud IPs). `scripts/ingest.mjs` outage-preservation **keeps all previously known items** for any feed not `ok`, so SBI items never disappear. The local feeder below refreshes SBI from a residential IP whenever the Mac is on.

Useful commands (from any terminal):
```bash
# List recent cloud runs:
gh run list -R mayankmishra0403/oppertunity-portal --limit 5

# Trigger a cloud ingest + build + deploy right now:
gh workflow run auto-ingest.yml -R mayankmishra0403/oppertunity-portal --ref main
```

> If you rotate the Cloudflare token, update the GitHub secret with:
> `gh secret set CLOUDFLARE_API_TOKEN -R mayankmishra0403/oppertunity-portal --body "NEW_TOKEN"` (pass the token string directly to `--body`; never use `--body -`).

### 2) Local Residential-IP Enrichment Feeder (Mac LaunchAgent — helper while Mac is ON)

SBI Careers intermittently serves WAF/challenge pages to datacenter IPs, but returns full official data to a normal Indian residential connection (and residential PIB fetches also add Hindi/English scheme coverage). So while this Mac is ON, LaunchAgent **`xyz.oppertunity.autoingest`** (`StartInterval = 1800`) enriches the cloud snapshot:

1. macOS `launchd` runs `~/.local/share/oppertunity-auto/run.sh` (outside `~/Desktop` to avoid macOS TCC restrictions), which executes `scripts/local-feeder-run.sh` from the mirror at `~/.local/share/oppertunity-auto/project`.
2. It downloads the latest `src/data/updates.json` from GitHub `main` (so feed-preservation merges on the newest data), runs `npm run ingest` locally, then `node scripts/local-enrich-push.mjs`.
3. `local-enrich-push.mjs` pushes `src/data/updates.json` to GitHub via the GitHub Contents API (blob-SHA skip when unchanged, retry on 409 conflicts, sanity guards so failed local ingests never push) and triggers `workflow_dispatch` — the next cloud build picks up both cloud-fresh jobs feeds and Mac-fresh PIB/SBI-results data.
4. **The Mac does not run `wrangler deploy` in this mode** — GitHub Actions is the single deployer to Cloudflare, so Mac and cloud never race on deployments or flip-flop content. When the Mac is off, cloud continues updating all cloud-reachable sources on schedule.

Useful commands:
```bash
# Run the local feeder immediately (still deploys via GitHub Actions):
launchctl kickstart gui/$(id -u)/xyz.oppertunity.autoingest

# Temporarily pause the local Mac feeder (24/7 cloud updates keep running!):
launchctl bootout gui/$(id -u)/xyz.oppertunity.autoingest

# Re-enable the local Mac feeder:
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/xyz.oppertunity.autoingest.plist
```

- Local feeder log: `~/.local/share/oppertunity-auto/logs/auto-update.log`.
- If you edit `scripts/ingest.mjs` or feeder scripts locally, run `bash scripts/sync-auto-mirror.sh` to update the mirror's code.
- One-off manual deploy directly from your Mac (optional): `npm run deploy:cf` (uses local Wrangler OAuth login).

---

## Domain & Google Search Console

- `https://oppertunity.xyz` is the canonical host — `https://www.oppertunity.xyz` 301-redirects to it, and `/` 302-redirects to `https://oppertunity.xyz/hi` (Hindi-first default).
- Canonical URLs, `hreflang` (`hi`, `en`, `x-default` → `/hi...`) and `sitemap.xml` all point to `https://oppertunity.xyz`.
- **Verify ownership in Google Search Console (HTML tag method — zero code changes needed):**
  1. In Search Console → Add property → `https://oppertunity.xyz` → choose **HTML tag** and copy only the `content="..."` value (the verification token).
  2. Save it as a GitHub Actions Variable (picked up by `.github/workflows/auto-ingest.yml` on every cloud build) and trigger a deploy:
     ```bash
     gh variable set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION -R mayankmishra0403/oppertunity-portal --body "YOUR_GOOGLE_TOKEN"
     gh workflow run auto-ingest.yml -R mayankmishra0403/oppertunity-portal --ref main
     ```
  3. Once the run goes green, click **Verify** in Search Console (the tag renders on `/hi` after following `/` → `/hi`; Google follows HTTP redirects). Alternatively, drop Google's `googleXXXXXXXX.html` file into `public/` to verify by file.
  4. Bing Webmaster Tools supports `NEXT_PUBLIC_BING_SITE_VERIFICATION` (`msvalidate.01`) the same way.
- After verification, submit sitemap: `https://oppertunity.xyz/sitemap.xml` (and optionally RSS feed `https://oppertunity.xyz/feed.xml`).

---

## Monetization — Google AdSense Setup

**Ownership verification & publisher script are already live:**
- Publisher ID **`ca-pub-1350030335514411`** loader script is rendered directly inside `<head>` of every page (root `/`, `/en`, `/hi`, categories, detail pages, policy pages).
- `https://oppertunity.xyz/ads.txt` is live with `google.com, pub-1350030335514411, DIRECT, f08c47fec0942fa0`.
- Only clean placeholders are shown until an Ad Slot ID is configured — so after AdSense approves the site and gives you a Slot ID, add just `NEXT_PUBLIC_ADSENSE_SLOT` (the Publisher ID is already the default in `layout.tsx` and `ad-slot.tsx`).

1. Apply for AdSense using your live domain `https://oppertunity.xyz` (About, Contact, Privacy, Disclaimer, and Editorial Policy pages are all live and linked in the footer — good for review).
2. Once approved, get a Slot ID by creating a Display Ad Unit in AdSense.
3. Because pages are **prebuilt static HTML**, AdSense variables are read **at build time**:
   - **Cloud auto-updates (24/7 deployer):** add `NEXT_PUBLIC_ADSENSE_SLOT` (and `NEXT_PUBLIC_ADSENSE_CLIENT` if overriding default) under **Settings → Secrets and variables → Actions → Variables**, or via CLI:
     ```bash
     gh variable set NEXT_PUBLIC_ADSENSE_SLOT -R mayankmishra0403/oppertunity-portal --body "1234567890"
     gh workflow run auto-ingest.yml -R mayankmishra0403/oppertunity-portal --ref main
     ```
     The next cloud build (within 30 minutes, or immediately via `workflow_dispatch` above) builds live `<ins class="adsbygoogle">` units into every page and deploys to Cloudflare.
   - One-off manual local deploy: put `NEXT_PUBLIC_ADSENSE_SLOT` in `.env.local` and run `npm run deploy:cf`.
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
