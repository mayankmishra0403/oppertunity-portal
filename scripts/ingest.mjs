#!/usr/bin/env node
/**
 * Opportunity (oppertunity.xyz) — Automated Official-Source Ingestion Engine
 *
 * Pulls live data ONLY from whitelisted official government domains + Google Trends India RSS.
 * - Never scrapes third-party aggregators (e.g. sarkariresult.com).
 * - Deduplicates by canonical URL/title and generates stable slugs.
 * - Produces bilingual UI fields (native official text preserved verbatim in `originalTitle`).
 * - Writes:
 *     src/data/updates.json
 *     src/data/trends.json
 *     src/data/meta.json
 *
 * Run:  node scripts/ingest.mjs
 * Schedule automatically with .github/workflows/auto-ingest.yml (every 30 min) or local cron.
 */

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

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

  const enTemplates = {
    jobs: `${organization} has released an official recruitment update: "${shortTitleEn}".`,
    results: `${organization} has published an official result notice: "${shortTitleEn}".`,
    "admit-cards": `${organization} has released an official admit card / exam notice: "${shortTitleEn}".`,
    schemes: `${organization} (Government of India) has shared an update related to government schemes and public welfare: "${shortTitleEn}".`,
    exams: `${organization} has published an official examination notice: "${shortTitleEn}".`,
    notifications: `${organization} (Government of India) has issued an official release: "${shortTitleEn}".`,
  };
  const hiTemplates = {
    jobs: `${organization} द्वारा भर्ती संबंधी आधिकारिक जानकारी जारी की गई है: "${shortTitleHi}"।`,
    results: `${organization} ने परिणाम से संबंधित आधिकारिक सूचना जारी की है: "${shortTitleHi}"।`,
    "admit-cards": `${organization} ने प्रवेश पत्र / परीक्षा संबंधी आधिकारिक सूचना जारी की है: "${shortTitleHi}"।`,
    schemes: `भारत सरकार (${organization}) ने सरकारी योजनाओं और जनकल्याण से संबंधित आधिकारिक अपडेट साझा किया है: "${shortTitleHi}"।`,
    exams: `${organization} ने परीक्षा संबंधी आधिकारिक सूचना जारी की है: "${shortTitleHi}"।`,
    notifications: `भारत सरकार (${organization}) ने एक आधिकारिक प्रेस विज्ञप्ति जारी की है: "${shortTitleHi}"।`,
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

  summaryEn += ` Always verify full details, eligibility and instructions on the official source (${domain}).`;
  summaryHi += ` पूरी जानकारी, पात्रता और निर्देशों के लिए आधिकारिक स्रोत (${domain}) पर अवश्य जांच करें।`;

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
        root.find("p").each((_, p) => {
          const t = cleanText($(p).text());
          if (t.length < 55) return;
          if (/press information bureau|all rights reserved|cookies|help|sitemap|follow us|the website belongs to|site is hosted by|https?:\/\/|^\*\*\*/i.test(t)) return;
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
      url: `https://www.pib.gov.in/PressReleaseDetail.aspx?PRID=${prid}&lang=${langParam}&reg=${reg}`,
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

    return {
      item: makeBaseItem({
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
      }),
      isScheme,
    };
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

// ---------- Orchestration ----------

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
        const items = await c.run();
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
      sourceReports.push({
        id: c?.id || id,
        name: c?.name || id,
        url: c?.url || "",
        domain: hostOf(c?.url || ""),
        categoryHint: c?.categoryHint || "",
        official: true,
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
      official: true,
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

  const deduped = Array.from(bySlug.values());

  // Preserve previous fetch data ONLY for feeds that failed entirely this run (matched by connector feedId)
  const LEGACY_SOURCE_FEEDS = {
    "UPSC (Official)": ["upsc-exams", "upsc-results"],
    "NTA (Official)": ["nta-notices"],
    "IBPS (Official)": ["ibps-official"],
    "SBI Careers (Official)": ["sbi-jobs", "sbi-results"],
    "PIB (English, Official)": ["pib-en"],
    "PIB (हिन्दी, Official)": ["pib-hi"],
  };
  const identityOf = (item) => `${item.sourceUrl}|${String(item.originalTitle || "").slice(0, 90)}`;
  let finalItems = deduped;
  const updatesPath = path.join(OUT_DIR, "updates.json");
  if (existsSync(updatesPath)) {
    try {
      const prev = JSON.parse(readFileSync(updatesPath, "utf8"));
      if (Array.isArray(prev)) {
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
        const retainedPib = prev.filter((p) => {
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
        for (const p of prev) {
          const feeds = p.feedId ? [p.feedId] : (LEGACY_SOURCE_FEEDS[p.sourceName] || null);
          if (!feeds || PIB_FEEDS.has(feeds[0])) continue;
          if (feeds.some((f) => okFeedIds.has(f))) continue;
          if (existingIdentities.has(identityOf(p)) || existingSlugs.has(p.slug)) continue;
          existingIdentities.add(identityOf(p));
          existingSlugs.add(p.slug);
          finalItems.push({ ...p, feedId: feeds[0] });
        }
      }
    } catch {
      // ignore corrupt previous cache
    }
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

  console.log(`\nDone in ${meta.durationMs}ms — total items: ${finalItems.length}`);
  console.log("Category counts:", meta.categoryCounts);
}

main().catch((err) => {
  console.error("Ingestion failed:", err);
  process.exit(1);
});
