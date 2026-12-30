# Opportunity — oppertunity.xyz

A bilingual (**Hindi** `/hi` + **English** `/en`) Sarkari Result, Jobs, Admit Card and Yojana portal with a fast category-board UX, built with **Next.js 16 (App Router, static export)**, **Tailwind CSS 4**, and **TypeScript**, hosted on **Cloudflare Workers Static Assets**.

🌐 **Live:** <https://oppertunity.xyz> and <https://www.oppertunity.xyz> (also <https://oppertunity.mayankmishra7296.workers.dev>)

> **Brand spelling:** domain is `oppertunity.xyz` (double `p`), brand text is **Opportunity**.

Live updates are aggregated automatically from **15 government / institutional feeds** and **SarkariResult.com** (`sarkariresult.com`), deduplicated across sources, and published alongside **22 curated evergreen guides**.

## Features

- **6 categories:** Jobs (`/en/jobs`), Results (`/en/results`), Admit Cards (`/en/admit-cards`), Schemes (`/en/schemes`), Exams (`/en/exams`), Notifications (`/en/notifications`), all in Hindi (`/hi/...`) and English (`/en/...`).
- **Sarkari 4-column board** on the homepage (Latest Jobs | Results | Admit Cards | Schemes), plus Exams & Notifications boards and a keyword-hub directory.
- **Automatic data ingestion** (`scripts/ingest.mjs`) from 16 content connectors + Google Trends India:
  - UPSC Active Examinations & Results (`upsc.gov.in`)
  - NTA Latest Notices, Admit Cards, Answer Keys & Results (`nta.ac.in`)
  - IBPS Recruitment / CRP updates (`ibps.in`)
  - SBI Careers Current Openings & Results Archive (`sbi.co.in`)
  - PIB Press Releases — English & हिन्दी (`pib.gov.in`)
  - UP Information Department (CM & Department press releases), UPESSC teaching API, CTET (CBSE), DSSSB, News On AIR (Prasar Bharati)
  - **Sarkari Result — SarkariResult.com Feed** (`scripts/sarkariresult-api.mjs`) — Job, Result, Admit Card, Answer Key, Syllabus, Admission, and scheme boards with full detail-table parsing and direct apply/notice links.
  - Google Trends India RSS (`trends.google.com`) — **topic discovery & trending widget only**, never a factual item source.
- **Cross-source dedupe & outage protection:** items are deduplicated by normalized `noticeUrl` / `sourceUrl` and by title-token similarity (Jaccard ≥ 0.82) so the same recruitment appearing on both an institutional feed and Sarkari Result produces one rich page. Items carry connector `feedId`; if a feed fails during a run, previously synced items for that feed are retained (with bounded SR pool retention).
- **22 curated evergreen guides** (PM-KISAN, Ayushman Bharat PM-JAY, PMAY, PM Ujjwala, Atal Pension, MUDRA, NSP Scholarships, e-Shram, MGNREGA, PM Surya Ghar, PM Vishwakarma, PMJDY, myScheme, Sukanya Samriddhi, UPSC/NTA/IBPS/NCS how-to guides) clearly badged as **Guide** (`isGuide: true`) and kept out of live counters.
- **Instant client-side search** (⌘K / Ctrl+K modal, hero suggestions, `/[lang]/search` page) in Hindi & English — runs locally in the browser over tags, titles, organizations and summaries.
- **Public JSON API + CORS:**
  - Static JSON endpoints (served with `Access-Control-Allow-Origin: *`):
    - `/api/sarkari/latest.json` (newest 100 non-guide updates)
    - `/api/sarkari/all.json` (all live items + guides, newest first)
    - `/api/sarkari/jobs.json`, `/results.json`, `/admit-cards.json`, `/schemes.json`, `/exams.json`, `/notifications.json`
  - Dynamic edge endpoints in `worker/index.js`:
    - `GET /api/sarkari` — JSON index listing all available static and search endpoints
    - `GET /api/sarkari/search?q=ssc&category=jobs&limit=25` (params: `q`/`query`, `category`/`type`, `limit` 1–100, default 25) — searches titles, organization, tags and summaries in Hindi & English and returns `{ success, query, category, count, returned, data }`.
  - Static endpoint response envelope: `{ success: true, endpoint, count, updatedAt, source, sourceUrl, data: [...] }` where each item includes `titleEn`, `titleHi`, `organization`, `category`, `extraCategories`, `publishedAt`, `lastDate`, `deadlineIso`, `examDate`, `totalPosts`, `payScale`, `ageLimit`, `qualifications`, `summaryEn`, `summaryHi`, `applyUrl`, `noticeUrl`, `sourceUrl`, `referenceUrl`, `tags`, `urlHi`, `urlEn`, and `isGuide`.

---

## SarkariResult.com Integration

The Sarkari Result connector lives in `scripts/sarkariresult-api.mjs` and plugs into `scripts/ingest.mjs` as the `sarkariresult-api` connector (`official: false`).

- **Discovery:** WordPress REST API posts (`wp-json/wp/v2/posts`) plus homepage `p.gb-headline` board links, classified into jobs / results / admit-cards / exams / schemes / notifications (answer keys & admissions are cross-tagged via `extraCategories` and tags).
- **Detail parsing:** parses top-level detail `<table>` blocks (`Name Of Post`, dates, application fees, age limit, vacancies, qualifications, salary, exam date) and "Important Links" rows (apply online, download admit card / result / answer key / notification PDF, official website).
- **Link rules:**
  - `applyUrl` and `sourceUrl` always point to real external application/institution pages — never to sarkariresult mirror hosts (`sarkariresult.com` itself is kept in `referenceUrl` with `referenceName: "SarkariResult.com"`, and a visible **SarkariResult.com listing** link is rendered on the detail page).
  - `doc.sarkariresults.org.in` PDFs may be used as `noticeUrl` fallback only when no institutional PDF exists.
- **Rich fields:** deterministic slug, `originalTitle` / `titleEn`, rule-based Hindi `titleHi`, `organization`, `lastDate` / `deadlineIso`, `examDate`, `totalPosts`, `payScale`, `ageLimit`, `qualifications`, `importantInfo`, `resourceLinks`, `pdfFacts`, and connector `tags`.
- **Cache (`src/data/sr-cache.json`):** Node-only cache (`fs`, atomic `.tmp` write + rename; never imported into `src/` client bundles) with `parserVersion: 2`, `staleMs` of 12 hours for board items without WP `modified`, and a rolling 25-day / max 3,500-item detail pool so subsequent runs only fetch new/changed detail pages.
- **Standalone CLI (optional debugging):**
  ```bash
  node scripts/sarkariresult-api.mjs --limit 750 --fetch-budget 240 --budget-ms 150000
  ```
  Normal full ingestion is via `npm run ingest` (runs all connectors, merges with previous SR items, and writes `src/data/updates.json` + `meta.json`).

---

## Programmatic SEO & Keyword Architecture

- **Keyword hubs (`src/lib/keywords.ts`):** ~100 curated hub definitions across 5 groups (`board`, `qualification`, `state`, `topic`, `scheme`). A hub is only published when it matches `MIN_HUB_ITEMS` (3) or more live items (`getValidHubs(ALL_ITEMS)`). Typical hubs: `/hi/hub/ssc`, `/hub/upsc`, `/hub/railway-rrb`, `/hub/ibps`, `/hub/sarkari-result-2026`, `/hub/10th-pass`, `/hub/12th-pass`, `/hub/graduate-jobs`, `/hub/uttar-pradesh`, `/hub/bihar`, `/hub/answer-key`, `/hub/syllabus`, `/hub/admit-card-2026` (exact slug list is data-driven).
- **Tag pages:** built from `getTagIndex(ALL_ITEMS)` — curated tag rules + item tags merged with `getItemTags` (word-boundary matching; pure year/numeric tags skipped), with tags under `MIN_TAG_ITEMS` (4) excluded from static params, directories, internal links, and sitemaps.
- **Directory page:** `/[lang]/keywords` lists every valid hub grouped by topic group (with live counts) and every valid tag.
- **Hub & tag pages:** `generateStaticParams` over valid slugs for `hi` and `en` only (`dynamicParams = false`), tailored `<title>`, meta description, `keywords` meta, `hreflang` alternates, `<Breadcrumbs>` (emits `BreadcrumbList` JSON-LD once), `CollectionPage` + `ItemList` (top 30) JSON-LD, top 40 `UpdateCard`s, compact crawlable link lists for up to 200 more matching items, related valid hubs/tags, and visible FAQ accordions + `FAQPage` JSON-LD on hubs.
- **Detail pages:** canonical URL is always `/${lang}/${item.category}/${item.slug}` (primary category only — `extraCategories` never appear in outbound detail URLs). Include up to 32 item-specific keywords (`keywords` meta), `Article` + `FAQPage` JSON-LD, `JobPosting` JSON-LD (`jobPostingLd`) for non-expired non-guide jobs (`validThrough` only for future deadlines, `baseSalary` only for numeric monthly pay, no fake logo/`directApply`), related hub & tag chips, and visible external links showing real target hostnames.
- **Sitemap index:**
  - `/sitemap.xml` (`src/app/sitemap.xml/route.ts`) → `<sitemapindex>` pointing to:
    - `/sitemaps/pages.xml` (home, 6 categories, `/keywords`, About, Sources, Editorial Policy, Privacy, Contact — both locales)
    - `/sitemaps/hubs.xml` (valid hubs only)
    - `/sitemaps/tags.xml` (valid tags only)
    - `/sitemaps/items-0.xml`, `items-1.xml`, … (max 2,500 items = 5,000 `<url>` nodes per file; primary-category URLs only)
  - Every `<url>` entry includes reciprocal `xhtml:link` `hreflang="hi"`, `hreflang="en"`, and `hreflang="x-default"` (→ Hindi), plus a safe `YYYY-MM-DD` `<lastmod>`.
- **Other metadata/SEO:** `metadataBase` = `SITE_URL`, Open Graph 16:9 + 4:3 + 1:1 images, Twitter cards, `googlebot` `max-image-preview:large`/`max-snippet:-1`, `manifest.webmanifest` (`start_url: /hi`), RSS 2.0 `/feed.xml`, `robots.txt` (allows AdSense `Mediapartners-Google`, points to `https://oppertunity.xyz/sitemap.xml`; `/search` is `noindex, follow`), `Organization` + `WebSite` JSON-LD.
- **Honest SEO note:** metadata, structured data, internal linking and fresh content improve crawlability and relevance, but no site can guarantee a #1 Google ranking for competitive keywords like "sarkari result".

### Policy & Information Pages (AdSense-friendly)

- `/[lang]/about`, `/[lang]/sources` (live per-source fetch status), `/[lang]/editorial-policy`, `/[lang]/privacy`, `/[lang]/contact`.
- The old Disclaimer page has been removed: `/disclaimer`, `/hi/disclaimer` and `/en/disclaimer` **301-redirect** to `/[lang]/about` at the Cloudflare edge, and `post-export.mjs` emits `noindex, follow` meta-refresh redirect stubs for static-only fallback.

---

## Hosting Architecture (Cloudflare)

The site uses **Next.js static export** (`output: "export"` in `next.config.ts`) into `./out`, deployed as a **Cloudflare Workers Static Assets** site (`wrangler.toml` — `name = "oppertunity"`):

- Static HTML/CSS/JS/images/JSON/XML are served from Cloudflare's global CDN edge.
- `worker/index.js` (`main`, `[assets] binding = "ASSETS"`, `run_worker_first = true`) runs before asset lookup and handles redirects, headers, and the dynamic JSON endpoints above.
- Routing uses Worker Routes `oppertunity.xyz/*` and `www.oppertunity.xyz/*` on the existing Cloudflare-proxied zone.
- `worker/index.js` routing rules:
  - `https://www.oppertunity.xyz/*` → **301** to `https://oppertunity.xyz/...` (canonical host consolidation).
  - `/` (and `/index.html`), non-locale paths (`/jobs`, `/search?q=...`, `/keywords`), and non-locale `/hub/...` or `/tag/...` → **302** to `/hi...` (query string preserved; 302 keeps both `/hi` and `/en` independently indexable).
  - Legacy `/disclaimer` variants → **301** to `/hi/about` (and `/en/disclaimer` → `/en/about`).
  - `/sitemap.xml` and `/sitemaps/*` served with `Content-Type: application/xml; charset=utf-8`; `/api/sarkari/*.json` served with JSON headers, `Access-Control-Allow-Origin: *`, and `max-age=120`; `/robots.txt`, `/feed.xml`, `/manifest.webmanifest` get short cache headers.
  - HTML responses get `Cloudflare-CDN-Cache-Control: no-store` so new 30-minute deployments show up immediately.
- `public/index.html` and `scripts/post-export.mjs` also provide Hindi-first static fallbacks (`out/keywords.html`, category redirects, `/disclaimer` redirect stubs) and verify required export files (`api/sarkari/latest.json`, `api/sarkari/all.json`, `sitemap.xml`) exist after build.
- Unmatched URLs serve the localized 404 (`out/404.html`) with HTTP 404 status via `not_found_handling = "404-page"`.

---

## Local Development & Manual Deploy

Requirements: Node 22, Wrangler CLI (`wrangler login` with your Cloudflare account).

```bash
npm install
npm run ingest      # fetch fresh data from govt feeds + Sarkari Result into src/data/*.json
npm run dev         # Next dev server (component development)

# Production-like local check (exact static output):
npm run build       # next build -> out/ + post-export redirect pages (~2,400 static pages)
npm start           # serves ./out on http://localhost:3000

# Build fresh + deploy straight to Cloudflare:
npm run deploy:cf
```

---

## How Auto-Updates Work (Zero Manual Daily Posting)

### 1) 24/7 Cloud Auto-Updates (ACTIVE — GitHub Actions → Cloudflare)

The site updates **every 30 minutes 24/7 even when your Mac is shut down, asleep, or offline** via **GitHub Actions** building and deploying directly to your Cloudflare Worker `oppertunity`.

- **Repository:** <https://github.com/mayankmishra0403/oppertunity-portal>
- **Workflow:** `.github/workflows/auto-ingest.yml` — triggers on `schedule` (`*/30 * * * *` UTC) and manual `workflow_dispatch`, with `timeout-minutes: 15` and `concurrency.group = auto-ingest` (`cancel-in-progress: false`) so deploys never overlap.
- **Steps:** checkout `main` → `npm ci` → `node scripts/ingest.mjs` (uses warm `src/data/sr-cache.json` so SR detail fetches stay fast) → `npm run build` (with `NEXT_PUBLIC_ADSENSE_*` and site-verification Variables) → `npm exec -- wrangler deploy` → non-blocking commit of `src/data/updates.json`, `trends.json`, `meta.json`, `videos.json`, and `sr-cache.json` back to `main` (`git pull --rebase` first).
- **Configured on GitHub:**
  - Secrets: `CLOUDFLARE_API_TOKEN` (Workers Scripts Edit + Zone Workers Routes), `CLOUDFLARE_ACCOUNT_ID`.
  - Variables: `NEXT_PUBLIC_ADSENSE_CLIENT`, optional `NEXT_PUBLIC_ADSENSE_SLOT`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION`.
  - Actions workflow permissions: **Read and write**.
- **Source behaviour from GitHub cloud IPs:**
  - Most institutional feeds and SarkariResult.com respond normally from GitHub runners.
  - SBI Careers (`sbi-jobs`, `sbi-results`) intermittently serves WAF/challenge pages to datacenter IPs. `scripts/ingest.mjs` outage-preservation **keeps all previously known items** for any feed not `ok`, so SBI items never disappear. The local feeder below refreshes SBI from a residential IP whenever the Mac is on.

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

SBI Careers intermittently serves WAF/challenge pages to datacenter IPs, but returns full data to a normal Indian residential connection. So while this Mac is ON, LaunchAgent **`xyz.oppertunity.autoingest`** (`StartInterval = 1800`) enriches the cloud snapshot:

1. macOS `launchd` runs `~/.local/share/oppertunity-auto/run.sh` (outside `~/Desktop` to avoid macOS TCC restrictions), which executes `scripts/local-feeder-run.sh` from the mirror at `~/.local/share/oppertunity-auto/project`.
2. It downloads the latest `src/data/updates.json` from GitHub `main` (so feed-preservation and SR retention merge on the newest data), runs `npm run ingest` locally, then `node scripts/local-enrich-push.mjs`.
3. `local-enrich-push.mjs` pushes `src/data/updates.json` to GitHub via the GitHub Contents API (blob-SHA skip when unchanged, retry on 409 conflicts, sanity guards `items.length >= 50` and `okOfficial > 0` so failed local ingests never push) and triggers `workflow_dispatch` — the next cloud build picks up both cloud-fresh feeds and Mac-fresh SBI/PIB data.
4. **The Mac does not run `wrangler deploy` in this mode** — GitHub Actions is the single deployer to Cloudflare, so Mac and cloud never race on deployments.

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
- Canonical URLs, `hreflang` (`hi`, `en`, `x-default` → `/hi...`) and the sitemap index point to `https://oppertunity.xyz`.
- **Verify ownership in Google Search Console (HTML tag method — zero code changes needed):**
  1. In Search Console → Add property → `https://oppertunity.xyz` → choose **HTML tag** and copy only the `content="..."` value (the verification token).
  2. Save it as a GitHub Actions Variable (picked up by `.github/workflows/auto-ingest.yml` on every cloud build) and trigger a deploy:
     ```bash
     gh variable set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION -R mayankmishra0403/oppertunity-portal --body "YOUR_GOOGLE_TOKEN"
     gh workflow run auto-ingest.yml -R mayankmishra0403/oppertunity-portal --ref main
     ```
  3. Once the run goes green, click **Verify** in Search Console. Alternatively, drop Google's `googleXXXXXXXX.html` file into `public/` to verify by file.
  4. Bing Webmaster Tools supports `NEXT_PUBLIC_BING_SITE_VERIFICATION` (`msvalidate.01`) the same way.
- After verification, submit the sitemap index: `https://oppertunity.xyz/sitemap.xml` (and optionally RSS feed `https://oppertunity.xyz/feed.xml`).

---

## Monetization — Google AdSense Setup

**Ownership verification & publisher script are already live:**
- Publisher ID **`ca-pub-1350030335514411`** loader script **and** `<meta name="google-adsense-account" content="ca-pub-1350030335514411">` are rendered directly inside `<head>` of every page.
- `https://oppertunity.xyz/ads.txt` is live with `google.com, pub-1350030335514411, DIRECT, f08c47fec0942fa0`.
- `robots.txt` explicitly allows `Mediapartners-Google` (`Allow: /`).
- **Manual `AdSlot` components render nothing until a Slot ID is set:** `src/components/ad-slot.tsx` returns `null` when `slotId` is empty (no `<ins class="adsbygoogle">` is emitted). If **Auto Ads** is ON in AdSense (`autoAdsEnabled: true`), ads can still be injected from the loader script alone; if Auto Ads is OFF, you must configure at least one Slot ID below.

1. Make sure `oppertunity.xyz` is added and approved under AdSense → **Sites** (`state: READY` — check with `adsense_get_site` via the AdSense MCP below). About, Sources, Contact, Privacy, and Editorial Policy pages are linked in the footer for policy readiness.
2. Create a Display Ad Unit in AdSense → **Ads → By ad unit** (or list existing ones with `adsense_list_ad_units` — it returns each unit's exact numeric `slotId`).
3. Because pages are **prebuilt static HTML**, AdSense variables are read **at build time**:
   - **Cloud auto-updates (24/7 deployer):** add `NEXT_PUBLIC_ADSENSE_SLOT` (and `NEXT_PUBLIC_ADSENSE_CLIENT` if overriding default) under **Settings → Secrets and variables → Actions → Variables**, or via CLI:
     ```bash
     gh variable set NEXT_PUBLIC_ADSENSE_SLOT -R mayankmishra0403/oppertunity-portal --body "1234567890"
     gh workflow run auto-ingest.yml -R mayankmishra0403/oppertunity-portal --ref main
     ```
   - One-off manual local deploy: put `NEXT_PUBLIC_ADSENSE_SLOT` in `.env.local` and run `npm run deploy:cf`.

**App monetization note:** AdSense is for websites. Inside an Android WebView / Trusted Web Activity (TWA) app, serving AdSense ads can violate Google ad placement policies — use **AdMob** for in-app ads (or hide ad slots for app WebView / `android-app://` traffic).

---

## Analytics — PostHog (Project 756801, US Cloud)

PostHog is preconfigured with default project values in `src/lib/posthog.ts` so every build sends analytics out of the box:
- **Ingestion host (US Cloud):** `https://us.i.posthog.com` (`NEXT_PUBLIC_POSTHOG_HOST` overrides at build time).
- **Project API key:** public write-only `phc_...` token (`NEXT_PUBLIC_POSTHOG_KEY` overrides at build time). Project ID: `756801`.
- `src/components/posthog-analytics.tsx` captures `$pageview` on initial load and on every App Router client-side navigation.
- Privacy Policy (`/en/privacy`, `/hi/privacy`) discloses PostHog analytics and Cloudflare hosting.

---

## Adding More Sources or Connectors

1. Open `scripts/ingest.mjs` and write a connector function that fetches the listing/API using `fetchText(url)` (or `fetch` with timeouts) and parses rows/cards with `cheerio` (or JSON).
2. Return `makeBaseItem({...})` objects with a real `sourceUrl`, `originalTitle`, `organization` and only extracted dates/numbers (items automatically get tagged with the connector `feedId`).
3. Add the connector to the `CONNECTORS` array with a unique `id`, `name`, `url`, `categoryHint`, `official` flag (`true` for institutional/government sources, `false` for third-party listings), and optional budgets (`timeoutMs`, `limit`, `detailBudget`, `timeoutBudgetMs`).
4. Cross-source dedupe and per-feed `prevItems` retention run automatically in `main()`. Run `npm run ingest` to verify counts and `npm run build` to confirm static export before deploying.

---

## Google Search Console MCP Server

A zero-dependency Node.js MCP server lives at `scripts/mcp/gsc-mcp.mjs` and is registered in OpenCode (`~/.config/opencode/opencode.json` under `mcp.servers["google-search-console"]`).

Tools: `gsc_auth_status`, `gsc_list_sites`, `gsc_list_sitemaps`, `gsc_submit_sitemap`, `gsc_submit_sitemap_index`, `gsc_delete_sitemap`, `gsc_inspect_url`, `gsc_inspect_urls`, `gsc_publish_indexing`, `gsc_search_analytics`.

### Authentication (credentials stay outside the repo)
Credentials are saved to `~/.config/gsc-mcp/credentials.json` with `0600` permissions (never committed).

- **OAuth browser login (recommended for site owners):**
  1. Enable **Google Search Console API** (and optionally **Indexing API**) in Google Cloud Console and create an OAuth 2.0 **Desktop app** client.
  2. Run:
     ```bash
     node scripts/mcp/gsc-mcp.mjs login --client-id <CLIENT_ID> --client-secret <CLIENT_SECRET>
     ```
  3. Sign in and click **Allow** (on Google's granular consent screen, click **Select all** so `webmasters` and `indexing` scopes are both granted) in the browser tab that opens.

- **Google Cloud SDK (`gcloud`) Application Default Credentials (no GCP OAuth client setup needed):**
  ```bash
  gcloud auth application-default login \
    --scopes=https://www.googleapis.com/auth/cloud-platform,openid,https://www.googleapis.com/auth/userinfo.email,https://www.googleapis.com/auth/webmasters,https://www.googleapis.com/auth/indexing
  ```
  With `gcloud`/user OAuth credentials, Google APIs backed by `searchconsole.googleapis.com` may require a **quota project** where Search Console API is enabled. Set `quotaProject` in `~/.config/gsc-mcp/credentials.json` or export `GSC_QUOTA_PROJECT=<project-id>` — the MCP server sends it as the `x-goog-user-project` header automatically.

- **Service account:**
  ```bash
  node scripts/mcp/gsc-mcp.mjs service-account --file /path/to/service-account-key.json
  ```
  Then add the service account `client_email` in Search Console → **Settings → Users and permissions** (Full permission).

### CLI usage (same tool handlers as MCP)
```bash
node scripts/mcp/gsc-mcp.mjs tools
node scripts/mcp/gsc-mcp.mjs cli gsc_auth_status '{}'
node scripts/mcp/gsc-mcp.mjs cli gsc_submit_sitemap_index '{}'
node scripts/mcp/gsc-mcp.mjs cli gsc_inspect_urls '{"limit":100}'
node scripts/mcp/gsc-mcp.mjs cli gsc_publish_indexing '{"useSitemapJobUrls":true,"filterSubstring":"/jobs/","limit":100}'
```
Run tests with `node --test scripts/mcp/gsc-mcp.test.mjs`.

### Daily sitemap & fresh indexing automation
`scripts/mcp/gsc-daily-push.mjs` automates daily GSC upkeep using the same MCP tool handlers:
- **Sitemaps (`--mode=sitemaps`):** re-submits `sitemap.xml` and all child sitemaps to GSC so Google re-fetches them, then reports real `submitted`/`errors`/`warnings` from GSC.
- **Fresh indexing (`--mode=indexing`):** pushes non-expired, non-guide `JobPosting` job URLs present in the live sitemap (and returning HTTP 200) via `Indexing API`. New or content-changed jobs are prioritized; already-pushed unchanged jobs are not re-pushed immediately. Capped at **190/day** (safety buffer under Google's 200/day project quota) tracked on **Pacific Time** (when Google resets daily quota).
- **URL Inspection (`--mode=inspect`):** inspects never-inspected sitemap URLs first, then non-indexed URLs not checked in 3+ days. Capped at **1,500/day** (under Google's ~2,000/day site quota), with checkpointed partial saves.

```bash
node scripts/mcp/gsc-daily-push.mjs --dry-run                 # plan only, no GSC writes
node scripts/mcp/gsc-daily-push.mjs                          # full run
node scripts/mcp/gsc-daily-push.mjs --mode=sitemaps          # sitemaps only
node scripts/mcp/gsc-daily-push.mjs --inspect-limit=100      # override batch size (capped by daily budget)
```
State (`daily-push-state.json`), run summaries (`reports/daily-summary-*.json`), and `logs/daily-history.jsonl` are stored under `~/.config/gsc-mcp/` (outside the repo). A PID lock file prevents overlapping runs.

On macOS, two user LaunchAgents run this daily (files in `~/Library/LaunchAgents/`):
- `xyz.oppertunity.gsc-sitemaps-am` — **06:30** local, sitemaps-only refresh.
- `xyz.oppertunity.gsc-daily` — **14:30** local (after Pacific-midnight quota reset in both PST and PDT), full run (sitemaps + fresh indexing + URL Inspection).

Logs: `~/.config/gsc-mcp/logs/gsc-daily.out.log`, `gsc-sitemaps-am.out.log`. Manage with `launchctl kickstart -k gui/$(id -u)/xyz.oppertunity.gsc-daily` (run now), `launchctl bootout gui/$(id -u)/xyz.oppertunity.gsc-daily` (disable).

**Honest indexing note:** Google has no official public API for the Search Console "Request Indexing" button on arbitrary URLs. Sitemap submission (all pages) + internal links is the official discovery mechanism; the **Indexing API** is officially intended only for `JobPosting` and livestream `BroadcastEvent` URLs; and the **URL Inspection API** reports index status (subject to Google's per-site quotas). SEO and indexing requests cannot guarantee that every URL gets indexed or ranks #1.

---

## Google AdSense MCP Server

Zero-dependency read-only AdSense MCP server at `scripts/mcp/adsense-mcp.mjs`, registered in OpenCode as `mcp.servers["google-adsense"]`. All tools use HTTP `GET` (plus Gmail reads) — nothing modifies AdSense settings.

**Tools (11):** `adsense_auth_status`, `adsense_list_accounts`, `adsense_list_sites`, `adsense_get_site`, `adsense_list_policy_issues`, `adsense_list_alerts`, `adsense_list_ad_units`, `adsense_report_earnings`, `adsense_check_site_setup`, `adsense_list_notifications`, `adsense_get_notification`.

- `adsense_get_site` reports the exact Google review state for `oppertunity.xyz` (`READY`, `GETTING_READY`, `REQUIRES_REVIEW`, `NEEDS_ATTENTION`) and whether `autoAdsEnabled` is ON.
- `adsense_list_ad_units` returns real ad units and their numeric `slotId` (value for `data-ad-slot` / `NEXT_PUBLIC_ADSENSE_SLOT`).
- `adsense_list_policy_issues` / `adsense_list_alerts` return enforcement actions (`AD_SERVING_RESTRICTED`, `AD_SERVING_DISABLED`, etc.) and account warnings (`SEVERE`, `WARNING`).
- `adsense_report_earnings` queries `accounts.reports:generate` (default last 28 finalized days, optional `SITE_DOMAIN_NAME` or `DATE` dimensions).
- `adsense_check_site_setup` needs **no authentication** — checks live `ads.txt`, script/meta tags, `<ins>` slot count, and `robots.txt` rules.

## Google Play Console MCP Server

Zero-dependency read-only Play MCP server at `scripts/mcp/play-console-mcp.mjs`, registered in OpenCode as `mcp.servers["google-play-console"]`. Strictly HTTP `GET` (never creates edits, uploads AABs, or changes publishing).

**Tools (10):** `play_auth_status`, `play_get_review_status`, `play_list_review_notifications`, `play_get_notification`, `play_list_releases`, `play_list_apps`, `play_list_app_anomalies`, `play_list_store_reviews`, `play_check_twa_links`, `play_setup_guide`.

Note: `play_list_apps` and `play_list_app_anomalies` use Play Developer Reporting API which requires scope `https://www.googleapis.com/auth/playdeveloperreporting` (pass via `login --scopes ...`); track release review-status tools need only `androidpublisher`.

Two complementary ways to see review status:
1. **Direct API (`play_list_releases` / `play_get_review_status`):** uses Play Developer API v3 `GET .../applications/{pkg}/tracks/{track}/releases` (`ReleaseSummary.releaseLifecycleState` — `RELEASE_LIFECYCLE_STATE_IN_REVIEW` = submitted and in review, `APPROVED_NOT_PUBLISHED` = passed review held for manual publish, `NOT_APPROVED` = rejected, `PUBLISHED` = live). Works directly with interactive OAuth login (`androidpublisher` scope) when your Google account has access to the app in Play Console (verified live on `xyz.oppertunity.app`); for CI/headless or OAuth project-linking restrictions you can use a service account instead:

   **Service-account setup (optional alternative):**
   - In Play Console → **Setup → API access**, link a Google Cloud project you own.
   - Create a service account, download its JSON key, and invite its `client_email` in Play Console → **Users and permissions** with **View app information (read-only)** on your app.
   - Run:
     ```bash
     node scripts/mcp/play-console-mcp.mjs service-account --file /path/to/service-account-key.json
     ```
     The key is copied to `~/.config/google-mcp/play-service-account.json` (`0600`) and used via RS256 JWT OAuth automatically.
2. **Official Gmail notifications (works right after OAuth login, no Play API linking needed):** Google Play emails review/policy/declaration updates to the developer Gmail. `play_list_review_notifications` and `play_get_review_status` search those emails via read-only Gmail API and extract review signals.

`play_check_twa_links` needs no login — it verifies `/.well-known/assetlinks.json` package + SHA-256 fingerprints (reminds you to include **Play App Signing SHA-256**, not just upload key, to avoid browser URL bars in production) and `manifest.webmanifest`.

### Shared OAuth login for AdSense + Play MCPs
Shared by both servers via `scripts/mcp/google-mcp-auth.mjs` (OAuth 2.0 PKCE loopback flow, credentials in `~/.config/google-mcp/credentials.json` with `0600`, outside repo):

```bash
# One browser Allow authorizes BOTH MCP servers (non-restricted `adsense.readonly` + `androidpublisher` scopes).
# If all requested scopes are already granted, exits immediately without opening a browser.
node scripts/mcp/adsense-mcp.mjs login
# or
node scripts/mcp/play-console-mcp.mjs login
```

**Why `gmail.readonly` is NOT in the default login:** `gmail.readonly` is a Google **restricted** OAuth scope. Requesting it on Google Cloud SDK's built-in OAuth client (`764086051850-...`) makes Google show **"This app is blocked" (`Error 403: restricted_client`)** — it does **not** mean your Google account has a problem. All AdSense Management API tools (sites approval, Auto Ads, ad units, `policyIssues`, `alerts`, earnings reports) and Play Developer API / service-account tools (`play_list_releases` direct `IN_REVIEW` status) work **without Gmail**.

The optional Gmail email-notification tools (`adsense_list_notifications`, `play_list_review_notifications`) need `gmail.readonly`. To enable them, use your **own OAuth Desktop client** from a GCP project with Gmail API enabled, OAuth consent screen in **Testing** mode, and your Gmail added as a **Test user**:
```bash
node scripts/mcp/play-console-mcp.mjs login \
  --client-id "<YOUR_DESKTOP_CLIENT_ID>" --client-secret "<YOUR_CLIENT_SECRET>" \
  --scopes "openid,https://www.googleapis.com/auth/userinfo.email,https://www.googleapis.com/auth/adsense.readonly,https://www.googleapis.com/auth/androidpublisher,https://www.googleapis.com/auth/gmail.readonly"
```
On Google's consent screen click **Advanced → Go to ... (unsafe)** and check all boxes (Google shows "unverified app" for your own Testing-mode client — normal and expected for test users).

Both MCP servers send `x-goog-user-project` automatically when `quotaProject` is set (inherited from `~/.config/gsc-mcp/credentials.json` or `GOOGLE_MCP_QUOTA_PROJECT` env). Required Google Cloud APIs (`adsense.googleapis.com`, `gmail.googleapis.com`, `androidpublisher.googleapis.com`, `playdeveloperreporting.googleapis.com`) must be enabled in that quota project.

### OpenCode config (`~/.config/opencode/opencode.json`)
```json
{
  "mcp": {
    "servers": {
      "google-adsense": {
        "type": "local",
        "command": ["node", "/absolute/path/to/scripts/mcp/adsense-mcp.mjs"]
      },
      "google-play-console": {
        "type": "local",
        "command": ["node", "/absolute/path/to/scripts/mcp/play-console-mcp.mjs"]
      }
    }
  }
}
```

### CLI usage & tests
```bash
node scripts/mcp/adsense-mcp.mjs cli adsense_check_site_setup '{"url":"https://oppertunity.xyz/hi"}'
node scripts/mcp/adsense-mcp.mjs cli adsense_get_site '{"domain":"oppertunity.xyz"}'
node scripts/mcp/play-console-mcp.mjs cli play_get_review_status '{"packageName":"xyz.oppertunity.app"}'
node scripts/mcp/play-console-mcp.mjs cli play_check_twa_links '{}'

node --test scripts/mcp/google-product-mcp.test.mjs scripts/mcp/play-open-testing-autopublish.test.mjs scripts/mcp/gsc-mcp.test.mjs scripts/mcp/gsc-daily-push.test.mjs
```

### Open testing auto-publisher (waits for current review — never cancels it)

The Play MCP server above stays strictly read-only. Separately, `scripts/mcp/play-open-testing-autopublish.mjs` is an explicit one-purpose publisher for promoting the already-uploaded `versionCode 1` AAB to Open testing (`beta`), scheduled via macOS LaunchAgent `xyz.oppertunity.play-open-testing-autopublish` (`StartInterval` = 1800s, every 30 min):

- **Never cancels an active review:** Play API `edits.commit` *defaults* to `changesInReviewBehavior=CANCEL_IN_REVIEW_AND_SUBMIT` (which silently cancels in-review changes). This script hard-codes `ERROR_IF_IN_REVIEW` (guarded by unit test). While Google returns `CHANGES_ALREADY_IN_REVIEW`, it deletes its temporary draft edit (`edits.delete`) and exits 0 to retry on the next interval.
- **Runs once review clears:** promotes `versionCode 1` to `beta` with `status: "completed"` and localized release notes (matching store listing languages), runs `edits.validate` first, commits with `changesNotSentForReview=false`, saves `0600` state to `~/.config/google-mcp/open-testing-autopublish-state.json`, and disables its own LaunchAgent (`launchctl disable`) so it never runs again. If `beta` already contains `versionCode 1` on the live track, it makes zero edits and just disables itself. Auto-expires after 72h.
- **TWA App Links:** `public/.well-known/assetlinks.json` lists both the upload key (`AF:2C:...`) and Play App Signing (`27:AC:...`) SHA-256 fingerprints so Play Store installs verify fullscreen TWA without a browser URL bar.

```bash
# Check state + whether LaunchAgent is disabled (no API writes)
node scripts/mcp/play-open-testing-autopublish.mjs --status
# Validate-only dry run (never commits, always deletes draft edit)
node scripts/mcp/play-open-testing-autopublish.mjs --dry-run
# Stop auto-publisher manually at any time
launchctl disable gui/$(id -u)/xyz.oppertunity.play-open-testing-autopublish
```

Logs: `~/.config/google-mcp/logs/play-open-testing-autopublish.{out,err}.log` (runs while Mac is powered on; missed intervals run after wake).

**Play review reality:** Organization accounts skip the 12-testers/14-day closed testing requirement but **not** app review. Google can take up to ~7 days (occasionally longer) for first releases — cancelling review and resubmitting resets your queue position. Neither API checks nor MCPs can force approval or guarantee timing.

