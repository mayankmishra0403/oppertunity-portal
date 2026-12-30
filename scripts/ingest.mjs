#!/usr/bin/env node
/**
 * Opportunity (oppertunity.xyz) — Automated Sarkari Data Ingestion Engine
 *
 * Pulls live data from:
 *   - Official government portals (.gov.in, .nic.in, UPSC, NTA, IBPS, SBI, PIB, etc.)
 *   - SarkariResult.com (WP REST + board feed + detail tables via scripts/sarkariresult-api.mjs)
 *   - Google Trends India RSS (topic discovery)
 *
 * - Deduplicates by canonical URL/title (official feed items preferred on overlap).
 * - Produces bilingual UI fields (native text preserved verbatim in `originalTitle`).
 * - Writes:
 *     src/data/updates.json
 *     src/data/trends.json
 *     src/data/meta.json
 *   (SR detail cache is maintained at src/data/sr-cache.json)
 *
 * Run:  node scripts/ingest.mjs
 * Schedule automatically with .github/workflows/auto-ingest.yml (every 30 min) or local cron.
 */

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";
import { fetchSarkariResultItems } from "./sarkariresult-api.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "src", "data");

const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const MONTHS = {
  jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
  jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
};

function absUrl(href, base) {
  if (!href) return "";
  try {
    return new URL(href.replace(/&amp;/g, "&"), base).toString();
  } catch {
    return "";
  }
}

function cleanText(str) {
  return (str || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/gi, "'")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function shortHash(input) {
  return createHash("sha1").update(input).digest("hex").slice(0, 6);
}

const DEVANAGARI_ROMAN = {
  "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "n",
  "च": "ch", "छ": "chh", "ज": "j", "झ": "jh", "ञ": "n",
  "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh", "ण": "n",
  "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n",
  "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m",
  "य": "y", "र": "r", "ल": "l", "व": "v", "श": "sh",
  "ष": "sh", "स": "s", "ह": "h", "क्ष": "ksh",
  "अ": "a", "आ": "a", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo",
  "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au", "ऋ": "ri",
  "ा": "a", "ि": "i", "ी": "i", "ु": "u", "ू": "u", "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ृ": "ri",
  "ं": "n", "ँ": "n", "ः": "h", "्": "",
};

function romanizeDevanagari(str) {
  let out = "";
  for (const ch of str) {
    out += Object.prototype.hasOwnProperty.call(DEVANAGARI_ROMAN, ch) ? DEVANAGARI_ROMAN[ch] : ch;
  }
  return out;
}

function slugify(input) {
  const raw = String(input || "");
  const asciiBase = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (asciiBase.length >= 8) return asciiBase.slice(0, 68).replace(/-$/, "");

  // Hindi / Devanagari titles: transliterate so URLs stay descriptive instead of "sarkari-update"
  const roman = romanizeDevanagari(raw)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 68)
    .replace(/-$/, "");

  return roman.length >= 8 ? roman : `govt-update${asciiBase ? "-" + asciiBase : ""}`;
}

async function fetchText(url, timeoutMs = 18000) {
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-IN,en;q=0.9,hi;q=0.8",
          Connection: "close",
        },
        redirect: "follow",
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
    }
  }
  // Fallback to curl for sites with flaky Node TLS/HTTP2 handshakes
  try {
    const { execFileSync } = await import("node:child_process");
    const out = execFileSync(
      "curl",
      ["-sL", "--max-time", "25", "-A", USER_AGENT, "-H", "Accept-Language: en-IN,en;q=0.9,hi;q=0.8", url],
      { maxBuffer: 15 * 1024 * 1024 }
    ).toString("utf8");
    if (out && out.length > 200) return out;
  } catch (curlErr) {
    lastErr = curlErr;
  }
  throw lastErr;
}

function parseDateText(raw) {
  if (!raw) return null;
  const s = raw.trim();
  // 24 Dec 2026, 06:00 PM / 29 DEC 2026
  const m1 = s.match(/\b(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})\b/);
  if (m1) {
    const mon = MONTHS[m1[2].slice(0, 3).toLowerCase()];
    if (mon) return `${m1[3]}-${mon}-${m1[1].padStart(2, "0")}`;
  }
  // 24-Dec-2026 or 24/12/2026 or 24.12.2026 or 22.12.26
  const m2 = s.match(/\b(\d{1,2})[.\/-](\d{1,2}|[A-Za-z]{3})[.\/-](\d{4}|\d{2})\b/);
  if (m2) {
    let dd = m2[1].padStart(2, "0");
    let mm = m2[2];
    if (/[A-Za-z]/.test(mm)) mm = MONTHS[mm.slice(0, 3).toLowerCase()] || mm;
    const yyyy = m2[3].length === 2 ? `20${m2[3]}` : m2[3];
    if (mm && Number(mm) <= 12 && Number(dd) <= 31) return `${yyyy}-${mm}-${dd}`;
  }
  return null;
}

// ---------- Bilingual helpers (never invent facts — only restate extracted fields) ----------

// Single-pass phrase map: keys are regex sources, values are clean Hindi/Hinglish labels.
// Single-pass prevents re-translating text inside our own parentheses.
const HI_PHRASE_MAP = {
  "release of admit cards for": "प्रवेश पत्र (Admit Cards)",
  "release of admit card for": "प्रवेश पत्र (Admit Card)",
  "public notice": "सार्वजनिक सूचना",
  "information bulletin": "जानकारी विवरणिका",
  "admit cards": "प्रवेश पत्र",
  "admit card": "प्रवेश पत्र",
  "hall tickets": "प्रवेश पत्र",
  "hall ticket": "प्रवेश पत्र",
  "answer keys": "उत्तर कुंजी",
  "answer key": "उत्तर कुंजी",
  "score cards": "स्कोरकार्ड",
  "score card": "स्कोरकार्ड",
  "scorecard": "स्कोरकार्ड",
  "results": "परिणाम",
  "result": "परिणाम",
  "recruitment process": "भर्ती प्रक्रिया",
  "recruitment": "भर्ती",
  "examination calendar": "परीक्षा कैलेंडर",
  "examination": "परीक्षा",
  "corrigendum": "शुद्धिपत्र",
  "correction window": "सुधार विंडो",
  "correction in the particulars of": "विवरण में संशोधन:",
  "in connection with": "संबंध में",
  "correction": "संशोधन",
  "online application form": "ऑनलाइन आवेदन फॉर्म",
  "application form": "आवेदन फॉर्म",
  "application fee": "आवेदन शुल्क",
  "online application": "ऑनलाइन आवेदन",
  "online applications": "ऑनलाइन आवेदन",
  "particulars of": "विवरण:",
  "registration": "पंजीकरण",
  "notification": "सूचना",
  "vacancies": "रिक्तियां",
  "vacancy": "रिक्ति",
  "interview schedule": "साक्षात्कार कार्यक्रम",
  "interview": "साक्षात्कार",
  "last date to apply": "आवेदन की अंतिम तिथि",
  "advertisement": "विज्ञापन",
  "city intimation slip": "शहर सूचना पर्ची",
  "advance city intimation": "शहर की पूर्व सूचना",
  "city intimation": "शहर की सूचना",
  "provisional": "अस्थायी",
  "press release": "प्रेस विज्ञप्ति",
  "display of": "जारी:",
  "release of": "जारी:",
};

const HI_PHRASE_REGEX = new RegExp(
  "\\b(" +
    Object.keys(HI_PHRASE_MAP)
      .sort((a, b) => b.length - a.length)
      .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|") +
    ")(?:s)?\\b",
  "gi"
);

function makeHindiTitle(title) {
  if (!title) return title;
  const devanagariCount = (title.match(/[\u0900-\u097F]/g) || []).length;
  if (devanagariCount > 15) return title;

  const clean = title.replace(/-reg\.?/gi, "").replace(/\s{2,}/g, " ").trim();

  // Natural template for "Release of Admit Card for X"
  const relMatch = clean.match(/^Release of Admit Cards?\s+for\s+(.+)$/i);
  if (relMatch) return `${relMatch[1].replace(/\s+Examination$/i, " परीक्षा")} — प्रवेश पत्र (Admit Card)`;

  const out = clean.replace(HI_PHRASE_REGEX, (match) => {
    const key = match.toLowerCase();
    if (HI_PHRASE_MAP[key]) return HI_PHRASE_MAP[key];
    if (HI_PHRASE_MAP[key + "s"]) return HI_PHRASE_MAP[key + "s"];
    return match;
  });

  // Add a clear Hindi cue when no Hindi words were produced at all
  if (!/[\u0900-\u097F]/.test(out)) return `${out} — सरकारी अपडेट`;
  return out;
}

function isSarkariResultUrl(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase() === "sarkariresult.com";
  } catch {
    return false;
  }
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function truncateAtWord(text, max) {
  const t = cleanText(text);
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\-–—]+$/, "") + "…";
}

function makeSummaries({ category, organization, titleEn, titleHi, sourceUrl, lastDate, examDate }) {
  const domain = hostOf(sourceUrl) || "official website";
  const shortTitleEn = truncateAtWord(titleEn, 130);
  const shortTitleHi = truncateAtWord(titleHi, 130);

  const isUP = /uttar pradesh|उत्तर प्रदेश/i.test(organization);
  const govLabelEn = isUP ? "Government of Uttar Pradesh" : "Government of India";
  const govLabelHi = isUP ? "उत्तर प्रदेश सरकार" : "भारत सरकार";
  const enTemplates = {
    jobs: `${organization} has released an official recruitment update: "${shortTitleEn}".`,
    results: `${organization} has published an official result notice: "${shortTitleEn}".`,
    "admit-cards": `${organization} has released an official admit card / exam notice: "${shortTitleEn}".`,
    schemes: `${govLabelEn} (${organization}) has shared an update related to government schemes and public welfare: "${shortTitleEn}".`,
    exams: `${organization} has published an official examination notice: "${shortTitleEn}".`,
    notifications: `${govLabelEn} (${organization}) has issued an official release: "${shortTitleEn}".`,
  };
  const hiTemplates = {
    jobs: `${organization} द्वारा भर्ती संबंधी आधिकारिक जानकारी जारी की गई है: "${shortTitleHi}"।`,
    results: `${organization} ने परिणाम से संबंधित आधिकारिक सूचना जारी की है: "${shortTitleHi}"।`,
    "admit-cards": `${organization} ने प्रवेश पत्र / परीक्षा संबंधी आधिकारिक सूचना जारी की है: "${shortTitleHi}"।`,
    schemes: `${govLabelHi} (${organization}) ने सरकारी योजनाओं और जनकल्याण से संबंधित आधिकारिक अपडेट साझा किया है: "${shortTitleHi}"।`,
    exams: `${organization} ने परीक्षा संबंधी आधिकारिक सूचना जारी की है: "${shortTitleHi}"।`,
    notifications: `${govLabelHi} (${organization}) ने एक आधिकारिक प्रेस विज्ञप्ति जारी की है: "${shortTitleHi}"।`,
  };

  let summaryEn = enTemplates[category] || enTemplates.notifications;
  let summaryHi = hiTemplates[category] || hiTemplates.notifications;

  if (lastDate) {
    summaryEn += ` Key date / last date mentioned: ${lastDate}.`;
    summaryHi += ` संबंधित महत्वपूर्ण तिथि / अंतिम तिथि: ${lastDate}।`;
  } else if (examDate && examDate !== "NA" && examDate !== "—") {
    summaryEn += ` Examination date: ${examDate}.`;
    summaryHi += ` परीक्षा तिथि: ${examDate}।`;
  }

  void domain;
  return { summaryEn, summaryHi };
}

const SCHEME_KEYWORDS =
  /\b(yojana|schemes?|missions?|pradhan mantri|pm-kisan|pmjay|kisan samman|awas|ujjwala|ayushman|mudra|pensions?|scholarships?|skill india|skill development|make in india|stand-up india|startup india|startups?|jal jeevan|poshan|saksham|swachh bharat|lakhpati|self[- ]help groups?|shg|subsid(?:y|ies|ised)|crop insurance|fasal bima|e-shram|shram|svanidhi|pmegp|stipend|beneficiaries|interest subvention)\b|किसान|योजना|आवास|उज्ज्वला|आयुष्मान|मुद्रा|पेंशन|छात्रवृत्ति|कौशल विकास|जल जीवन|पोषण|स्वच्छ भारत|महिला स्वयं सहायता|स्वयं सहायता समूह|मिशन|फसल बीमा|बीमा योजना|सब्सिडी|मनरेगा|आजीविका|लाभार्थी/i;

const NON_SCHEME_ORGS = /election commission|elections? 20\d\d|assembly elections|lok sabha election/i;

const CATEGORY_LABEL = {
  jobs: "Job",
  results: "Result",
  "admit-cards": "Admit Card",
  schemes: "Scheme",
  exams: "Exam",
  notifications: "Govt Notification",
};

function makeBaseItem({
  category,
  extraCategories = [],
  originalTitle,
  sourceLanguage = "en",
  organization,
  sourceName,
  sourceUrl,
  applyUrl,
  noticeUrl,
  publishedAt,
  lastDate,
  deadlineIso,
  examDate,
  importantInfo = [],
  excerptEn,
  excerptHi,
}) {
  const titleEn = sourceLanguage === "en" ? originalTitle : originalTitle; // native verbatim
  const titleHi = sourceLanguage === "hi" ? originalTitle : makeHindiTitle(originalTitle);
  const { summaryEn, summaryHi } = makeSummaries({
    category,
    organization,
    titleEn: originalTitle,
    titleHi,
    sourceUrl,
    lastDate,
    examDate,
  });

  const finalSummaryEn = excerptEn ? truncateAtWord(excerptEn, 260) : summaryEn;
  const finalSummaryHi = excerptHi ? truncateAtWord(excerptHi, 260) : summaryHi;

  const key = `${sourceUrl}|${originalTitle.slice(0, 90)}`;
  const slug = `${slugify(originalTitle)}-${shortHash(key)}`;

  return {
    id: shortHash(key) + shortHash(slug).slice(0, 4),
    slug,
    category,
    extraCategories,
    titleEn: sourceLanguage === "hi" ? titleEn : originalTitle,
    titleHi,
    originalTitle,
    sourceLanguage,
    summaryEn: finalSummaryEn,
    summaryHi: finalSummaryHi,
    excerptEn: excerptEn || undefined,
    excerptHi: excerptHi || undefined,
    organization: truncateAtWord(organization, 80),
    sourceName,
    sourceUrl,
    applyUrl: applyUrl || undefined,
    noticeUrl: noticeUrl || undefined,
    publishedAt: publishedAt || undefined,
    lastDate: lastDate || undefined,
    deadlineIso: deadlineIso || undefined,
    examDate: examDate || undefined,
    importantInfo,
    isPdf: Boolean(noticeUrl && /\.pdf(\?|$)/i.test(noticeUrl)),
    fetchedAt: new Date().toISOString(),
    categoryLabel: CATEGORY_LABEL[category],
  };
}

function sortItemsByDate(items) {
  return items.sort((a, b) => {
    const da = a.publishedAt ? Date.parse(a.publishedAt) : 0;
    const db = b.publishedAt ? Date.parse(b.publishedAt) : 0;
    if (db !== da) return db - da;
    if (a.category !== b.category) return a.category.localeCompare(b.category);
    return a.titleEn.localeCompare(b.titleEn);
  });
}

// ---------- Connectors ----------

async function connectorUPSCExams() {
  const url = "https://upsc.gov.in/active-examinations/";
  const html = await fetchText(url);
  const $ = cheerio.load(html);
  const items = [];
  $("table tr").each((_, tr) => {
    const tds = $(tr).find("td");
    if (tds.length < 4) return;
    const name = cleanText($(tds[0]).text()).replace(/\s+—\s*$/, "");
    if (!name || name === "Examination Name") return;
    const href = $(tds[0]).find("a").first().attr("href") || "";
    const sourceUrl = absUrl(href, url) || url;
    const noticeNo = cleanText($(tds[1]).text());
    const examDate = cleanText($(tds[2]).text());
    const lastDateRaw = cleanText($(tds[3]).text());
    const lastDate = lastDateRaw && lastDateRaw !== "NA" && lastDateRaw !== "—" ? lastDateRaw : undefined;
    const deadlineIso = lastDate ? parseDateText(lastDate) : null;

    const originalTitle = `UPSC ${name}`;
    items.push(
      makeBaseItem({
        category: "jobs",
        extraCategories: ["exams"],
        originalTitle,
        organization: "Union Public Service Commission (UPSC)",
        sourceName: "UPSC (Official)",
        sourceUrl,
        lastDate,
        deadlineIso,
        examDate: examDate && examDate !== "—" ? examDate : undefined,
        importantInfo: [
          ...(noticeNo && noticeNo !== "—" ? [{ labelEn: "Examination Notice No.", labelHi: "परीक्षा सूचना संख्या", value: noticeNo }] : []),
          { labelEn: "Mode of Application", labelHi: "आवेदन का तरीका", value: "Online via upsconline.nic.in" },
        ],
        noticeUrl: "https://upsconline.nic.in/",
      })
    );
  });
  return items;
}

async function connectorUPSCResults() {
  const url = "https://upsc.gov.in/recruitment-tests/results/";
  const html = await fetchText(url);
  const $ = cheerio.load(html);
  const items = [];
  $("table tr").each((_, tr) => {
    const tds = $(tr).find("td");
    if (tds.length < 4) return;
    const adNo = cleanText($(tds[0]).text());
    const vacancyNo = cleanText($(tds[1]).text());
    const postName = cleanText($(tds[2]).text());
    const uploadDate = cleanText($(tds[3]).text());
    if (!postName || postName === "Name of Post") return;
    const title = `UPSC Result: ${postName}`;
    items.push(
      makeBaseItem({
        category: "results",
        originalTitle: title,
        organization: "Union Public Service Commission (UPSC)",
        sourceName: "UPSC (Official)",
        sourceUrl: url,
        publishedAt: parseDateText(uploadDate),
        importantInfo: [
          ...(adNo ? [{ labelEn: "Advertisement Number", labelHi: "विज्ञापन संख्या", value: adNo }] : []),
          ...(vacancyNo ? [{ labelEn: "Vacancy Number", labelHi: "रिक्ति संख्या", value: vacancyNo }] : []),
          ...(uploadDate ? [{ labelEn: "Date of Upload", labelHi: "अपलोड की तारीख", value: uploadDate }] : []),
        ],
      })
    );
  });
  return items;
}

function classifyExamNotice(title) {
  if (/admit card|hall ticket|city intimation|intimation slip|admission card|e-admit/i.test(title)) return "admit-cards";
  if (/result|score ?card|marksheet|mark sheet|merit list|final result|selected candidates/i.test(title)) return "results";
  return "exams";
}

async function connectorNTA() {
  const url = "https://nta.ac.in/";
  const html = await fetchText(url);
  const $ = cheerio.load(html);
  const items = [];
  const seen = new Set();

  $("p").each((_, p) => {
    const link = $(p).find('a[href*="Download/Notice/"][href*=".pdf"]').first();
    const pdfUrl = absUrl(link.attr("href"), url);
    if (!pdfUrl || seen.has(pdfUrl)) return;

    let title = cleanText($(p).find("content").first().text());
    if (!title) {
      const clone = $(p).clone();
      clone.find("a, img, script").remove();
      title = cleanText(clone.text());
    }
    title = cleanText(title.replace(/Read More/gi, ""));
    // Skip static boilerplate links
    if (title.length < 22) return;
    if (/procedure for duplicate score card/i.test(title) && !/Exam/i.test(title)) return;
    if (/affidavit dated/i.test(title)) return;

    seen.add(pdfUrl);
    const category = classifyExamNotice(title);
    // Extract exact date from NTA filename: Notice_YYYYMMDDHHMMSS.pdf
    let publishedAt = null;
    const fnMatch = pdfUrl.match(/Notice_(\d{4})(\d{2})(\d{2})\d{6}/);
    if (fnMatch) publishedAt = `${fnMatch[1]}-${fnMatch[2]}-${fnMatch[3]}`;

    items.push(
      makeBaseItem({
        category,
        originalTitle: title,
        organization: "National Testing Agency (NTA)",
        sourceName: "NTA (Official)",
        sourceUrl: pdfUrl,
        noticeUrl: pdfUrl,
        publishedAt,
      })
    );
  });

  return items.slice(0, 40);
}

async function connectorIBPS() {
  const url = "https://www.ibps.in/";
  const html = await fetchText(url);
  const $ = cheerio.load(html);
  const items = [];
  const seen = new Set();

  $("a[href]").each((_, a) => {
    const href = $(a).attr("href") || "";
    const text = cleanText($(a).text());
    if (!text || text.length < 24 || text.length > 210) return;
    if (!/CRP|Recruitment|Corrigendum|Vacanc|Registration From|Result|Call Letter|Score Card|Admit Card/i.test(text)) return;
    if (/Policies, Rules|Organisational|CRP - RRBs|-->|CAREERS TENDERS|FAQ|Tender/i.test(text)) return;

    const full = absUrl(href, url);
    if (!full || seen.has(full)) return;
    if (!/ibps\.in|ibpsreg\.ibps\.in/.test(hostOf(full))) return;
    seen.add(full);

    let category = "jobs";
    if (/result|score card|provisional allotment|merit/i.test(text)) category = "results";
    else if (/call letter|admit card/i.test(text)) category = "admit-cards";

    // Date like "From 24-Dec-2026" or "dated 24.12.2026"
    const regMatch = text.match(/From\s+(\d{1,2}-[A-Za-z]{3}-\d{4})/i);
    const datedMatch = text.match(/dated\s+(\d{1,2}[.\/-]\d{1,2}[.\/-]\d{4})/i);
    const pubRaw = (datedMatch && datedMatch[1]) || (regMatch && regMatch[1]);
    const publishedAt = pubRaw ? parseDateText(pubRaw) : null;

    items.push(
      makeBaseItem({
        category,
        originalTitle: text,
        organization: "Institute of Banking Personnel Selection (IBPS)",
        sourceName: "IBPS (Official)",
        sourceUrl: full,
        noticeUrl: full,
        publishedAt,
        ...(category === "jobs" && /ibpsreg\.ibps\.in/.test(full)
          ? { applyUrl: full, noticeUrl: undefined }
          : {}),
      })
    );
  });

  return items.slice(0, 30);
}

function parseSBICards(html, mode) {
  const $ = cheerio.load(html);
  const items = [];
  const seen = new Set();

  $("#jobLinks > .card, #jobLinks .accordion").each((_, el) => {
    const card = $(el).closest(".card").length ? $(el).closest(".card") : $(el).parent();
    const headerPs = card.find(".accordion p").slice(0, 2);
    if (!headerPs.length) return;

    const firstP = $(headerPs[0]).clone();
    firstP.find(".text_blink").remove();
    const heading = cleanText(firstP.text());

    const secondP = $(headerPs[1]).clone();
    secondP.find(".text_blink").remove();
    const subLine = cleanText(secondP.text());

    if (!heading || heading.length < 6) return;

    let lastDate;
    card.find("button").each((_, b) => {
      const t = cleanText($(b).text());
      const m = t.match(/LAST DATE TO APPLY\s*:\s*(.+)/i);
      if (m) lastDate = cleanText(m[1]);
    });

    // Links inside accordion body
    let pdfLink = "";
    let applyLink = "";
    let resultLink = "";

    card.find("a[href]").each((_, a) => {
      const href = $(a).attr("href") || "";
      const t = cleanText($(a).text());
      const full = absUrl(href, "https://www.sbi.co.in/");
      if (!full || full.includes("#")) return;

      if (/recruitment\.sbi\.bank\.in/.test(full) && /apply/i.test(full + " " + t)) {
        if (!applyLink) applyLink = full;
      }
      if (/\.pdf/i.test(full)) {
        const isHindiPdf = /hindi/i.test(t) || /\+Hindi|Hindi\.pdf|-Hindi/i.test(href);
        if (/^english/i.test(t) && !pdfLink) pdfLink = full;
        if (!pdfLink && !isHindiPdf && /ADVT|ADVERTISEMENT/i.test(href) && !/BIODATA|BIO-DATA/i.test(href)) pdfLink = full;

        // Result links
        if (
          /result|select\+list|select%20list|merit|final.*list|provisionally/i.test(full + " " + t) &&
          !/ADV|ADVERTISEMENT|BIODATA|BIO-DATA/i.test(t)
        ) {
          if (!resultLink) resultLink = full;
        }
      }
    });

    if (mode === "jobs") {
      if (!heading || seen.has(pdfLink || heading)) return;
      seen.add(pdfLink || heading);

      // Apply window text from title span (before removing) if needed
      const origHeadingText = cleanText(card.find(".accordion p").first().text());
      const winMatch = origHeadingText.match(/\(Apply Online from ([^)]+)\)/i);
      const applyWindow = winMatch ? cleanText(winMatch[1]) : undefined;

      const adNoClean = subLine ? subLine.replace(/^ADVERTISEMENT NO:\s*/i, "") : "";
      const title = `SBI Recruitment: ${toTitleCase(heading)}${adNoClean ? ` (Advt No. ${adNoClean})` : ""}`;
      // Parse publish date from PDF filename prefix like 24122026_ or 22.12.2026
      let pubFromFile = parseDateText(pdfLink);
      if (!pubFromFile && pdfLink) {
        const fm = pdfLink.match(/(\d{2})(\d{2})(\d{4})[_-]/);
        if (fm) pubFromFile = `${fm[3]}-${fm[2]}-${fm[1]}`;
      }

      items.push(
        makeBaseItem({
          category: "jobs",
          originalTitle: title,
          organization: "State Bank of India (SBI)",
          sourceName: "SBI Careers (Official)",
          sourceUrl: "https://www.sbi.co.in/web/careers/current-openings",
          applyUrl: applyLink || "https://www.sbi.co.in/web/careers/current-openings",
          noticeUrl: pdfLink || undefined,
          publishedAt: pubFromFile || undefined,
          deadlineIso: lastDate ? parseDateText(lastDate) : null,
          lastDate: lastDate || undefined,
          importantInfo: [
            ...(subLine ? [{ labelEn: subLine.split(":")[0].trim(), labelHi: "विज्ञापन संख्या", value: subLine.includes(":") ? cleanText(subLine.split(":").slice(1).join(":")) : subLine }] : []),
            ...(applyWindow ? [{ labelEn: "Application Window", labelHi: "आवेदन की समयावधि", value: applyWindow }] : []),
            ...(lastDate ? [{ labelEn: "Last Date to Apply", labelHi: "आवेदन की अंतिम तिथि", value: lastDate }] : []),
          ],
        })
      );
    } else {
      // results mode
      if (!resultLink || seen.has(resultLink)) return;
      seen.add(resultLink);
      const publishedAt = parseDateText(heading) || parseDateText(resultLink);
      items.push(
        makeBaseItem({
          category: "results",
          originalTitle: `SBI Result: ${toTitleCase(heading)}`,
          organization: "State Bank of India (SBI)",
          sourceName: "SBI Careers (Official)",
          sourceUrl: "https://www.sbi.co.in/web/careers/recruitment-results-archive",
          noticeUrl: resultLink,
          publishedAt,
          importantInfo: subLine
            ? [{ labelEn: "Advertisement Number", labelHi: "विज्ञापन संख्या", value: subLine.replace(/^ADVERTISEMENT NO:\s*/i, "") }]
            : [],
        })
      );
    }
  });

  return items;
}

const KEEP_ACRONYM = new Set(["fte", "ciso", "it", "hr", "law", "ca", "hrms", "ai", "ml", "iot", "erp", "db", "cs", "it", "ms", "uk", "usa"]);

function toTitleCase(s) {
  if (s !== s.toUpperCase()) return s;
  return s
    .toLowerCase()
    .split(/(\s+)/)
    .map((tok) => {
      const bare = tok.replace(/[^a-z]/g, "");
      if (KEEP_ACRONYM.has(bare) && tok.length <= 6) return tok.toUpperCase();
      return tok.charAt(0).toUpperCase() + tok.slice(1);
    })
    .join("")
    .replace(/\bSbi\b/g, "SBI");
}

async function connectorSBIJobs() {
  const html = await fetchText("https://www.sbi.co.in/web/careers/current-openings");
  return parseSBICards(html, "jobs").slice(0, 25);
}

async function connectorSBIResults() {
  const html = await fetchText("https://www.sbi.co.in/web/careers/recruitment-results-archive");
  return parseSBICards(html, "results").slice(0, 20);
}

async function fetchPIBDetails(candidates, concurrency = 6) {
  const results = new Array(candidates.length).fill(null);
  let index = 0;

  async function worker() {
    while (index < candidates.length) {
      const i = index++;
      const c = candidates[i];
      try {
        // Full server-rendered release page on PIB's redesigned site (ministry, date & body directly).
        const detailUrl = `https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=${c.prid}&lang=${c.langParam}&reg=${c.reg}`;
        const html = await fetchText(detailUrl, 12000);
        const $ = cheerio.load(html);

        const ministry = cleanText($("#ContentPlaceHolder1_MinistryName").first().text());
        const dateText = cleanText($("#ContentPlaceHolder1_PrDateTime").first().text()) || cleanText($("#ctl09_lblUpdated").first().text());
        const pageText = cleanText(dateText || $("body").text());

        // Date pattern e.g. "Posted On: 29 DEC 2026 10:47PM by PIB Delhi"
        const dateMatch = pageText.match(/\b(\d{1,2}\s+(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s+\d{4})\s+\d{1,2}:\d{2}\s*(?:AM|PM)?/i);
        const publishedAt = dateMatch ? parseDateText(dateMatch[1]) : parseDateText(pageText.slice(0, 2000));

        // Extract real release paragraphs from article container (avoids nav/footer)
        const bodyContainer = $(".innner-page-main-about-us-content-right-part").first();
        const root = bodyContainer.length ? bodyContainer : $("body");
        const paras = [];
        root.find("p, li").each((_, el) => {
          // skip li items that wrap larger containers
          if (el.tagName && el.tagName.toLowerCase() === "li" && $(el).find("ul, ol, p").length > 0) return;
          const t = cleanText($(el).text());
          if (t.length < 45 || t.length > 3500) return;
          if (/press information bureau|all rights reserved|cookies|help|sitemap|follow us|the website belongs to|site is hosted by|https?:\/\/|^\*\*\*|scroll to top|प्रेस सूचना ब्यूरो/i.test(t)) return;
          if (paras.includes(t)) return;
          paras.push(t);
        });

        let bodyText = paras.slice(0, 4).join(" ");
        if (!bodyText) {
          const fallbackText = cleanText(root.text());
          const marker = /(?:Posted On|प्रविष्टि तिथि)\s*:[\s\S]{0,80}(?:by\s+PIB\s+\w+|PIB\s+\w+)\s*/i.exec(fallbackText);
          if (marker) bodyText = fallbackText.slice(marker.index + marker[0].length, marker.index + marker[0].length + 2000);
        }

        const devCount = (bodyText.match(/[\u0900-\u097F]/g) || []).length;
        const ratio = bodyText.length ? devCount / bodyText.length : 0;
        const isHindiBody = ratio > 0.2;

        results[i] = {
          publishedAt: publishedAt || undefined,
          ministry: ministry || undefined,
          excerptEn: !isHindiBody && bodyText ? truncateAtWord(bodyText, 900) : undefined,
          excerptHi: isHindiBody && bodyText ? truncateAtWord(bodyText, 900) : undefined,
          officialBodyEn: !isHindiBody && paras.length ? paras.slice(0, 10) : undefined,
          officialBodyHi: isHindiBody && paras.length ? paras.slice(0, 10) : undefined,
        };
      } catch {
        results[i] = null;
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, candidates.length) }, () => worker()));
  return results;
}

async function connectorPIB(lang = "en") {
  const reg = lang === "hi" ? "48" : "3";
  const langParam = lang === "hi" ? "2" : "1";
  // PIB's redesigned homepage server-renders latest language-specific releases in ul.release_list
  // (allRel.aspx moved to client-side loading and no longer contains static PRID links).
  const listUrl = `https://www.pib.gov.in/indexd.aspx?reg=3&lang=${langParam}`;
  const html = await fetchText(listUrl, 20000);
  const $ = cheerio.load(html);

  const raw = [];
  const seen = new Set();

  const addCandidate = (a, ministry) => {
    const href = $(a).attr("href") || "";
    const pridMatch = href.match(/PRID=(\d+)/i);
    if (!pridMatch) return;
    const prid = pridMatch[1];
    if (seen.has(prid)) return;
    const title = cleanText($(a).attr("title") || $(a).text());
    if (title.length < 15) return;
    seen.add(prid);
    raw.push({
      prid,
      reg,
      langParam,
      ministry: ministry || "",
      title,
      // PressReleseDetailm.aspx renders the full server-side body; PressReleaseDetail.aspx is an empty shell.
      url: `https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=${prid}&lang=${langParam}&reg=${reg}`,
    });
  };

  $("ul.release_list li a[href*='PRID='], .mostViewedBox a[href*='PRID=']").each((_, a) => addCandidate(a));

  // Legacy markup fallback in case PIB serves the older grouped list page
  if (raw.length === 0) {
    $("h3.font104").each((_, h3) => {
      const ministry = cleanText($(h3).text());
      $(h3).nextAll("ul").first().find("li a").each((__, a) => addCandidate(a, ministry));
    });
  }

  const candidates = raw.slice(0, 30);
  const details = await fetchPIBDetails(candidates, 6);

  const mapped = candidates.map((c, i) => {
    const d = details[i] || {};
    const ministry = d.ministry || c.ministry || "Government of India";
    const isScheme = !NON_SCHEME_ORGS.test(ministry) && SCHEME_KEYWORDS.test(c.title);
    const category = isScheme ? "schemes" : "notifications";
    const excerptEn = lang === "en" ? d.excerptEn || undefined : undefined;
    const excerptHi = lang === "hi" ? d.excerptHi || undefined : undefined;

    const item = makeBaseItem({
      category,
      originalTitle: c.title,
      sourceLanguage: lang,
      organization: `PIB • ${ministry}`,
      sourceName: `PIB (${lang === "hi" ? "हिन्दी" : "English"}, Official)`,
      sourceUrl: c.url,
      publishedAt: d.publishedAt,
      excerptEn,
      excerptHi,
      importantInfo: [
        { labelEn: "Ministry / Department", labelHi: "मंत्रालय / विभाग", value: ministry },
        { labelEn: "Press Release ID", labelHi: "प्रेस विज्ञप्ति आईडी", value: `PRID ${c.prid}` },
      ],
    });
    if (lang === "en" && d.officialBodyEn?.length) item.officialBodyEn = d.officialBodyEn;
    if (lang === "hi" && d.officialBodyHi?.length) item.officialBodyHi = d.officialBodyHi;
    return { item, isScheme };
  });

  // Prefer scheme-related releases plus top general government notifications
  const schemes = mapped.filter((m) => m.isScheme).map((m) => m.item);
  const general = mapped.filter((m) => !m.isScheme).map((m) => m.item);
  return [...schemes, ...general];
}

async function fetchTrendsIndia() {
  const url = "https://trends.google.com/trending/rss?geo=IN";
  const xml = await fetchText(url, 15000);
  const $ = cheerio.load(xml, { xmlMode: true });
  const trends = [];
  $("item").each((_, item) => {
    const title = cleanText($(item).find("title").first().text());
    const link = cleanText($(item).find("link").first().text());
    const pubDate = cleanText($(item).find("pubDate").first().text());
    const traffic = cleanText($(item).find("approx_traffic").first().text()) || cleanText($(item).find("ht\\:approx_traffic, approx_traffic").first().text());
    // fallback for namespace-prefixed tag
    const approxTraffic = $(item).find("*").filter((_, el) => el.tagName && el.tagName.endsWith("approx_traffic")).first().text().trim();
    if (!title) return;
    trends.push({
      title,
      link: link || `https://trends.google.com/trends/explore?geo=IN&q=${encodeURIComponent(title)}`,
      traffic: traffic || approxTraffic || "",
      pubDate,
    });
  });
  return trends.slice(0, 20);
}

// ---------- UP Information Department Press Releases (official HTML table -> PDF links) ----------

async function connectorUPPress(kind = "cm") {
  const pageUrl =
    kind === "cm"
      ? "https://information.up.gov.in/cm_press_release_details.aspx"
      : "https://information.up.gov.in/other_press_release_details.aspx";
  const html = await fetchText(pageUrl, 25000);
  const $ = cheerio.load(html);
  const items = [];
  const seen = new Set();

  $("table tr").each((_, tr) => {
    const tds = $(tr).find("td");
    if (tds.length < 3) return;
    const title = cleanText($(tds[1]).text());
    if (title.length < 15 || title.length > 320) return;
    // Guard against legacy font encoding junk (only clean Unicode Hindi/ASCII accepted)
    const devChars = (title.match(/[\u0900-\u097F]/g) || []).length;
    if (devChars < 4 && !/[A-Za-z]{4}/.test(title)) return;
    if (!/[\u0900-\u097F]/.test(title)) return;

    const dateTxt = cleanText($(tds[2]).text());
    const publishedAt = parseDateText(dateTxt) || undefined;

    let pdfHref = "";
    $(tr).find('a[href*="UploadDocument"], button.btndownload a, a[href*=".pdf"]').each((__, a) => {
      if (pdfHref) return;
      const href = absUrl($(a).attr("href"), pageUrl);
      if (href && /\.pdf(\?|$)/i.test(href) && hostOf(href).endsWith("information.up.gov.in")) pdfHref = href;
    });
    if (!pdfHref || seen.has(pdfHref)) return;
    seen.add(pdfHref);

    let category = "notifications";
    if (/रिक्ति|भर्ती|vacancy|recruitment|नौकरी|बहाली/i.test(title)) {
      category = "jobs";
    } else if (
      /योजना|कमल|किसान|महिला|छात्र|स्कूटी|टैबलेट|आयुष्मान|रोजगार|कौशल|ऋण|सब्सिडी|पेंशन|छात्रवृत्ति|स्वास्थ्य|शिक्षा|कल्याण|आवास|सम्मान निधि|लाभ|उद्यम/i.test(
        title
      )
    ) {
      category = "schemes";
    }

    const item = makeBaseItem({
      category,
      originalTitle: title,
      sourceLanguage: "hi",
      organization: "उत्तर प्रदेश सूचना विभाग (UP Information Department)",
      sourceName: "UP Information Dept — Press Releases (Official)",
      sourceUrl: pdfHref,
      noticeUrl: pdfHref,
      publishedAt,
      importantInfo: [
        { labelEn: "Issuing Authority", labelHi: "जारी करने वाला विभाग", value: "सूचना विभाग, उत्तर प्रदेश शासन (information.up.gov.in)" },
        ...(publishedAt ? [{ labelEn: "Press Release Date", labelHi: "प्रेस विज्ञप्ति तिथि", value: dateTxt || publishedAt }] : []),
        { labelEn: "Document Format", labelHi: "दस्तावेज़ प्रारूप", value: "आधिकारिक प्रेस विज्ञप्ति PDF (PDF व्यूअर में खोलें)" },
      ],
    });
    items.push(item);
  });

  items.sort((a, b) => String(b.publishedAt || "").localeCompare(String(a.publishedAt || "")));
  return items.slice(0, 25);
}

// ---------- News On AIR (Prasar Bharati — official RSS feeds) ----------

function isoDateFromRss(pubDate) {
  if (!pubDate) return undefined;
  const dt = new Date(pubDate);
  if (Number.isNaN(dt.getTime())) return parseDateText(pubDate) || undefined;
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(dt);
  } catch {
    return dt.toISOString().slice(0, 10);
  }
}

async function connectorNOA(feedUrl) {
  const xml = await fetchText(feedUrl, 28000);
  const $ = cheerio.load(xml, { xmlMode: true });
  const items = [];
  const seen = new Set();

  $("item").each((_, node) => {
    const title = cleanText($(node).find("title").first().text());
    const link = cleanText($(node).find("link").first().text());
    const pubDate = cleanText($(node).find("pubDate").first().text());
    if (title.length < 12 || !link || !hostOf(link).endsWith("newsonair.gov.in")) return;
    if (seen.has(link)) return;
    seen.add(link);

    const contentEl = $(node)
      .find("*")
      .filter((__, el) => el.tagName && el.tagName.toLowerCase().endsWith("encoded"))
      .first();
    const rawHtml = contentEl.length ? contentEl.text() : "";
    const descText = cleanText($(node).find("description").first().text());

    let paras = [];
    if (rawHtml) {
      const $$ = cheerio.load(rawHtml);
      $$("p").each((__, p) => {
        const t = cleanText($(p).text());
        if (t.length < 45) return;
        if (/listen to the news bulletin|click here to listen|copyright|all rights reserved|download.*app|^\*\*\*/i.test(t)) return;
        if (!paras.includes(t)) paras.push(t);
      });
      if (paras.length === 0) {
        const fallback = cleanText($$("body").text());
        if (fallback.length > 80) paras = [truncateAtWord(fallback, 600)];
      }
    }

    // Split very long bulletin paragraphs into readable ~2-3 sentence chunks
    const chunkedParas = [];
    for (const p of paras) {
      if (p.length <= 650) {
        chunkedParas.push(p);
      } else {
        const sents = p.split(/(?<=[.!?])\s+(?=[A-Z"“])/);
        let cur = "";
        for (const s of sents) {
          if ((cur + " " + s).trim().length > 620 && cur) {
            chunkedParas.push(cur);
            cur = s;
          } else {
            cur = (cur + " " + s).trim();
          }
        }
        if (cur) chunkedParas.push(cur);
      }
    }
    const officialBodyEn = chunkedParas.length ? chunkedParas.slice(0, 8) : undefined;
    const excerptEn = paras.length
      ? truncateAtWord(paras.slice(0, 2).join(" "), 450)
      : descText
        ? truncateAtWord(descText, 450)
        : undefined;

    // Categorize carefully — sports results or court judgments must not land in exam `results`
    const examCtx = /exam|recruit|admission|entrance|candidate|admit card|scorecard|merit list of|written test|bharati|bharti/i.test(title);
    let category = "notifications";
    if (/admit card|hall ticket|call letter/i.test(title) && examCtx) {
      category = "admit-cards";
    } else if (/recruitment|vacan(cy|cies)|job fair|rojgar mela|rozgar mela|employment fair|bharti/i.test(title)) {
      category = "jobs";
    } else if (/result|scorecard|merit list/i.test(title) && examCtx) {
      category = "results";
    } else if (SCHEME_KEYWORDS.test(title) || /yojana|yojna|scheme|ayushman|kisan|mudra|subsid/i.test(title)) {
      category = "schemes";
    }

    const item = makeBaseItem({
      category,
      originalTitle: title,
      sourceLanguage: "en",
      organization: "Prasar Bharati — News On AIR (All India Radio)",
      sourceName: "News On AIR — Prasar Bharati (Official)",
      sourceUrl: link,
      publishedAt: isoDateFromRss(pubDate),
      excerptEn,
      importantInfo: [
        { labelEn: "Broadcaster", labelHi: "प्रसारक", value: "All India Radio / Prasar Bharati — News On AIR" },
      ],
    });
    if (officialBodyEn) item.officialBodyEn = officialBodyEn;
    items.push(item);
  });

  items.sort((a, b) => String(b.publishedAt || "").localeCompare(String(a.publishedAt || "")));
  return items.slice(0, 12);
}

// ---------- PDF Facts Extraction (unpdf — verbatim clean lines, never invented) ----------

const PDF_ALLOWED_HOSTS = /(^|\.)(nta\.ac\.in|cdnbbsr\.s3waas\.gov\.in|s3waas\.gov\.in|sbi\.co\.in|sbi\.bank\.in|upsc\.gov\.in|ibps\.in|upessc\.up\.gov\.in|dsssb\.delhi\.gov\.in)$/i;

function pdfUrlForItem(item) {
  for (const u of [item.noticeUrl, item.sourceUrl]) {
    if (u && /\.pdf(\?|$)/i.test(u) && PDF_ALLOWED_HOSTS.test(hostOf(u))) return u;
  }
  return "";
}

const PDF_ABBREV = [
  "Sr", "Jr", "Mr", "Mrs", "Ms", "Dr", "Prof", "Shri", "Sh", "Smt", "Kum", "No", "Nos", "Rs", "vs",
  "etc", "Fig", "Sec", "Dept", "Advt", "Ltd", "Pvt", "Corp", "Jan", "Feb", "Mar", "Apr", "Jun", "Jul",
  "Aug", "Sep", "Sept", "Oct", "Nov", "Dec",
];
const PDF_ABBREV_RE = new RegExp("\\b(" + PDF_ABBREV.join("|") + ")\\.(?=\\s)", "gi");
const PDF_ROMAN_RE = /\b(i|ii|iii|iv|v|vi|vii|viii|ix|x)\.(?=\s+[A-Z])/g;
const PDF_DOT_TOKEN = "QZDOTQZ";

function normalizePdfSentence(raw) {
  const s = cleanText(raw)
    .replace(/[\u00AD\u200B\u200C\u200D\uFEFF]/g, "")
    .replace(/[^\x20-\x7E\u20B9\u2010-\u2022\u2018-\u201D]/g, " ");
  return cleanText(s)
    .replace(/^(?:[ivxlcdm]+\.|[a-z]\.|\(?\d+\)|\d+\.|[-•*])\s+/i, "")
    .trim();
}

function cleanPdfSentences(pageTexts) {
  const lineFreq = new Map();
  for (const p of pageTexts.slice(0, 14)) {
    const seenInPage = new Set(String(p || "").split("\n").map(cleanText).filter((l) => l.length > 6));
    for (const l of seenInPage) lineFreq.set(l, (lineFreq.get(l) || 0) + 1);
  }
  const pageCount = Math.max(1, Math.min(14, pageTexts.length));
  const isBoilerplate = (l) =>
    lineFreq.get(l) >= Math.max(3, Math.ceil(pageCount * 0.35)) ||
    /^page\s+\d+\s*(?:of|\/)\s*\d+$/i.test(l) ||
    /^\d+$/.test(l);

  const out = [];
  const seen = new Set();
  for (const pageRaw of pageTexts.slice(0, 14)) {
    const rawPage = String(pageRaw || "").replace(/[\uE000-\uF8FF]/g, "");
    if (!rawPage.trim()) continue;
    const rawLines = rawPage.replace(/(\w)-\s*\n\s*(\w)/g, "$1$2").split("\n");

    const chunks = [];
    let cur = "";
    for (const rawL of rawLines) {
      const lineClean = cleanText(rawL.replace(/page\s+\d+\s*(?:of|\/)\s*\d+/gi, " "));
      if (!lineClean || isBoilerplate(lineClean)) continue;
      const isListStart = /^(?:[ivxlcdm]+\.|\(?\d+[.)]|[a-z][.)]|[-•*])\s+/i.test(lineClean);
      const prevEndsSentence = /[.:;!?]["”')\]]?$/.test(cur);
      if (!cur) {
        cur = lineClean;
      } else if (isListStart || (prevEndsSentence && cur.length >= 55) || cur.length >= 300) {
        chunks.push(cur);
        cur = lineClean;
      } else {
        cur += " " + lineClean;
      }
    }
    if (cur) chunks.push(cur);

    const sentences = [];
    for (const ch of chunks) {
      const protectedCh = ch
        .replace(PDF_ABBREV_RE, (m) => m.replace(/\./g, PDF_DOT_TOKEN))
        .replace(PDF_ROMAN_RE, (m) => m.replace(/\./g, PDF_DOT_TOKEN))
        .replace(/(\d)\.(?=\d)/g, "$1" + PDF_DOT_TOKEN);
      for (const pt of protectedCh.split(/(?<=[.!?])\s+(?=[A-Z"“])/)) {
        sentences.push(pt.split(PDF_DOT_TOKEN).join("."));
      }
    }

    for (const rawPart of sentences) {
      const s = normalizePdfSentence(rawPart);
      if (s.length < 26 || s.length > 330) continue;
      if (s.split(/\s+/).length < 5) continue;
      if (/(\s+\d+){4,}/.test(s) || s.includes("##")) continue;
      const letters = (s.match(/[A-Za-z]/g) || []).length;
      if (letters < s.length * 0.45) continue;
      const key = s.toLowerCase().slice(0, 75);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(s);
    }
  }
  return out;
}

function extractUrgentFromSentence(s) {
  const m = s.match(
    /\b(?:latest by|last date(?:\s+for)?|closing date|on or before|up to|upto|extended till|extended to|till)\b[^.]{0,90}?(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})/i
  );
  if (!m) return null;
  const dd = Number(m[1]);
  const mm = Number(m[2]);
  let yyyy = Number(m[3]);
  if (yyyy < 100) yyyy += 2000;
  if (dd < 1 || dd > 31 || mm < 1 || mm > 12 || yyyy < 2020 || yyyy > 2035) return null;
  const iso = `${yyyy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
  if (/correct|edit|modification|challenge|objection/i.test(s)) {
    return { iso, labelEn: "Correction / Challenge Window Closing", labelHi: "सुधार / आपत्ति विंडो अंतिम तिथि" };
  }
  if (/last date|closing date/i.test(s)) {
    return { iso, labelEn: "Closing Date Stated in PDF", labelHi: "PDF में उल्लिखित अंतिम तिथि" };
  }
  return null;
}

function buildPdfFacts(pageTexts) {
  const sentences = cleanPdfSentences(pageTexts);
  if (sentences.length < 4) return { facts: null, urgentDate: null };

  const used = new Set();
  const take = (fn, cap) => {
    const out = [];
    for (const s of sentences) {
      if (out.length >= cap) break;
      const key = s.toLowerCase().slice(0, 60);
      if (used.has(key)) continue;
      if (fn(s)) {
        used.add(key);
        out.push(s);
      }
    }
    return out;
  };

  const dateRe = /\b(?:\d{1,2}[./-]\d{1,2}[./-]\d{2,4}|\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4})\b/i;
  const fee = take(
    (s) => /\b(?:application fee|examination fee|exam fee|fee of|intimation charges|non[- ]refundable)\b/i.test(s) && /\b(?:rs\.?|₹|inr)\s*[\d,]|\d{2,6}\s*(?:\/-)?\s*(?:for|per)\b/i.test(s),
    4
  );
  const eligibility = take(
    (s) =>
      /\b(?:eligib|essential qualification|educational qualification|age limit|age relaxation|age shall|candidate must possess|minimum qualification)\b/i.test(s) &&
      !dateRe.test(s.slice(0, 40)),
    5
  );
  const documents = take(
    (s) => /\b(?:photograph|signature|thumb impression|original certificate|identity proof|photo identity|passbook|aadhaar card|document verification)\b/i.test(s),
    4
  );
  const process = take(
    (s) => /\b(?:apply online|how to apply|online registration|log in to|login to|candidate has to|candidate should|steps to|click on)\b/i.test(s),
    5
  );
  const contacts = take(
    (s) => /\b(?:helpline|helpdesk|toll[- ]free)\b/i.test(s) || /\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/i.test(s),
    3
  );
  const dates = take((s) => dateRe.test(s) && /\b(?:date|window|closing|opening|extended|schedule|exam|admit|registration|correction|shift)\b/i.test(s), 5);
  const overview = take(
    (s) => /\b(?:public notice|notification|admit card|result|recruitment|examination|vacanc|notice is hereby)\b/i.test(s) && s.length >= 45,
    3
  );

  // Urgent date: take the soonest future closing/correction date found
  const istToday = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  let urgentDate = null;
  for (const s of sentences) {
    if (!/(?:latest by|last date|closing date|extended|up to|upto|on or before|till)/i.test(s)) continue;
    const u = extractUrgentFromSentence(s);
    if (!u || u.iso < istToday) continue;
    if (!urgentDate || u.iso < urgentDate.iso) urgentDate = u;
  }

  const facts = { overview, eligibility, dates, fee, documents, process, contacts };
  const hasAny = Object.values(facts).some((arr) => arr.length > 0);
  return { facts: hasAny ? facts : null, urgentDate };
}

async function enrichWithPdfFacts(finalItems, prevItems) {
  // 1) Carry forward already-extracted pdfFacts / urgentDate from previous snapshot by URL
  const prevByUrl = new Map();
  for (const p of prevItems || []) {
    for (const u of [p.noticeUrl, p.sourceUrl]) {
      if (u && !prevByUrl.has(u)) prevByUrl.set(u, p);
    }
  }
  let carried = 0;
  for (const it of finalItems) {
    if (it.pdfFacts && it.urgentDate) continue;
    for (const u of [it.noticeUrl, it.sourceUrl]) {
      if (!u || !prevByUrl.has(u)) continue;
      const p = prevByUrl.get(u);
      if (!it.pdfFacts && p.pdfFacts) {
        it.pdfFacts = p.pdfFacts;
        carried++;
      }
      if (!it.urgentDate && p.urgentDate) it.urgentDate = p.urgentDate;
      if (!it.pdfFactsChecked && p.pdfFactsChecked) it.pdfFactsChecked = true;
      break;
    }
  }

  // 2) Fetch & parse a bounded, organisation-balanced set of newest PDFs lacking facts (works on Mac & cloud)
  const pool = finalItems
    .filter((it) => !it.pdfFacts && !it.pdfFactsChecked && pdfUrlForItem(it))
    .sort((a, b) => String(b.publishedAt || "").localeCompare(String(a.publishedAt || "")));
  const groups = new Map();
  for (const it of pool) {
    const key = /sbi/i.test(it.organization) ? "sbi" : /nta/i.test(it.organization) ? "nta" : /ibps/i.test(it.organization) ? "ibps" : /upsc/i.test(it.organization) ? "upsc" : it.organization;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(it);
  }
  const candidates = [];
  const groupLists = Array.from(groups.values());
  for (let round = 0; candidates.length < 18 && round < 10; round++) {
    for (const list of groupLists) {
      if (list[round] && candidates.length < 18) candidates.push(list[round]);
    }
  }

  let unpdfMod = null;
  try {
    unpdfMod = await import("unpdf");
  } catch {
    unpdfMod = null;
  }
  if (!unpdfMod || candidates.length === 0) {
    console.log(`PDF facts: carried forward ${carried}, fresh skipped (unpdf available: ${Boolean(unpdfMod)})`);
    return;
  }

  let parsedCount = 0;
  let index = 0;
  const concurrency = 3;
  async function worker() {
    while (index < candidates.length) {
      const it = candidates[index++];
      const url = pdfUrlForItem(it);
      try {
        const res = await fetch(url, {
          headers: { "User-Agent": USER_AGENT, Accept: "application/pdf,*/*" },
          redirect: "follow",
          signal: AbortSignal.timeout(12000),
        });
        if (!res.ok) continue;
        const len = Number(res.headers.get("content-length") || "0");
        if (len > 8 * 1024 * 1024) continue;
        const buf = await res.arrayBuffer();
        if (buf.byteLength > 8 * 1024 * 1024 || buf.byteLength < 1000) continue;
        const pdf = await unpdfMod.getDocumentProxy(new Uint8Array(buf), { verbosity: 0 });
        const { text } = await unpdfMod.extractText(pdf, { mergePages: false });
        const { facts, urgentDate } = buildPdfFacts(Array.isArray(text) ? text : [String(text)]);
        if (facts) {
          it.pdfFacts = facts;
          parsedCount++;
        }
        if (urgentDate && !it.urgentDate) it.urgentDate = urgentDate;
        it.pdfFactsChecked = true;
      } catch {
        // Silent per-PDF failure — item still renders with links & curated guidance
      }
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  console.log(`PDF facts: carried forward ${carried}, newly parsed ${parsedCount} (attempted ${candidates.length})`);
}

// ---------- PIB Official YouTube Briefings (RSS -> videos.json) ----------

async function fetchPIBVideos() {
  const url = "https://www.youtube.com/feeds/videos.xml?channel_id=UCGn6a5SI8SNlj7WylmPD6GQ";
  const xml = await fetchText(url, 15000);
  const $ = cheerio.load(xml, { xmlMode: true });
  const videos = [];
  const seen = new Set();

  $("entry").each((_, entry) => {
    const title = cleanText($(entry).find("title").first().text());
    const idEl = $(entry)
      .find("*")
      .filter((__, el) => el.tagName && el.tagName.toLowerCase().endsWith("videoid"))
      .first();
    const videoId = cleanText(idEl.text()) || cleanText($(entry).find("id").first().text()).replace(/^yt:video:/, "");
    if (!videoId || !title || seen.has(videoId)) return;
    seen.add(videoId);

    const pubRaw = cleanText($(entry).find("published").first().text());
    let publishedAt = "";
    if (pubRaw) {
      const d = new Date(pubRaw);
      if (!Number.isNaN(d.getTime())) publishedAt = d.toISOString();
    }
    const thumbEl = $(entry)
      .find("*")
      .filter((__, el) => el.tagName && el.tagName.toLowerCase().endsWith("thumbnail"))
      .first();
    const thumbAttr = thumbEl.length ? thumbEl.attr("url") : "";
    const descEl = $(entry)
      .find("*")
      .filter((__, el) => el.tagName && el.tagName.toLowerCase().endsWith("description"))
      .first();

    videos.push({
      videoId,
      title,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      publishedAt,
      thumbnail: thumbAttr || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      description: truncateAtWord(cleanText(descEl.text()), 320),
    });
  });

  return videos.slice(0, 15);
}

// ---------- Orchestration ----------


// ---------- Teaching-line official connectors (UP TGT/PGT/UPTET via UPESSC, DSSSB teaching) ----------

function parseLooseJsonPayload(raw) {
  let data = raw;
  for (let i = 0; i < 3 && typeof data === "string"; i++) {
    try {
      data = JSON.parse(data);
    } catch {
      break;
    }
  }
  return Array.isArray(data) ? data : [];
}

async function postFormJson(url, fields, timeoutMs = 20000) {
  const body = new URLSearchParams(fields).toString();
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json, text/javascript, */*; q=0.01",
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          "X-Requested-With": "XMLHttpRequest",
        },
        body,
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return parseLooseJsonPayload(await res.text());
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 700));
    }
  }
  throw lastErr || new Error("POST failed");
}

function stripHtml(html) {
  return cleanText(cheerio.load(String(html || "")).text());
}

function firstHrefFromHtml(html, baseUrl) {
  const $ = cheerio.load(String(html || ""));
  const hrefs = $("a[href]")
    .map((_, el) => $(el).attr("href") || "")
    .get()
    .filter(Boolean);
  const pdf = hrefs.find((h) => /\.pdf(\?|$)/i.test(h));
  const chosen = pdf || hrefs[0];
  return chosen ? absUrl(chosen, baseUrl) : "";
}

function classifyTeachingItem(text) {
  if (/admit\s*card|hall\s*ticket|city\s*slip|सिटी\s*स्लिप|प्रवेश[\s-]*पत्र|प्रवेश[\s-]*पत्रक/i.test(text)) return "admit-cards";
  if (/result|merit\s*list|परिणाम|मेधा\s*सूची|cut[- ]?off|कटऑफ/i.test(text)) return "results";
  if (/answer\s*key|final\s*key|उत्तरमाला|उत्तर[\s-]*कुंजी|syllabus|पाठ्यक्रम|परीक्षा\s*दिनांक|लिखित\s*परीक्षा|परीक्षा\s*तिथि|परीक्षा\s*कार्यक्रम|exam\s*date|exam\s*schedule/i.test(text)) return "exams";
  if (/याचिका|विशेष\s*अपील|उच्च\s*न्यायालय|उच्चन्यायालय|court|corrigendum|संशोधन|आपत्ति\s*करने|प्रश्न\s*आपत्ति|भ्रामक\s*सूचना|spurious|clarification|स्पष्टीकरण|शपथ\s*पत्र|आहर्ता/i.test(text)) return "notifications";
  if (/आवेदन\s*फॉर्म|ऑनलाइन\s*आवेदन|online\s*form|online\s*application|apply\s*online|online\s*registration|vacan|recruitment\s*of|भर्ती\s*पद|रिक्ति\s*पद/i.test(text)) return "jobs";
  return "notifications";
}

function isTeachingRoleText(text) {
  return /teacher|teaching|\btgt\b|\bpgt\b|assistant\s+teacher|trained\s+graduate|post\s+graduate\s+teacher|shikshak|vidyalaya|principal|headmaster|head\s*master|lecturer|शिक्षक|शिक्षकता|अध्यापक|अध्यापिका|प्रधानाचार्य|प्रधानाध्यापक|उ\.प्र\.?\s*टेट|up[\s-]?tet|प्रशिक्षित\s+स्नातक|सहायक\s+अध्यापक/i.test(text);
}

function extractDateFromLooseIso(value) {
  const s = String(value || "");
  const m = s.match(/(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : "";
}

async function connectorUPESSCTeaching() {
  const base = "https://upessc.up.gov.in";
  const adOut = [];
  const newsOut = [];
  const [ads, news] = await Promise.allSettled([
    postFormJson(`${base}/Home/Get_Advertisments`, { Action: "Get_Advertisment" }),
    postFormJson(`${base}/Home/Get_WhatsNew`, { Action: "Get_WhatsNew" }),
  ]);

  if (ads.status === "fulfilled") {
    for (const row of ads.value) {
      const title = stripHtml(row.title);
      if (!title || title.length < 8) continue;
      const noticeUrl = firstHrefFromHtml(row.title, `${base}/Home/Advertisment`);
      const applyRaw = firstHrefFromHtml(row.url, `${base}/`);
      const applyUrl = /^https:\/\/apply\.upessc\.org\//i.test(applyRaw) ? applyRaw : undefined;
      const publishedAt = extractDateFromLooseIso(row.date) || undefined;
      const sourceUrl = noticeUrl || applyUrl || `${base}/Home/Advertisment`;
      const category = classifyTeachingItem(title);
      const effectiveApply = category === "jobs" ? applyUrl : undefined;
      adOut.push(
        makeBaseItem({
          category,
          originalTitle: title,
          sourceLanguage: /[\u0900-\u097F]/.test(title) ? "hi" : "en",
          organization: "Uttar Pradesh Education Service Selection Board (UPESSC)",
          sourceName: "UPESSC — Official (UP TGT/PGT/UPTET)",
          sourceUrl,
          applyUrl: effectiveApply || undefined,
          noticeUrl: noticeUrl || undefined,
          publishedAt,
          importantInfo: [
            { labelEn: "Issuing Authority", labelHi: "जारी करने वाला प्राधिकरण", value: "Uttar Pradesh Education Service Selection Board (UPESSC)" },
            ...(effectiveApply ? [{ labelEn: "Official Apply Portal", labelHi: "आधिकारिक आवेदन पोर्टल", value: effectiveApply }] : []),
            { labelEn: "Official Notice Page", labelHi: "आधिकारिक विज्ञापन पेज", value: `${base}/Home/Advertisment` },
            { labelEn: "Verify Details", labelHi: "विवरण सत्यापित करें", value: "Eligibility, dates and vacancy count are only as stated in the official PDF notice." },
          ],
          excerptEn: `Official UPESSC (UP TGT/PGT/UPTET board) notice: ${truncateAtWord(title, 170)}. Read the linked official PDF for exact eligibility, fee, dates and vacancy details.`,
          excerptHi: `UPESSC (UP TGT/PGT/UPTET बोर्ड) का आधिकारिक विज्ञापन/सूचना: ${truncateAtWord(title, 170)}। सटीक पात्रता, शुल्क, तिथियां और रिक्ति संख्या जुड़े आधिकारिक PDF में देखें।`,
        })
      );
    }
  }

  if (news.status === "fulfilled") {
    for (const row of news.value) {
      const title = cleanText(row.notice_title_english || row.title || "");
      if (!title || title.length < 8) continue;
      const noticeUrl = firstHrefFromHtml(row.notice_details, base);
      const hasApply = /apply\.upessc\.org/i.test(String(row.notice_details || ""));
      const publishedAt = extractDateFromLooseIso(row.created_date) || undefined;
      const category = classifyTeachingItem(title);
      const sourceUrl = noticeUrl || `${base}/`;
      newsOut.push(
        makeBaseItem({
          category,
          originalTitle: title,
          sourceLanguage: /[\u0900-\u097F]/.test(title) ? "hi" : "en",
          organization: "Uttar Pradesh Education Service Selection Board (UPESSC)",
          sourceName: "UPESSC — Official (UP TGT/PGT/UPTET)",
          sourceUrl,
          applyUrl: hasApply && category === "jobs" ? "https://apply.upessc.org/" : undefined,
          noticeUrl: noticeUrl || undefined,
          publishedAt,
          importantInfo: [
            { labelEn: "Issuing Authority", labelHi: "जारी करने वाला प्राधिकरण", value: "Uttar Pradesh Education Service Selection Board (UPESSC)" },
            ...(row.department_name ? [{ labelEn: "Department", labelHi: "विभाग", value: cleanText(row.department_name) }] : []),
            { labelEn: "Official Portal", labelHi: "आधिकारिक पोर्टल", value: `${base}/` },
          ],
          excerptEn: `Latest official notice on UPESSC (UP TGT/PGT/UPTET board): ${truncateAtWord(title, 170)}. Check the official notice PDF for complete instructions.`,
          excerptHi: `UPESSC (UP TGT/PGT/UPTET बोर्ड) का नवीनतम आधिकारिक सूचना: ${truncateAtWord(title, 170)}। पूरे निर्देश के लिए आधिकारिक सूचना PDF देखें।`,
        })
      );
    }
  }

  if (adOut.length === 0 && newsOut.length === 0) {
    throw new Error("UPESSC returned no advertisement or notice items");
  }
  const sortByDate = (arr) => arr.sort((a, b) => String(b.publishedAt || "").localeCompare(String(a.publishedAt || "")));
  sortByDate(adOut);
  sortByDate(newsOut);
  return [...adOut, ...newsOut.slice(0, 28)];
}

async function connectorDSSSBTeaching() {
  const pages = ["https://dsssb.delhi.gov.in/dsssb-vacancies", "https://dsssb.delhi.gov.in/dsssb-vacancies?page=1"];
  const out = [];
  const seen = new Set();
  let fetchedAny = false;

  for (const url of pages) {
    try {
      const html = await fetchText(url, 20000);
      fetchedAny = true;
      const $ = cheerio.load(html);
      $("div.notification-view").each((_, el) => {
        const $box = $(el);
        const title = cleanText($box.find(".tab-title").first().text());
        const dateText = cleanText($box.find(".tab-date").first().text());
        if (!title || !isTeachingRoleText(title)) return;

        const parent = $box.parent();
        const hrefRaw = parent.find("a.tab-view[href]").first().attr("href") || $box.nextAll("a[href]").first().attr("href") || "";
        const pdfUrl = hrefRaw ? absUrl(hrefRaw, url) : url;
        if (seen.has(pdfUrl)) return;
        seen.add(pdfUrl);

        const dm = dateText.match(/(\d{1,2})-(\d{1,2})-(\d{4})/);
        const publishedAt = dm ? `${dm[3]}-${dm[2].padStart(2, "0")}-${dm[1].padStart(2, "0")}` : undefined;
        const category = classifyTeachingItem(title);
        out.push(
          makeBaseItem({
            category,
            originalTitle: `DSSSB Delhi: ${title}`,
            sourceLanguage: "en",
            organization: "Delhi Subordinate Services Selection Board (DSSSB)",
            sourceName: "DSSSB Delhi — Official Teaching",
            sourceUrl: pdfUrl,
            noticeUrl: pdfUrl,
            publishedAt,
            importantInfo: [
              { labelEn: "Issuing Authority", labelHi: "जारी करने वाला प्राधिकरण", value: "Delhi Subordinate Services Selection Board (DSSSB)" },
              { labelEn: "Official Vacancy Page", labelHi: "आधिकारिक रिक्ति पेज", value: "https://dsssb.delhi.gov.in/dsssb-vacancies" },
            ],
            excerptEn: `Official DSSSB Delhi vacancy/recruitment update for teaching posts: ${truncateAtWord(title, 160)}. Check the official PDF for post codes, subject-wise vacancies, eligibility and dates.`,
            excerptHi: `DSSSB Delhi की शिक्षक रिक्तियों का आधिकारिक अपडेट: ${truncateAtWord(title, 160)}। पद कोड, विषयवार रिक्तियां, पात्रता और तिथियां आधिकारिक PDF में देखें।`,
          })
        );
      });
    } catch {
      // Keep going with remaining pages
    }
  }

  if (!fetchedAny) throw new Error("DSSSB vacancies page unreachable");
  out.sort((a, b) => String(b.publishedAt || "").localeCompare(String(a.publishedAt || "")));
  return out.slice(0, 20);
}

async function connectorCTETTeaching() {
  const homeUrl = "https://ctet.nic.in/";
  const html = await fetchText(homeUrl, 20000);
  const $ = cheerio.load(html);
  const out = [];
  const seen = new Set();

  const parseExplicitLastDate = (text) => {
    const m = text.match(/(?:last\s*date|closing\s*date)\s*[:.\s-]*(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})/i);
    if (!m) return { lastDate: undefined, deadlineIso: undefined };
    let yyyy = Number(m[3]);
    if (yyyy < 100) yyyy += 2000;
    const mm = Number(m[2]);
    const dd = Number(m[1]);
    if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return { lastDate: undefined, deadlineIso: undefined };
    return {
      lastDate: `${String(dd).padStart(2, "0")}.${String(mm).padStart(2, "0")}.${yyyy}`,
      deadlineIso: `${yyyy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`,
    };
  };

  const addItem = ({ title, url, publishedAt, isPdf }) => {
    if (!title || title.length < 10 || seen.has(url)) return;
    const host = hostOf(url).replace(/^www\./, "");
    const okHost = host === "ctet.nic.in" || host === "cdnbbsr.s3waas.gov.in" || host.endsWith(".s3waas.gov.in") || host === "examinationservices.nic.in";
    if (!okHost) return;
    seen.add(url);
    const category = classifyTeachingItem(title);
    const { lastDate, deadlineIso } = parseExplicitLastDate(title);
    out.push(
      makeBaseItem({
        category,
        originalTitle: `CTET (CBSE): ${title}`,
        sourceLanguage: "en",
        organization: "Central Board of Secondary Education (CBSE) — CTET",
        sourceName: "CTET Official (CBSE)",
        sourceUrl: url,
        noticeUrl: url,
        publishedAt,
        lastDate,
        deadlineIso,
        isPdf,
        importantInfo: [
          { labelEn: "Issuing Authority", labelHi: "जारी करने वाला प्राधिकरण", value: "Central Board of Secondary Education (CBSE) — CTET Unit" },
          { labelEn: "Official CTET Website", labelHi: "आधिकारिक CTET वेबसाइट", value: "https://ctet.nic.in/" },
        ],
        excerptEn: `Official CBSE CTET update: ${truncateAtWord(title, 170)}. Refer to the linked official CTET notice for eligibility, exam pattern and instructions.`,
        excerptHi: `CBSE CTET (केंद्रीय शिक्षक पात्रता परीक्षा) का आधिकारिक अपडेट: ${truncateAtWord(title, 170)}। पात्रता, परीक्षा पद्धति और निर्देश आधिकारिक CTET सूचना में देखें।`,
      })
    );
  };

  // 1) Public Notices tab first (dated PDFs on official S3WaaS CDN -> richer facts + real dates)
  $(".vc_tta-panel").each((_, panel) => {
    const heading = cleanText($(panel).find(".vc_tta-panel-title").first().text());
    if (!/public notice/i.test(heading)) return;
    $(panel).find(".gen-list li a[href], .vc_tta-panel-body li a[href]").each((__, el) => {
      const title = cleanText($(el).text());
      const href = absUrl($(el).attr("href"), homeUrl);
      if (!/\.pdf(\?|$)/i.test(href)) return;
      const fm = href.match(/uploads\/(\d{4})\/(\d{2})\/(\d{4})(\d{2})(\d{2})\d*/);
      let publishedAt;
      if (fm) {
        const mm = Number(fm[4]);
        const dd = Number(fm[5]);
        if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) publishedAt = `${fm[3]}-${fm[4]}-${fm[5]}`;
      }
      addItem({ title, url: href, publishedAt, isPdf: true });
    });
  });

  // 2) Latest News ticker (admit cards etc.) — skip login portal links & near-duplicates already covered above
  const normTitles = new Set(out.map((it) => it.originalTitle.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, "").slice(0, 70)));
  $(".newsticker ul.slides li a[href], .newsticker a[href]").each((_, el) => {
    const title = cleanText($(el).text());
    const href = absUrl($(el).attr("href"), homeUrl);
    if (!/ctet/i.test(title)) return;
    if (/login|sign\s*in|information\s*bulletin|syllabus/i.test(title)) return;
    const key = `ctetcbse${title}`.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, "").slice(0, 70);
    if (normTitles.has(key)) return;
    normTitles.add(key);
    addItem({ title, url: href, isPdf: /\.pdf(\?|$)/i.test(href) });
  });

  return out.slice(0, 20);
}

const CONNECTORS = [
  {
    id: "upsc-exams",
    name: "UPSC Active Examinations",
    url: "https://upsc.gov.in/active-examinations/",
    categoryHint: "Jobs & Exam Dates",
    run: connectorUPSCExams,
  },
  {
    id: "upsc-results",
    name: "UPSC Recruitment Test Results",
    url: "https://upsc.gov.in/recruitment-tests/results/",
    categoryHint: "Results",
    run: connectorUPSCResults,
  },
  {
    id: "nta-notices",
    name: "NTA Official Notices (Admit Cards, Results, Answer Keys)",
    url: "https://nta.ac.in/",
    categoryHint: "Admit Cards, Results, Exams",
    run: connectorNTA,
  },
  {
    id: "ibps-official",
    name: "IBPS Official Recruitment & Results",
    url: "https://www.ibps.in/",
    categoryHint: "Banking Jobs, Results, Admit Cards",
    run: connectorIBPS,
  },
  {
    id: "sbi-jobs",
    name: "SBI Careers — Current Openings",
    url: "https://www.sbi.co.in/web/careers/current-openings",
    categoryHint: "Bank Jobs",
    run: connectorSBIJobs,
  },
  {
    id: "sbi-results",
    name: "SBI Careers — Recruitment Results Archive",
    url: "https://www.sbi.co.in/web/careers/recruitment-results-archive",
    categoryHint: "Bank Results",
    run: connectorSBIResults,
  },
  {
    id: "pib-en",
    name: "Press Information Bureau — English Releases",
    url: "https://www.pib.gov.in/indexd.aspx?reg=3&lang=1",
    categoryHint: "Schemes & Govt Notifications (EN)",
    run: () => connectorPIB("en"),
  },
  {
    id: "pib-hi",
    name: "Press Information Bureau — हिन्दी प्रेस विज्ञप्ति",
    url: "https://www.pib.gov.in/indexd.aspx?reg=3&lang=2",
    categoryHint: "Schemes & Govt Notifications (HI)",
    run: () => connectorPIB("hi"),
  },
  {
    id: "up-cm-press",
    name: "UP Information Department — CM Press Releases",
    url: "https://information.up.gov.in/cm_press_release_details.aspx",
    categoryHint: "UP Schemes, Bharti & Official Press Releases (Hindi PDF)",
    run: () => connectorUPPress("cm"),
  },
  {
    id: "up-other-press",
    name: "UP Information Department — Department Press Releases",
    url: "https://information.up.gov.in/other_press_release_details.aspx",
    categoryHint: "UP Govt Department Press Releases (Hindi PDF)",
    run: () => connectorUPPress("other"),
  },
  {
    id: "upessc-teaching",
    name: "UPESSC — UP TGT/PGT/UPTET Official API",
    url: "https://upessc.up.gov.in/Home/Advertisment",
    categoryHint: "UP TGT/PGT Teaching Jobs, Admit Cards & Results",
    run: connectorUPESSCTeaching,
  },
  {
    id: "ctet-official",
    name: "CTET — CBSE Official Notices & Admit Cards",
    url: "https://ctet.nic.in/",
    categoryHint: "CTET Exam, Admit Cards & Teacher Eligibility",
    run: connectorCTETTeaching,
  },
  {
    id: "dsssb-teaching",
    name: "DSSSB — Official Teaching Vacancies",
    url: "https://dsssb.delhi.gov.in/dsssb-vacancies",
    categoryHint: "Delhi Teaching Jobs (TGT/PGT/Assistant Teacher)",
    run: connectorDSSSBTeaching,
  },
  {
    id: "noa-national",
    name: "News On AIR — National News (Prasar Bharati)",
    url: "https://newsonair.gov.in/category/national/feed/",
    categoryHint: "Official Government & National News",
    run: () => connectorNOA("https://newsonair.gov.in/category/national/feed/"),
  },
  {
    id: "noa-regional",
    name: "News On AIR — Regional News (Prasar Bharati)",
    url: "https://newsonair.gov.in/category/regional-news/feed/",
    categoryHint: "Official State / Regional Government News",
    run: () => connectorNOA("https://newsonair.gov.in/category/regional-news/feed/"),
  },
  {
    id: "sarkariresult-api",
    name: "Sarkari Result — SarkariResult.com Feed",
    url: "https://www.sarkariresult.com/",
    categoryHint: "Latest Jobs, Results, Admit Cards, Answer Keys, Syllabus, Admissions",
    official: false,
    timeoutMs: 190000,
    run: () =>
      fetchSarkariResultItems({
        limit: 750,
        detailBudget: 240,
        timeoutBudgetMs: 150000,
      }),
  },
];

async function main() {
  const started = Date.now();
  mkdirSync(OUT_DIR, { recursive: true });

  const sourceReports = [];
  const allItems = [];

  const settled = await Promise.allSettled(
    CONNECTORS.map(async (c) => {
      const t0 = Date.now();
      try {
        const limitMs = c.timeoutMs || 45000;
        const timeoutGuard = new Promise((_, reject) =>
          setTimeout(() => reject(new Error(`Connector timed out after ${Math.round(limitMs / 1000)}s`)), limitMs).unref()
        );
        const items = await Promise.race([c.run(), timeoutGuard]);
        return { c, ok: true, items, ms: Date.now() - t0 };
      } catch (err) {
        return { c, ok: false, error: err instanceof Error ? err.message : String(err), ms: Date.now() - t0, items: [] };
      }
    })
  );

  for (const s of settled) {
    const r = s.status === "fulfilled" ? s.value : null;
    if (!r || !r.ok) {
      const id = r?.c?.id || "unknown";
      const c = CONNECTORS.find((x) => x.id === id);
      console.log(`✖ ${c?.id || id}: failed — ${r?.error || "unknown error"} (will retain previous items for this feed)`);
      sourceReports.push({
        id: c?.id || id,
        name: c?.name || id,
        url: c?.url || "",
        domain: hostOf(c?.url || ""),
        categoryHint: c?.categoryHint || "",
        official: c?.official !== false,
        status: "error",
        itemsCount: 0,
        durationMs: r?.ms || 0,
        fetchedAt: new Date().toISOString(),
        error: r?.error || (s.reason && String(s.reason)) || "Unknown error",
      });
      continue;
    }

    console.log(`✔ ${r.c.id}: ${r.items.length} items (${r.ms}ms)`);
    sourceReports.push({
      id: r.c.id,
      name: r.c.name,
      url: r.c.url,
      domain: hostOf(r.c.url),
      categoryHint: r.c.categoryHint,
      official: r.c.official !== false,
      status: r.items.length > 0 ? "ok" : "empty",
      itemsCount: r.items.length,
      durationMs: r.ms,
      fetchedAt: new Date().toISOString(),
      error: null,
    });
    for (const it of r.items) {
      it.feedId = r.c.id;
      allItems.push(it);
    }
  }

  // Dedupe by stable identity (sourceUrl + original title) and slug
  const bySlug = new Map();
  const slugOwners = new Set();
  const normSeen = new Set();
  for (const item of allItems) {
    const normKey = `${item.category}:${item.originalTitle.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, "").slice(0, 80)}`;
    if (normSeen.has(normKey) && bySlug.has(item.slug) === false) {
      // keep both only if distinct URLs and short generic titles differ enough
      if (normKey.length > 30) continue;
    }
    normSeen.add(normKey);
    const idKey = `${item.sourceUrl}|${String(item.originalTitle || "").slice(0, 90)}`;
    if (slugOwners.has(item.slug) || bySlug.has(idKey)) continue;
    slugOwners.add(item.slug);
    bySlug.set(idKey, item);
  }

  const dedupedAll = Array.from(bySlug.values());

  // Cross-source dedupe: official connectors win over SarkariResult items when they point
  // to the exact same notice/result document or have near-identical titles in the same category.
  const canonicalUrlKey = (u) => {
    if (!u || typeof u !== "string") return "";
    try {
      const parsed = new URL(u);
      if (!/^https?:$/.test(parsed.protocol)) return "";
      parsed.hash = "";
      parsed.hostname = parsed.hostname.replace(/^www\./, "").toLowerCase();
      parsed.pathname = parsed.pathname.replace(/\/+$/, "").toLowerCase();
      const genericPaths = new Set(["", "/", "/allnotifications.aspx", "/latest-announcements", "/home", "/index.html"]);
      if (genericPaths.has(parsed.pathname)) return "";
      return parsed.toString();
    } catch {
      return "";
    }
  };
  const STOP_TITLE_WORDS = new Set([
    "the", "and", "for", "with", "from", "online", "form", "apply", "post", "posts", "vacancy",
    "vacancies", "notification", "recruitment", "download", "sarkari", "result", "advt", "exam",
    "examination", "2024", "2025", "2026", "2027", "various", "official", "www", "com",
  ]);
  const titleTokens = (s) =>
    new Set(
      String(s || "")
        .toLowerCase()
        .replace(/[^a-z0-9\u0900-\u097f\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 2 && !STOP_TITLE_WORDS.has(w) && !/^\d+$/.test(w))
    );
  const jaccard = (a, b) => {
    if (!a.size || !b.size) return 0;
    let inter = 0;
    for (const x of a) if (b.has(x)) inter++;
    return inter / (a.size + b.size - inter);
  };

  const officialNoticeKeys = new Set();
  const officialByCat = new Map();
  for (const it of dedupedAll) {
    if (it.feedId === "sarkariresult-api") continue;
    for (const u of [it.noticeUrl, it.sourceUrl]) {
      const k = canonicalUrlKey(u);
      if (k) officialNoticeKeys.add(k);
    }
    if (!officialByCat.has(it.category)) officialByCat.set(it.category, []);
    officialByCat.get(it.category).push({ item: it, tokens: titleTokens(it.originalTitle || it.titleEn) });
  }

  let srCrossDropped = 0;
  const deduped = dedupedAll.filter((it) => {
    if (it.feedId !== "sarkariresult-api") return true;
    for (const u of [it.noticeUrl, it.sourceUrl]) {
      const k = canonicalUrlKey(u);
      if (k && officialNoticeKeys.has(k)) {
        srCrossDropped++;
        return false;
      }
    }
    const sTokens = titleTokens(it.originalTitle || it.titleEn);
    const peers = officialByCat.get(it.category) || [];
    for (const p of peers) {
      if (jaccard(sTokens, p.tokens) >= 0.82) {
        srCrossDropped++;
        return false;
      }
    }
    return true;
  });
  if (srCrossDropped > 0) {
    console.log(`ℹ Cross-source dedupe: ${srCrossDropped} SR items merged into existing official-feed items`);
  }

  // Preserve previous fetch data ONLY for feeds that failed entirely this run (matched by connector feedId)
  const LEGACY_SOURCE_FEEDS = {
    "UPSC (Official)": ["upsc-exams", "upsc-results"],
    "NTA (Official)": ["nta-notices"],
    "IBPS (Official)": ["ibps-official"],
    "SBI Careers (Official)": ["sbi-jobs", "sbi-results"],
    "UP Information Dept — Press Releases (Official)": ["up-cm-press", "up-other-press"],
    "News On AIR — Prasar Bharati (Official)": ["noa-national", "noa-regional"],
    "PIB (English, Official)": ["pib-en"],
    "PIB (हिन्दी, Official)": ["pib-hi"],
  };
  const identityOf = (item) => `${item.sourceUrl}|${String(item.originalTitle || "").slice(0, 90)}`;
  const fixPibUrl = (u) => (typeof u === "string" ? u.replace("PressReleaseDetail.aspx", "PressReleseDetailm.aspx") : u);
  let finalItems = deduped.map((it) => ({
    ...it,
    sourceUrl: fixPibUrl(it.sourceUrl),
    noticeUrl: fixPibUrl(it.noticeUrl),
  }));
  const updatesPath = path.join(OUT_DIR, "updates.json");
  let prevItems = [];
  if (existsSync(updatesPath)) {
    try {
      const parsedPrev = JSON.parse(readFileSync(updatesPath, "utf8"));
      if (Array.isArray(parsedPrev)) {
        prevItems = parsedPrev;
        const okFeedIds = new Set(sourceReports.filter((s) => s.status === "ok").map((s) => s.id));
        const existingIdentities = new Set(finalItems.map(identityOf));
        const existingSlugs = new Set(finalItems.map((x) => x.slug));
        const PIB_FEEDS = new Set(["pib-en", "pib-hi"]);
        const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
        const nowMs = Date.now();
        const isRecent = (p) => {
          const t = Date.parse(p.publishedAt || "") || Date.parse(p.fetchedAt || "") || 0;
          return t > 0 && nowMs - t <= sevenDaysMs;
        };

        // Rolling 7-day archive for PIB: homepage exposes only the latest ~15 releases per language,
        // so merge fresh items with still-recent archived PIB items (prioritizing scheme items).
        const retainedPib = prevItems
          .map((p) => ({ ...p, sourceUrl: fixPibUrl(p.sourceUrl), noticeUrl: fixPibUrl(p.noticeUrl) }))
          .filter((p) => {
            const feeds = p.feedId ? [p.feedId] : (LEGACY_SOURCE_FEEDS[p.sourceName] || []);
            const f = feeds[0];
            if (!PIB_FEEDS.has(f) || !isRecent(p)) return false;
            if (existingIdentities.has(identityOf(p)) || existingSlugs.has(p.slug)) return false;
            return true;
          });
        retainedPib.sort((a, b) => {
          const as = a.category === "schemes" ? 1 : 0;
          const bs = b.category === "schemes" ? 1 : 0;
          if (as !== bs) return bs - as;
          return String(b.publishedAt || "").localeCompare(String(a.publishedAt || ""));
        });
        const pibRetainedCount = { "pib-en": finalItems.filter((x) => x.feedId === "pib-en").length, "pib-hi": finalItems.filter((x) => x.feedId === "pib-hi").length };
        const pibCapPerFeed = 40;
        for (const p of retainedPib) {
          const f = p.feedId || "pib-en";
          if (pibRetainedCount[f] >= pibCapPerFeed) continue;
          pibRetainedCount[f] += 1;
          existingIdentities.add(identityOf(p));
          existingSlugs.add(p.slug);
          finalItems.push({ ...p, feedId: f });
        }

        // Standard outage preservation for non-PIB feeds that failed this run
        for (const rawP of prevItems) {
          if (rawP.feedId === "sarkariresult-api") continue; // handled in bounded SR archive below
          const p = { ...rawP, sourceUrl: fixPibUrl(rawP.sourceUrl), noticeUrl: fixPibUrl(rawP.noticeUrl) };
          const feeds = p.feedId ? [p.feedId] : (LEGACY_SOURCE_FEEDS[p.sourceName] || null);
          if (!feeds || PIB_FEEDS.has(feeds[0])) continue;
          if (feeds.some((f) => okFeedIds.has(f))) continue;
          if (existingIdentities.has(identityOf(p)) || existingSlugs.has(p.slug)) continue;
          existingIdentities.add(identityOf(p));
          existingSlugs.add(p.slug);
          finalItems.push({ ...p, feedId: feeds[0] });
        }

        // Bounded SarkariResult archive retention (keeps cloud & local feeder SR snapshots converged,
        // and preserves still-relevant SR items that rotated off the current discovery window).
        const SR_MAX_TOTAL = 800;
        const SR_ARCHIVE_MS = 35 * 24 * 60 * 60 * 1000;
        let srCount = finalItems.filter((x) => x.feedId === "sarkariresult-api").length;
        const srRefSeen = new Set(finalItems.map((x) => x.referenceUrl).filter(Boolean));
        const retainedSr = prevItems
          .filter((p) => p && (p.feedId === "sarkariresult-api" || (p.referenceUrl && String(p.sourceName || "").includes("Sarkari Result"))))
          .map((p) => ({
            ...p,
            feedId: "sarkariresult-api",
            referenceUrl: p.referenceUrl || (isSarkariResultUrl(p.sourceUrl) ? p.sourceUrl : undefined),
            pdfFactsChecked: true,
          }))
          .filter((p) => {
            if (existingIdentities.has(identityOf(p)) || existingSlugs.has(p.slug)) return false;
            if (p.referenceUrl && srRefSeen.has(p.referenceUrl)) return false;
            const seenMs = Date.parse(p.fetchedAt || "") || Date.parse(p.publishedAt || "") || 0;
            const futureDeadline = p.deadlineIso ? Date.parse(p.deadlineIso) >= nowMs - 86400000 : false;
            return (seenMs > 0 && nowMs - seenMs <= SR_ARCHIVE_MS) || futureDeadline;
          })
          .sort((a, b) => String(b.publishedAt || "").localeCompare(String(a.publishedAt || "")));

        let srRetained = 0;
        for (const p of retainedSr) {
          if (srCount >= SR_MAX_TOTAL) break;
          existingIdentities.add(identityOf(p));
          existingSlugs.add(p.slug);
          if (p.referenceUrl) srRefSeen.add(p.referenceUrl);
          finalItems.push(p);
          srCount++;
          srRetained++;
        }
        if (srRetained > 0) console.log(`ℹ SarkariResult archive: retained ${srRetained} recent SR items from previous snapshot`);
      }
    } catch (retErr) {
      console.warn(`⚠ Previous snapshot retention warning: ${retErr instanceof Error ? retErr.message : String(retErr)}`);
    }
  }

  // Extract verbatim key facts from official PDFs (with carry-forward across runs)
  await enrichWithPdfFacts(finalItems, prevItems);

  // Final guarantee: no duplicate slugs (protects generateStaticParams & sitemap)
  const slugSeen = new Set();
  for (const it of finalItems) {
    if (!slugSeen.has(it.slug)) {
      slugSeen.add(it.slug);
      continue;
    }
    const base = it.slug;
    let n = 1;
    while (slugSeen.has(`${base}-${shortHash(it.sourceUrl + n).slice(0, 4)}`)) n++;
    it.slug = `${base}-${shortHash(it.sourceUrl + n).slice(0, 4)}`;
    slugSeen.add(it.slug);
  }

  let trends = [];
  let trendsError = null;
  try {
    trends = await fetchTrendsIndia();
    console.log(`✔ google-trends-in: ${trends.length} trends`);
  } catch (e) {
    trendsError = e instanceof Error ? e.message : String(e);
    const tPath = path.join(OUT_DIR, "trends.json");
    if (existsSync(tPath)) trends = JSON.parse(readFileSync(tPath, "utf8"));
    console.log(`✖ google-trends-in failed: ${trendsError} (using cached: ${trends.length})`);
  }

  sourceReports.push({
    id: "google-trends-in",
    name: "Google Trends — India Daily Trending Searches (Topic discovery only)",
    url: "https://trends.google.com/trending/rss?geo=IN",
    domain: "trends.google.com",
    categoryHint: "Trending Discovery",
    official: false,
    status: trends.length > 0 ? (trendsError ? "cached" : "ok") : "error",
    itemsCount: trends.length,
    durationMs: 0,
    fetchedAt: new Date().toISOString(),
    error: trendsError,
  });

  const meta = {
    lastRunAt: new Date().toISOString(),
    durationMs: Date.now() - started,
    totalItems: finalItems.length,
    categoryCounts: finalItems.reduce((acc, it) => {
      acc[it.category] = (acc[it.category] || 0) + 1;
      return acc;
    }, {}),
    sources: sourceReports,
  };

  sortItemsByDate(finalItems);
  writeFileSync(updatesPath, JSON.stringify(finalItems, null, 2) + "\n");
  writeFileSync(path.join(OUT_DIR, "trends.json"), JSON.stringify(trends, null, 2) + "\n");
  writeFileSync(path.join(OUT_DIR, "meta.json"), JSON.stringify(meta, null, 2) + "\n");

  // Refresh official PIB YouTube briefings (separate from job/exam categories)
  const videosPath = path.join(OUT_DIR, "videos.json");
  try {
    const videos = await fetchPIBVideos();
    if (videos.length >= 3) {
      writeFileSync(videosPath, JSON.stringify(videos, null, 2) + "\n");
      console.log(`✔ pib-youtube: ${videos.length} videos`);
    } else if (existsSync(videosPath)) {
      console.log(`✔ pib-youtube: 0 new items (keeping cached videos.json)`);
    }
  } catch (err) {
    console.log(`✖ pib-youtube failed: ${err instanceof Error ? err.message : String(err)} (keeping cached videos.json)`);
  }

  console.log(`\nDone in ${meta.durationMs}ms — total items: ${finalItems.length}`);
  console.log("Category counts:", meta.categoryCounts);
}

main().catch((err) => {
  console.error("Ingestion failed:", err);
  process.exit(1);
});
