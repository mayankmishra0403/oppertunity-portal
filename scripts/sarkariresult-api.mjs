#!/usr/bin/env node
/**
 * SarkariResult.com Connector (WP REST discovery + homepage board feed + detail table parser)
 *
 * - Discovery:
 *     1) WordPress REST API (/wp-json/wp/v2/posts) ordered by `modified` and `date`
 *     2) Homepage category boards (Result, Admit Card, Latest Job, Answer Key, Syllabus,
 *        Admission, Certificate, Outsourcing / Offline Jobs, Important)
 * - Detail extraction from the post's own HTML tables (WP content.rendered is empty on this site).
 * - Validates that a detail page actually contains notice tables (rejects archive pages like /result/).
 * - Persistent disk cache at src/data/sr-cache.json (12h freshness window, modified-date aware)
 *   with a per-run network detail fetch budget so ingestion stays well inside CI time limits.
 *
 * Exports: fetchSarkariResultItems(options)
 * CLI:     node scripts/sarkariresult-api.mjs --limit 30
 */

import { mkdirSync, readFileSync, writeFileSync, renameSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import * as cheerio from "cheerio";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DEFAULT_CACHE_PATH = path.join(ROOT, "src", "data", "sr-cache.json");

const BASE = "https://www.sarkariresult.com";
const WP_API = `${BASE}/wp-json/wp/v2`;
const PARSER_VERSION = 2;

const CHROME_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const MONTHS = {
  jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
  jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
};

const BOARD_HOME_PATHS = new Set([
  "/result/",
  "/admitcard/",
  "/admit-card/",
  "/latestjob/",
  "/job/",
  "/answerkey/",
  "/answer-key/",
  "/syllabus/",
  "/admission/",
  "/certificate/",
  "/outsourcing/",
  "/important/",
]);

const BOARD_HINT_MAP = {
  result: "results",
  admitcard: "admit-cards",
  "admit card": "admit-cards",
  latestjob: "jobs",
  "latest job": "jobs",
  job: "jobs",
  answerkey: "exams",
  "answer key": "exams",
  syllabus: "exams",
  admission: "exams",
  certificate: "notifications",
  outsourcing: "jobs",
  "outsourcing / offline jobs": "jobs",
  important: "notifications",
};

// ---------- Generic helpers ----------

function cleanText(str) {
  return (str || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&rsquo;|&lsquo;/gi, "'")
    .replace(/&ldquo;|&rdquo;/gi, '"')
    .replace(/&ndash;/gi, "–")
    .replace(/&reg;|®/g, "")
    .replace(/[\u00a0\s]+/g, " ")
    .trim();
}

function truncateWord(text, max) {
  const t = cleanText(text);
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const idx = cut.lastIndexOf(" ");
  return (idx > max * 0.6 ? cut.slice(0, idx) : cut).replace(/[,;:.\-–—]+$/, "") + "…";
}

function shortHash(input) {
  return createHash("sha1").update(input).digest("hex").slice(0, 6);
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

function normalizeUrl(raw) {
  if (!raw) return "";
  try {
    // Strip encoded trailing spaces SR sometimes leaves in href attributes
    const cleaned = decodeURI(raw.replace(/(?:%20)+$/gi, "").trim()).replace(/[\u00a0\s]+$/g, "");
    const u = new URL(cleaned, BASE);
    u.hash = "";
    u.hostname = u.hostname.toLowerCase();
    if (u.hostname === "sarkariresult.com") u.hostname = "www.sarkariresult.com";
    u.pathname = u.pathname.replace(/\/+/g, "/").replace(/\/+$/, "") + (u.pathname.endsWith(".pdf") || u.pathname.endsWith(".aspx") || u.search ? "" : "/");
    return u.toString();
  } catch {
    return "";
  }
}

function canonicalCompareUrl(url) {
  try {
    const u = new URL(url);
    u.hash = "";
    u.hostname = u.hostname.replace(/^www\./, "").toLowerCase();
    u.pathname = u.pathname.replace(/\/+$/, "").toLowerCase();
    return u.toString().toLowerCase();
  } catch {
    return (url || "").toLowerCase().replace(/\/+$/, "");
  }
}

function isSrHost(url) {
  const h = hostOf(url);
  return h === "sarkariresult.com" || h.endsWith(".sarkariresult.com");
}

function isSrNetworkHost(url) {
  const h = hostOf(url);
  return (
    isSrHost(url) ||
    /(^|\.)(sarkariresults\.org\.in|sarkariresults\.com|rojgarresult\.com|sarkariresult\.net|sarkariresult\.org)$/i.test(h)
  );
}

function isPromoHost(url) {
  const h = hostOf(url);
  return (
    !h ||
    /(^|\.)(youtube\.com|youtu\.be|t\.me|telegram\.me|telegram\.org|whatsapp\.com|wa\.me|play\.google\.com|itunes\.apple\.com|apps\.apple\.com|facebook\.com|fb\.com|instagram\.com|twitter\.com|x\.com|linkedin\.com|sarkariresult\.tools|sarkariresultportal\.com|sarkariresults\.tools)$/i.test(h) ||
    /sarkariresult.*\.(tools|portal)$/i.test(h)
  );
}

function isPdfLike(url) {
  if (!url) return false;
  return /\.pdf($|\?)/i.test(url) || /viewpdf\.aspx|downloadpdf|getpdf/i.test(url);
}

function parseDateText(raw) {
  if (!raw) return null;
  const s = String(raw).trim();
  const m1 = s.match(/\b(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})\b/);
  if (m1) {
    const mon = MONTHS[m1[2].slice(0, 3).toLowerCase()];
    if (mon) return `${m1[3]}-${mon}-${m1[1].padStart(2, "0")}`;
  }
  const m2 = s.match(/\b(\d{1,2})[.\/-](\d{1,2}|[A-Za-z]{3})[.\/-](\d{4}|\d{2})\b/);
  if (m2) {
    const dd = m2[1].padStart(2, "0");
    let mm = m2[2];
    if (/[A-Za-z]/.test(mm)) mm = MONTHS[mm.slice(0, 3).toLowerCase()] || "";
    const yyyy = m2[3].length === 2 ? `20${m2[3]}` : m2[3];
    if (mm && Number(mm) >= 1 && Number(mm) <= 12 && Number(dd) >= 1 && Number(dd) <= 31) {
      return `${yyyy}-${mm}-${dd}`;
    }
  }
  const iso = s.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
  if (iso) return iso[0];
  return null;
}

function parsePublishedIso(raw) {
  const s = cleanText(raw);
  const isoDate = parseDateText(s);
  if (!isoDate) return null;
  const timeMatch = s.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (timeMatch) {
    let hr = Number(timeMatch[1]) % 24;
    const min = timeMatch[2];
    const ampm = (timeMatch[3] || "").toUpperCase();
    if (ampm === "PM" && hr < 12) hr += 12;
    if (ampm === "AM" && hr === 12) hr = 0;
    return `${isoDate}T${String(hr).padStart(2, "0")}:${min}:00+05:30`;
  }
  return `${isoDate}T09:00:00+05:30`;
}

async function fetchRemoteText(url, timeoutMs = 22000, accept = "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8") {
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": CHROME_UA,
          Accept: accept,
          "Accept-Language": "en-IN,en;q=0.9,hi;q=0.8",
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
        },
        redirect: "follow",
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      if (!text || text.length < 100) throw new Error("Empty response body");
      return text;
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
    }
  }
  throw lastErr;
}

// ---------- Bilingual helpers (fact-restatement only) ----------

const HI_PHRASE_MAP = [
  [/preliminary examination test/gi, "प्रारंभिक परीक्षा (PET)"],
  [/online form/gi, "ऑनलाइन फॉर्म"],
  [/offline form/gi, "ऑफलाइन फॉर्म"],
  [/apply online/gi, "ऑनलाइन आवेदन"],
  [/apply offline/gi, "ऑफलाइन आवेदन"],
  [/admit cards?/gi, "प्रवेश पत्र (Admit Card)"],
  [/hall tickets?/gi, "हॉल टिकट"],
  [/answer keys?/gi, "उत्तर कुंजी (Answer Key)"],
  [/score ?cards?/gi, "स्कोरकार्ड (Score Card)"],
  [/result/gi, "रिजल्ट (Result)"],
  [/merit lists?/gi, "मेरिट सूची"],
  [/cut\s*off/gi, "कटऑफ"],
  [/recruitment/gi, "भर्ती"],
  [/vacancies/gi, "रिक्तियां"],
  [/vacancy/gi, "रिक्ति"],
  [/various posts?/gi, "विभिन्न पद"],
  [/various post/gi, "विभिन्न पद"],
  [/syllabus/gi, "सिलेबस (Syllabus)"],
  [/exam pattern/gi, "परीक्षा पैटर्न"],
  [/exam date/gi, "परीक्षा तिथि"],
  [/exam schedule/gi, "परीक्षा कार्यक्रम"],
  [/exam city/gi, "परीक्षा केंद्र शहर"],
  [/city intimation/gi, "शहर सूचना पर्ची"],
  [/admission/gi, "प्रवेश (Admission)"],
  [/last date/gi, "अंतिम तिथि"],
  [/important dates?/gi, "महत्वपूर्ण तिथियां"],
  [/application fee/gi, "आवेदन शुल्क"],
  [/age limit/gi, "आयु सीमा"],
  [/eligibility/gi, "पात्रता (Eligibility)"],
  [/notification/gi, "नोटिफिकेशन"],
  [/correction/gi, "सुधार (Correction)"],
  [/edit\s*\/\s*correction form/gi, "संशोधन फॉर्म"],
  [/certificate/gi, "प्रमाण पत्र (Certificate)"],
  [/e-?certificate/gi, "ई-प्रमाण पत्र"],
  [/interview/gi, "साक्षात्कार"],
  [/document verification/gi, "दस्तावेज़ सत्यापन"],
  [/document uploading/gi, "दस्तावेज़ अपलोड"],
  [/objection/gi, "आपत्ति"],
  [/final/gi, "अंतिम"],
  [/provisional/gi, "अस्थायी"],
  [/revised/gi, "संशोधित"],
  [/download/gi, "डाउनलोड"],
  [/notice/gi, "सूचना"],
  [/for\s+(\d+)\s+posts?\b/gi, "$1 पदों हेतु"],
  [/for\s+(\d+)\s+post\b/gi, "$1 पद हेतु"],
];

function toHindiTitle(title) {
  let out = cleanText(title).replace(/\s*\|\s*/g, " — ");
  for (const [re, hi] of HI_PHRASE_MAP) {
    out = out.replace(re, hi);
  }
  out = out.replace(/\s{2,}/g, " ").replace(/\s+—\s+—/g, " —").trim();
  return out;
}

const LINK_LABEL_HI = [
  [/official website/i, "आधिकारिक वेबसाइट"],
  [/apply online/i, "ऑनलाइन आवेदन करें"],
  [/apply offline|application form/i, "आवेदन फॉर्म / ऑफलाइन फॉर्म"],
  [/admit card|hall ticket/i, "प्रवेश पत्र (Admit Card)"],
  [/exam city/i, "परीक्षा केंद्र शहर (Exam City)"],
  [/answer key/i, "उत्तर कुंजी (Answer Key)"],
  [/result|score ?card|marks/i, "परिणाम / रिजल्ट (Result)"],
  [/syllabus/i, "सिलेबस (Syllabus)"],
  [/notification|advertisement/i, "नोटिफिकेशन / विज्ञापन PDF"],
  [/cut\s*off/i, "कटऑफ (Cutoff)"],
  [/merit list/i, "मेरिट सूची"],
  [/date extended|corrigendum|notice/i, "संबंधित सूचना / नोटिस"],
];

function linkLabelHi(labelEn) {
  for (const [re, hi] of LINK_LABEL_HI) {
    if (re.test(labelEn)) return hi;
  }
  return labelEn;
}

const CAT_LABEL_HI = {
  jobs: "भर्ती / नौकरी",
  results: "परिणाम (रिजल्ट)",
  "admit-cards": "प्रवेश पत्र (Admit Card)",
  schemes: "सरकारी योजना",
  exams: "परीक्षा / उत्तर कुंजी / सिलेबस",
  notifications: "सूचना",
};

// ---------- Tag & keyword extraction ----------

const KNOWN_BOARDS = [
  [/\bssc\b|staff selection commission/i, "SSC"],
  [/\bupsc\b|union public service/i, "UPSC"],
  [/\bnta\b|national testing agency/i, "NTA"],
  [/\brrb\b|\brailway\b|\brailways\b|indian railways/i, "Railway RRB"],
  [/\bibps\b/i, "IBPS"],
  [/\bsbi\b|state bank of india/i, "SBI"],
  [/\bbank\b|banking/i, "Bank Jobs"],
  [/\bupsssc\b/i, "UPSSSC"],
  [/\buppsc\b/i, "UPPSC"],
  [/\bbpsc\b/i, "BPSC"],
  [/\brpsc\b/i, "RPSC"],
  [/\bhssc\b|\bhcs\b/i, "HSSC"],
  [/\bmppsc\b|\bmpesb\b/i, "MPPSC"],
  [/\btgt\b|\bpgt\b|\bteacher\b|\btet\b|\bdsssb\b/i, "Teacher Jobs"],
  [/\bctet\b/i, "CTET"],
  [/\barmy\b/i, "Indian Army"],
  [/\bnavy\b/i, "Indian Navy"],
  [/\bair force\b/i, "Air Force"],
  [/\bcisf\b|\bcrpf\b|\bbsf\b|\bitbp\b|\bssb\b|\bssb\b|paramedical|constable|police|sipahi/i, "Police & Defence"],
  [/\bneet\b/i, "NEET"],
  [/\bcuet\b/i, "CUET"],
  [/\bjee\b/i, "JEE"],
  [/\bignou\b/i, "IGNOU"],
  [/\bepfo\b|\bepfo\b/i, "EPFO"],
  [/\blic\b/i, "LIC"],
];

const KNOWN_STATES = [
  [/uttar pradesh|\bup\b(?!\s*ssc)|upsssc/i, "Uttar Pradesh"],
  [/bihar|\bbpsc\b/i, "Bihar"],
  [/rajasthan|\brpsc\b/i, "Rajasthan"],
  [/madhya pradesh|\bmp\b|mppsc/i, "Madhya Pradesh"],
  [/maharashtra|\bmpsc\b|mumbai/i, "Maharashtra"],
  [/haryana|\bhssc\b/i, "Haryana"],
  [/punjab/i, "Punjab"],
  [/delhi|\bdsssb\b|dssc/i, "Delhi"],
  [/uttarakhand|\bukpsc\b/i, "Uttarakhand"],
  [/jharkhand|\bjpsc\b/i, "Jharkhand"],
  [/west bengal|\bwbpsc\b|\bwb\b/i, "West Bengal"],
  [/odisha|\bopsc\b/i, "Odisha"],
  [/chhattisgarh|\bcg\b/i, "Chhattisgarh"],
  [/karnataka|\bkpsc\b|bengaluru/i, "Karnataka"],
  [/tamil nadu|\btnpsc\b/i, "Tamil Nadu"],
  [/gujarat|\bgpsc\b/i, "Gujarat"],
  [/rajasthan/i, "Rajasthan"],
  [/jammu|\bkashmir|\bjkssb\b/i, "Jammu & Kashmir"],
  [/himachal|\bhppsc\b/i, "Himachal Pradesh"],
  [/assam/i, "Assam"],
  [/andhra pradesh/i, "Andhra Pradesh"],
  [/telangana/i, "Telangana"],
  [/kerala/i, "Kerala"],
];

function extractSrTags(title, org, shortInfo, category, eligibilityText) {
  const hay = `${title} ${org} ${shortInfo}`.toLowerCase();
  const tags = new Set();

  const catTags = {
    jobs: ["sarkari job", "latest job", "bharti"],
    results: ["sarkari result", "result"],
    "admit-cards": ["admit card", "hall ticket"],
    schemes: ["sarkari yojana", "scheme"],
    exams: ["exam date", "sarkari exam"],
    notifications: ["sarkari notification"],
  };
  for (const t of catTags[category] || []) tags.add(t);

  for (const [re, label] of KNOWN_BOARDS) {
    if (re.test(hay)) tags.add(label);
  }
  for (const [re, label] of KNOWN_STATES) {
    if (re.test(hay) && tags.size < 24) tags.add(label);
  }

  const qualHay = `${title} ${eligibilityText || ""}`.toLowerCase();
  if (/10th|10\+2|high school|matric|class 10\b/.test(qualHay)) tags.add("10th Pass");
  if (/12th|intermediate|10\+2|higher secondary/.test(qualHay)) tags.add("12th Pass");
  if (/\biti\b/.test(qualHay)) tags.add("ITI");
  if (/diploma/.test(qualHay)) tags.add("Diploma");
  if (/graduate|graduation|b\.a\.|b\.sc|b\.com|b\.tech|bachelor|degree/.test(qualHay)) tags.add("Graduate");
  if (/post ?graduate|master|m\.tech|m\.a\.|ph\.?d|mbbs/.test(qualHay)) tags.add("Post Graduate");

  if (/answer key/i.test(title)) tags.add("answer key");
  if (/syllabus/i.test(title)) tags.add("syllabus");
  if (/admission|online form|offline form/i.test(title)) {
    if (/admission/i.test(title)) tags.add("admission");
    if (/offline form/i.test(title)) tags.add("offline form");
  }
  if (/\b20\d{2}\b/.test(title)) {
    const yr = title.match(/\b(20\d{2})\b/)[1];
    tags.add(yr);
  }

  return Array.from(tags).slice(0, 20);
}

// ---------- Category classification ----------

function classifySrCategory(title, boardHints) {
  const t = cleanText(title);
  const scores = { jobs: 0, results: 0, "admit-cards": 0, schemes: 0, exams: 0, notifications: 0 };

  // Board placement is a weak hint because SR reuses one post URL across stages and
  // updates its H1/content over time. Detail-page H1 keywords dominate.
  const uniqueHints = Array.from(new Set(boardHints || []));
  for (const b of uniqueHints) {
    if (b === "admit-cards") scores["admit-cards"] += 1.5;
    else if (b === "results") scores.results += 1.5;
    else if (b === "jobs") scores.jobs += 1.5;
    else scores[b] = (scores[b] || 0) + 1.5;
  }

  if (/yojana|pm[- ]kisan|pmjay|ayushman|ujjwala|awas yojana|pension yojana|mukhyamantri.*yojana/i.test(t)) {
    scores.schemes += 10;
  }

  if (/answer keys?|उत्तर कुंजी/i.test(t)) scores.exams += 9;
  if (/syllabus|exam pattern|पाठ्यक्रम/i.test(t)) scores.exams += 9;
  if (/\bexam date\b|\bexam schedule\b|\bdate sheet\b|\btimetable\b|\btime table\b|परीक्षा तिथि/i.test(t)) scores.exams += 10;
  if (/\bexam city\b|\bcity intimation\b|advance city/i.test(t)) {
    scores.exams += 6;
    scores["admit-cards"] += 4;
  }
  if (/edit\s*\/\s*correction|correction (form|window|date)|\bmodification\b|\bobjection\b/i.test(t) && !/result/i.test(t)) {
    scores.exams += 8;
  }

  if (/admit cards?|hall tickets?|प्रवेश पत्र|एडमिट कार्ड/i.test(t)) scores["admit-cards"] += 10;

  if (/\bresult\b|\bresults\b|score\s?card|marksheet|mark sheet/i.test(t)) scores.results += 11;
  if (/cut\s*off|merit list|final selection list/i.test(t) && scores.results > 0) scores.results += 3;

  if (/offline form|apply offline/i.test(t)) scores.jobs += 8;
  if (/online form|recruitment|vacanc(?:y|ies)|\bjobs?\b|bharti|apply online|various post|engagement|apprentice|walk[- ]in|interview for/i.test(t)) {
    scores.jobs += 6;
  }

  if (/admission|entrance|prospectus|\bcuet\b|\bneet\b|\bjee\b|\bcmat\b|\bcat\b|\bclat\b|\bnmat\b|counselling|counseling/i.test(t)) {
    scores.exams += 7;
  }

  if (/certificate/i.test(t) && !/eligibility certificate/i.test(t)) {
    scores.notifications += 5;
  }

  let best = "notifications";
  let bestScore = 0;
  const order = ["results", "admit-cards", "exams", "jobs", "schemes", "notifications"];
  for (const c of order) {
    if (scores[c] > bestScore) {
      best = c;
      bestScore = scores[c];
    }
  }
  return bestScore > 0 ? best : "notifications";
}

// ---------- Detail HTML parser ----------

function ownRows($, tableEl) {
  return $(tableEl)
    .find("tr")
    .filter((_, tr) => $(tr).closest("table")[0] === tableEl)
    .get();
}

function directCells($, trEl) {
  return $(trEl)
    .children("th,td")
    .get();
}

function directListItems($, cellEl) {
  return $(cellEl)
    .find("li")
    .filter((_, li) => $(li).closest("td,th").get(0) === cellEl)
    .map((_, li) => cleanText($(li).text()))
    .get()
    .filter(Boolean);
}

const PROMO_LABEL_RE =
  /video|how to (fill|download|check)|signature resizer|pdf compress|age calculator|sarkari result tools|join sarkari result|telegram|whatsapp|android app|ios app|mobile app|youtube/i;

function parseSrDetail(html, url, boardHints = [], wpMeta = {}) {
  const $ = cheerio.load(html);
  const h1 = cleanText($("article h1, h1.entry-title, h1").first().text());
  const tables = $("table").filter((_, t) => $(t).parents("table").length === 0);

  // Reject archive/category pages (0 notice tables or no Post Date/Short Information/Important Dates structure)
  if (!tables.length) return null;

  let summaryTable = null;
  let mainTable = null;

  for (const t of tables.get()) {
    const rows = ownRows($, t);
    const firstLabels = rows.slice(0, 5).map((r) => {
      const c = directCells($, r);
      return cleanText($(c[0]).text()).toLowerCase();
    });
    const hasPostMeta = firstLabels.some((l) => /post date|short information|name of post/.test(l));
    if (!summaryTable && hasPostMeta) summaryTable = t;

    const hasImportantDates = rows.some((r) => {
      const c = directCells($, r);
      return c.length >= 2 && /important dates/i.test($(c[0]).text());
    });
    if (!mainTable && hasImportantDates) mainTable = t;
  }

  if (!summaryTable && !mainTable) return null;

  let nameOfPost = "";
  let postDateRaw = "";
  let shortInfo = "";

  if (summaryTable) {
    for (const r of ownRows($, summaryTable)) {
      const cells = directCells($, r);
      if (cells.length < 2) continue;
      const label = cleanText($(cells[0]).text()).replace(/:$/, "").trim().toLowerCase();
      const val = cleanText($(cells[1]).text());
      if (/name of post/.test(label)) nameOfPost = val;
      else if (/post date/.test(label)) postDateRaw = val;
      else if (/short information/.test(label)) shortInfo = val;
    }
  }

  const titleEn = cleanText(nameOfPost || h1 || wpMeta.wpTitle || "").replace(/\s{2,}/g, " ");
  if (!titleEn || titleEn.length < 4) return null;

  const publishedAt = parsePublishedIso(postDateRaw) || wpMeta.wpPublished || wpMeta.wpModified || undefined;

  let lastDate;
  let deadlineIso;
  let examDate;
  let appBegin;
  let ageLimit;
  let totalPosts;
  const feeItems = [];
  const extraDateInfos = [];
  const extraDateFacts = [];
  const eligibilityLines = [];
  let howToFillText = "";
  let howToFillItems = [];

  const links = []; // { labelEn, url }

  const pushLink = (labelEn, href) => {
    const u = normalizeUrl(href);
    if (!u || !/^https?:\/\//i.test(u)) return;
    if (isPromoHost(u)) return;
    if (isSrHost(u) && !/\.pdf($|\?)/i.test(u)) return; // skip cross-links to other SR articles & SR home
    if (!labelEn || labelEn.length < 2) return;
    links.push({ labelEn: cleanText(labelEn), url: u });
  };

  const parseLinkRow = (labelRaw, cellEl) => {
    const label = cleanText(labelRaw).replace(/:$/, "");
    if (PROMO_LABEL_RE.test(label)) return;
    const anchors = $(cellEl).find("a").get();
    if (!anchors.length) return;
    const usable = anchors.filter((a) => {
      const href = $(a).attr("href") || "";
      const t = cleanText($(a).text()).toLowerCase();
      if (!href || href.startsWith("javascript") || href.startsWith("#")) return false;
      if (/activate soon|coming soon|will be activate/i.test(t)) return false;
      return true;
    });
    for (const a of usable) {
      const href = $(a).attr("href");
      const anchorText = cleanText($(a).text());
      const isGenericAnchor = /^(click here|here|download|link|view|open|watch video|official website|click to check|check here)$/i.test(anchorText) || !anchorText;
      let labelEn;
      if (isGenericAnchor || usable.length === 1 && anchorText.toLowerCase() === label.toLowerCase()) {
        labelEn = label;
      } else if (usable.length > 1) {
        labelEn = `${label} (${anchorText})`;
      } else {
        labelEn = `${label} — ${anchorText}`;
      }
      pushLink(labelEn, href);
    }
  };

  if (mainTable) {
    for (const r of ownRows($, mainTable)) {
      const cells = directCells($, r);
      if (!cells.length) continue;

      if (cells.length === 1) {
        const cell = cells[0];
        const txt = cleanText($(cell).text());

        if (/short details of notification/i.test(txt) || /sarkariresult\.com/i.test(txt) && txt.length < 260) {
          continue;
        }

        if (/age limit/i.test(txt)) {
          const minM = txt.match(/Minimum Age\s*:?\s*([^M]+?)(?=\s*Maximum Age|$)/i);
          const maxM = txt.match(/Maximum Age\s*:?\s*(.+?)(?=\s*Age Relaxation|$)/i);
          const cleanAgeVal = (v) => cleanText(v || "").replace(/^(minimum|maximum)\s+/i, "").replace(/\s*:\s*/, "").trim();
          const minV = cleanAgeVal(minM ? minM[1] : "");
          const maxV = cleanAgeVal(maxM ? maxM[1] : "");
          if (minV && minV.toUpperCase() !== "NA" && maxV && maxV.toUpperCase() !== "NA") {
            ageLimit = `${minV} – ${maxV}`;
          } else if (maxV && maxV.toUpperCase() !== "NA") {
            ageLimit = `Max ${maxV}`;
          } else {
            const after = txt.split(/age limit/i).slice(1).join(" ").replace(/age relaxation.*$/i, "").replace(/^[^A-Za-z0-9]*/, "").trim();
            if (after && after.length < 90) ageLimit = after;
          }
          continue;
        }

        const vacM = txt.match(/Total\s*:\s*([\d,]+)\s*(?:Post|Posts|Vacanc\w*)?/i);
        if (vacM && /vacancy|total\s*:/i.test(txt)) {
          const n = Number(vacM[1].replace(/,/g, ""));
          if (Number.isFinite(n) && n > 0 && n < 10000000) totalPosts = n;
          continue;
        }

        if (/how to fill|how to apply/i.test(txt) && txt.length > 60) {
          const lis = directListItems($, cell).filter((l) => !/sarkari result|download.*app|join.*channel/i.test(l));
          howToFillItems = lis.slice(0, 4);
          const cleaned = txt
            .replace(/^.*?How to (?:Fill|Apply)[^:]*?:?\s*/i, "")
            .replace(/sarkari result®?/gi, "")
            .trim();
          howToFillText = cleaned;
          continue;
        }

        if (/^(?:eligibility|qualification|educational qualification)\s*:/i.test(txt)) {
          const qv = cleanText(txt.replace(/^[^:]*:\s*/, ""));
          if (qv.length > 10) eligibilityLines.push(qv);
          continue;
        }

        if ($(cell).find("a").length > 0) {
          const ulLis = directListItems($, cell).filter((l) => !PROMO_LABEL_RE.test(l));
          const lisAnchors = $(cell).find("li a").get();
          if (lisAnchors.length) {
            for (const a of lisAnchors) {
              const liText = cleanText($(a).closest("li").text());
              const liLabel = liText.split(/[:\n]/)[0] || txt;
              pushLink(truncateWord(liLabel, 80) + (cleanText($(a).text()) && !/click here/i.test($(a).text()) ? ` (${cleanText($(a).text())})` : ""), $(a).attr("href"));
            }
          } else {
            parseLinkRow(txt.slice(0, 60), cell);
          }
          void ulLis;
        }
        continue;
      }

      const c0 = cleanText($(cells[0]).text());
      const c1Text = cleanText($(cells[1]).text());

      // Important Dates + Application Fee row
      if (/important dates/i.test(c0) && cells.length >= 2) {
        const dateLis = directListItems($, cells[0]).filter((l) => !/important dates/i.test(l));
        const fallbackDateLines = dateLis.length
          ? dateLis
          : c0.split(/(?=[A-Z][a-z]+\s*(?:Date|Begin|Available|Last|Fee|City))|\n/).map((s) => cleanText(s)).filter((s) => /:/.test(s));

        for (const line of fallbackDateLines) {
          const colonIdx = line.indexOf(":");
          if (colonIdx === -1) continue;
          const label = cleanText(line.slice(0, colonIdx)).replace(/^[\s•\-]+|[\s•\-]+$/g, "");
          let val = cleanText(line.slice(colonIdx + 1)).replace(/[.।]+$/, "").trim();
          if (!label || !val) continue;
          extraDateFacts.push(`${label} : ${val}`);
          val = val.replace(/\s*Date Extended\s*$/i, " (Extended)");

          if (/last date.*(?:apply|online|offline)|^(?:last date|application last date|closing date)/i.test(label) && !/fee/i.test(label) && !/late fee/i.test(label)) {
            if (!lastDate || !lastDate) lastDate = val;
          } else if (/^last date/i.test(label) && !lastDate && !/fee/i.test(label)) {
            lastDate = val;
          }

          if (/exam date/i.test(label) && !examDate && val.toLowerCase() !== "as per schedule" && !/available|as per/i.test(val)) {
            examDate = val;
          } else if (/exam date/i.test(label) && !examDate) {
            examDate = val;
          }

          if (/application begin|start date|form start|apply online start/i.test(label) && val.length < 70) {
            appBegin = val;
          } else if (/admit card/i.test(label) && val.length < 70) {
            extraDateInfos.push({ labelEn: "Admit Card Date", labelHi: "प्रवेश पत्र तिथि", value: val });
          } else if (/answer key/i.test(label) && val.length < 70 && !/revised/i.test(label)) {
            extraDateInfos.push({ labelEn: "Answer Key Date", labelHi: "उत्तर कुंजी तिथि", value: val });
          } else if (/correction|edit form/i.test(label) && val.length < 70) {
            extraDateInfos.push({ labelEn: "Correction Date", labelHi: "सुधार तिथि", value: val });
          }
        }

        // Prefer deadlineIso from the primary Last Date value
        if (lastDate) deadlineIso = parseDateText(lastDate) || undefined;

        // Fee cell
        const feeLis = directListItems($, cells[1]).filter((l) => !/application fee/i.test(l));
        const rawFeeLines = feeLis.length
          ? feeLis
          : c1Text.replace(/^application fee/i, "").split(/\s*;\s*/).map((s) => cleanText(s)).filter(Boolean);
        const cleanFeeLines = [];
        for (const fl of rawFeeLines) {
          const s = cleanText(fl).replace(/^Application Fee\s*:?\s*/i, "");
          if (!s || /^application fee$/i.test(s)) continue;
          cleanFeeLines.push(s);
          if (/:/.test(s) || /no application fee/i.test(s)) feeItems.push(s);
        }
        const modeLine = cleanFeeLines.find((l) => /pay the.*fee through|fee.*mode/i.test(l));
        if (modeLine) feeItems.push(modeLine);
        continue;
      }

      // Header row of eligibility/vacancy sub-table
      if (/^post name$/i.test(c0) || /^name of post$/i.test(c0) || /total post/i.test(c1Text) && c0.length < 30) {
        continue;
      }
      if (/^total$/i.test(c0) || /category wise|wise vacancy details/i.test(c0)) continue;

      // Vacancy / Eligibility table with 3 columns
      if (cells.length >= 3) {
        const c1 = c1Text;
        const c2 = cleanText($(cells[2]).text());
        const looksQual = /pass|degree|graduate|diploma|\biti\b|bachelor|12th|10th|certificate|master|eligib/i.test(c2);
        if (c2.length > 20 && (looksQual || /^\d+$/.test(c1))) {
          eligibilityLines.push(`${c0}: ${c2}`);
          continue;
        }
        if (/^\d+$/.test(c1) && /^\d+$/.test(c2)) continue;
      }

      // Eligibility row: 2 cols [Post Name | Eligibility Text]
      if (cells.length === 2 && $(cells[1]).find("a").length === 0) {
        const isMetaLabel = /name of post|post date|short information|important dates|application fee|age limit|eligibility details|vacancy details|how to fill/i.test(c0);
        const looksLikeDateOnly = /^\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}/.test(c1Text) && c1Text.length < 28;
        if (!isMetaLabel && !looksLikeDateOnly && c1Text.length > 18 && c0.length < 100) {
          eligibilityLines.push(c0.length > 3 ? `${c0}: ${c1Text}` : c1Text);
        }
        continue;
      }

      // Important Links rows
      if ($(cells[1]).find("a").length > 0) {
        parseLinkRow(c0, cells[1]);
      }
    }
  }

  // Clean eligibility lines
  const cleanElig = Array.from(
    new Set(
      eligibilityLines
        .map((s) =>
          cleanText(s)
            .replace(/\s*(?:For More|More)\s+Eligibility\s+Details.*$/i, "")
            .replace(/\s*For More Details\s+Read the Notification\.?/gi, "")
            .replace(/\s{2,}/g, " ")
            .trim()
        )
        .filter((s) => s.length > 8 && !/^more details/i.test(s))
    )
  ).slice(0, 6);

  // Select important links
  const findLinks = (re) => links.filter((l) => re.test(l.labelEn));
  const externalOnly = (arr) => arr.filter((l) => !isSrHost(l.url));

  const realExternal = (arr) => externalOnly(arr).filter((l) => !isSrNetworkHost(l.url));

  const applyCandidates = realExternal(
    findLinks(/apply online|online application|apply here|online registration|register online/i)
  );
  const applyUrl = applyCandidates.length ? applyCandidates[0].url : undefined;

  const websiteCandidates = realExternal(findLinks(/official website/i));
  const officialWebsiteUrl = websiteCandidates.length ? websiteCandidates[0].url : undefined;

  const notifRe = /download notification|notification pdf|download pdf|download advertisement|advertisement pdf|read notification|information brochure|prospectus|download brochure/i;
  const notifLinks = findLinks(notifRe).filter((l) => !/syllabus/i.test(l.labelEn));
  const officialNotif = realExternal(notifLinks).find((l) => isPdfLike(l.url)) || realExternal(notifLinks)[0];
  const mirrorNotif = notifLinks.find((l) => isPdfLike(l.url));
  const noticeUrl = officialNotif ? officialNotif.url : mirrorNotif ? mirrorNotif.url : undefined;

  // Category-appropriate primary sourceUrl
  const category = classifySrCategory(titleEn, boardHints);

  const findResultLink = () =>
    realExternal(
      links.filter((l) => /result|score ?card|marks/i.test(l.labelEn) && !/notice|notification|syllabus|answer key/i.test(l.labelEn))
    )[0]?.url;
  const findAdmitLink = () =>
    realExternal(
      links.filter((l) => /admit card|hall ticket/i.test(l.labelEn) && !/notice|notification/i.test(l.labelEn))
    )[0]?.url;
  const findKeyLink = () =>
    realExternal(
      links.filter((l) => /answer key|syllabus|exam date|exam schedule|exam city/i.test(l.labelEn) && !/notice|notification/i.test(l.labelEn))
    )[0]?.url;

  const fallbackExternal = realExternal(links)[0]?.url || externalOnly(links)[0]?.url;
  let sourceUrl;
  if (category === "jobs") sourceUrl = applyUrl || officialWebsiteUrl || noticeUrl || fallbackExternal;
  else if (category === "results") sourceUrl = findResultLink() || officialWebsiteUrl || noticeUrl || fallbackExternal;
  else if (category === "admit-cards") sourceUrl = findAdmitLink() || officialWebsiteUrl || noticeUrl || fallbackExternal;
  else if (category === "exams") sourceUrl = findKeyLink() || officialWebsiteUrl || noticeUrl || fallbackExternal;
  else sourceUrl = officialWebsiteUrl || noticeUrl || fallbackExternal;
  sourceUrl = sourceUrl || normalizeUrl(url);

  // Build resourceLinks (deduped by canonical URL, capped)
  const resourceLinks = [];
  const resSeen = new Set([sourceUrl]);
  // Put noticeUrl/applyUrl in resourceLinks too if distinct so they also appear in Direct Sub-Pages when desired
  for (const l of links) {
    const k = canonicalCompareUrl(l.url);
    if (resSeen.has(l.url) || resSeen.has(k)) continue;
    resSeen.add(l.url);
    resSeen.add(k);
    resourceLinks.push({
      labelEn: truncateWord(l.labelEn, 90),
      labelHi: truncateWord(linkLabelHi(l.labelEn), 90),
      url: l.url,
    });
    if (resourceLinks.length >= 10) break;
  }

  // Organization name
  let organization = "";
  const orgFromShort = shortInfo.match(/^(.+?)\s+(?:has|have)\s+(?:released|published|invited|issued|announced|uploaded|declared)\b/i);
  if (orgFromShort) organization = cleanText(orgFromShort[1]);
  if (!organization && websiteCandidates[0]) {
    const lbl = websiteCandidates[0].labelEn;
    const afterDash = lbl.includes("—") ? lbl.split("—").slice(1).join(" ").trim() : "";
    if (afterDash) {
      organization = afterDash
        .replace(/official website/gi, "")
        .replace(/\s{2,}/g, " ")
        .trim();
    }
  }
  if (!organization || organization.length < 2) {
    const known = KNOWN_BOARDS.find(([re]) => re.test(titleEn));
    if (known) organization = known[1];
  }
  if (!organization) organization = cleanText(titleEn.split(/\s+/).slice(0, 3).join(" "));

  // Fee summary
  const feeSummaryItems = feeItems.filter((f) => /:|no application fee/i.test(f)).slice(0, 3);
  const feeSummary = feeSummaryItems.length
    ? feeSummaryItems.join(" • ").replace(/\s*:\s*(?=\d)/g, " ₹").replace(/\s{2,}/g, " ")
    : "";

  // Important Info cards
  const importantInfo = [];
  if (appBegin) importantInfo.push({ labelEn: "Application Begin", labelHi: "आवेदन शुरू तिथि", value: appBegin });
  if (lastDate) importantInfo.push({ labelEn: "Last Date to Apply", labelHi: "आवेदन की अंतिम तिथि", value: lastDate });
  if (examDate && examDate !== "NA") importantInfo.push({ labelEn: "Exam Date", labelHi: "परीक्षा तिथि", value: examDate });
  if (feeSummary) importantInfo.push({ labelEn: "Application Fee", labelHi: "आवेदन शुल्क", value: truncateWord(feeSummary, 140) });
  if (ageLimit) importantInfo.push({ labelEn: "Age Limit", labelHi: "आयु सीमा", value: ageLimit });
  if (cleanElig.length) {
    importantInfo.push({ labelEn: "Qualification / Eligibility", labelHi: "शैक्षणिक योग्यता / पात्रता", value: truncateWord(cleanElig[0], 230) });
  }
  if (totalPosts) importantInfo.push({ labelEn: "Total Posts", labelHi: "कुल पद / रिक्ति", value: String(totalPosts) });
  for (const d of extraDateInfos.slice(0, 3)) {
    if (importantInfo.length >= 9) break;
    importantInfo.push(d);
  }

  // Process instructions (clean, non-promotional)
  const processLines = howToFillItems.length
    ? howToFillItems
    : howToFillText
      ? howToFillText.split(/(?<=\.)\s+/).map((s) => cleanText(s)).filter((s) => s.length > 25 && !/sarkari result|mobile app|join/i.test(s)).slice(0, 3)
      : [];

  // Overview highlights (use shortInfo + vacancy/fee summary facts)
  const overviewLines = [];
  if (shortInfo) {
    const s = shortInfo
      .replace(/\s*See the\s+.*$/i, "")
      .replace(/\s*Those Candidates are Interested.*$/i, (m) => m.slice(0, 160))
      .trim();
    overviewLines.push(truncateWord(s, 420));
  }
  if (totalPosts) overviewLines.push(`Total Vacancies / Posts : ${totalPosts}`);

  const pdfFacts = {
    overview: overviewLines,
    eligibility: cleanElig.slice(0, 5),
    fee: feeItems.slice(0, 4),
    process: processLines.slice(0, 4),
  };

  const titleHi = toHindiTitle(titleEn);
  const catHi = CAT_LABEL_HI[category] || "सरकारी अपडेट";
  const shortTitleHi = truncateWord(titleHi, 120);
  let summaryHi = `${organization} से जुड़ी ${catHi} जानकारी: ${shortTitleHi}।`;
  if (totalPosts) summaryHi += ` कुल पद: ${totalPosts}।`;
  if (lastDate) summaryHi += ` आवेदन की अंतिम तिथि: ${lastDate}।`;
  if (examDate && examDate !== "NA" && !/as per schedule/i.test(examDate)) summaryHi += ` परीक्षा तिथि: ${examDate}।`;
  if (ageLimit) summaryHi += ` आयु सीमा: ${ageLimit}।`;
  if (!shortInfo && !totalPosts && !lastDate && !examDate) {
    summaryHi = `${organization} — ${titleHi}। विस्तृत विवरण और लिंक नीचे दिए गए हैं।`;
  }

  let summaryEn = shortInfo ? truncateWord(shortInfo, 340) : `${titleEn} — update from ${organization}.`;
  const enExtra = [];
  if (totalPosts) enExtra.push(`${totalPosts} posts`);
  if (lastDate) enExtra.push(`last date ${lastDate}`);
  if (examDate && !/as per schedule/i.test(examDate)) enExtra.push(`exam date ${examDate}`);
  if (enExtra.length && summaryEn.length < 360) summaryEn = `${summaryEn.replace(/[.…]+$/, "")} (${enExtra.join(", ")}).`;

  const tags = extractSrTags(titleEn, organization, shortInfo, category, cleanElig.join(" "));
  const slugBase = titleEn
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 66)
    .replace(/-$/, "") || "sarkari-update";
  const hash = shortHash(normalizeUrl(url));
  const slug = `${slugBase}-${hash}`;

  return {
    id: hash + shortHash(slug).slice(0, 4),
    slug,
    category,
    extraCategories: [],
    titleEn,
    titleHi,
    originalTitle: titleEn,
    sourceLanguage: "en",
    summaryEn,
    summaryHi,
    excerptEn: shortInfo ? truncateWord(shortInfo, 420) : undefined,
    organization: truncateWord(organization, 90),
    sourceName: "Sarkari Result",
    sourceUrl,
    applyUrl,
    noticeUrl,
    referenceUrl: normalizeUrl(url),
    referenceName: "SarkariResult.com",
    publishedAt,
    lastDate: lastDate || undefined,
    deadlineIso: deadlineIso || undefined,
    examDate: examDate || undefined,
    importantInfo,
    totalPosts,
    ageLimit,
    qualifications: cleanElig.slice(0, 5),
    isPdf: false,
    fetchedAt: new Date().toISOString(),
    categoryLabel: category === "jobs" ? "Job" : category === "results" ? "Result" : category === "admit-cards" ? "Admit Card" : category === "schemes" ? "Scheme" : category === "exams" ? "Exam" : "Govt Notification",
    pdfFacts,
    pdfFactsChecked: true,
    resourceLinks,
    tags,
  };
}

// ---------- Cache helpers ----------

function loadCache(cachePath) {
  try {
    if (!existsSync(cachePath)) return { version: 1, items: {} };
    const parsed = JSON.parse(readFileSync(cachePath, "utf8"));
    if (!parsed || typeof parsed !== "object" || !parsed.items || typeof parsed.items !== "object") {
      return { version: 1, items: {} };
    }
    return parsed;
  } catch {
    return { version: 1, items: {} };
  }
}

function saveCache(cachePath, cache) {
  mkdirSync(path.dirname(cachePath), { recursive: true });
  // Prune stale entries older than 60 days or invalid cached details to keep repo file lean
  const now = Date.now();
  const maxAgeMs = 60 * 24 * 60 * 60 * 1000;
  const entries = Object.entries(cache.items).filter(([, v]) => {
    if (!v || !v.detail || !v.detail.slug) return false;
    const t = Date.parse(v.fetchedAt || "") || 0;
    return now - t <= maxAgeMs;
  });
  entries.sort((a, b) => (Date.parse(b[1].fetchedAt || "") || 0) - (Date.parse(a[1].fetchedAt || "") || 0));
  const pruned = { version: 1, updatedAt: new Date().toISOString(), items: Object.fromEntries(entries.slice(0, 3500)) };
  const tmp = `${cachePath}.tmp`;
  writeFileSync(tmp, JSON.stringify(pruned, null, 1), "utf8");
  renameSync(tmp, cachePath);
}

// ---------- Discovery ----------

async function discoverWpPosts({ modifiedPages = 7, datePages = 2, perPage = 100 } = {}) {
  const candidates = new Map();
  const add = (url, meta) => {
    const u = normalizeUrl(url);
    if (!u || !isSrHost(u)) return;
    try {
      const p = new URL(u).pathname;
      if (BOARD_HOME_PATHS.has(p.toLowerCase()) || p.toLowerCase() === "/") return;
      if (/\.(?:jpg|jpeg|png|webp|gif|zip|xml)$/i.test(p)) return;
    } catch {
      return;
    }
    const prev = candidates.get(u) || { url: u, boardHints: [], categoriesWp: [] };
    if (meta.wpTitle && !prev.wpTitle) prev.wpTitle = meta.wpTitle;
    if (meta.wpModified && (!prev.wpModified || meta.wpModified > prev.wpModified)) prev.wpModified = meta.wpModified;
    if (meta.wpPublished && (!prev.wpPublished || meta.wpPublished > prev.wpPublished)) prev.wpPublished = meta.wpPublished;
    if (meta.categoriesWp) prev.categoriesWp = Array.from(new Set([...prev.categoriesWp, ...meta.categoriesWp]));
    if (meta.boardHint && !prev.boardHints.includes(meta.boardHint)) prev.boardHints.push(meta.boardHint);
    if (meta.boardOrder !== undefined) {
      prev.boardOrder = prev.boardOrder === undefined ? meta.boardOrder : Math.min(prev.boardOrder, meta.boardOrder);
    }
    candidates.set(u, prev);
  };

  // Category ID -> slug/name map
  const catNames = new Map();
  try {
    const catsJson = await fetchRemoteText(`${WP_API}/categories?per_page=100&_fields=id,name,slug`, 18000, "application/json");
    const cats = JSON.parse(catsJson);
    if (Array.isArray(cats)) {
      for (const c of cats) catNames.set(Number(c.id), String(c.name || c.slug || ""));
    }
  } catch {
    // category names are optional hints only
  }

  const fields = "_fields=id,date,modified,slug,link,title,categories";
  const plans = [
    { orderby: "modified", pages: modifiedPages },
    { orderby: "date", pages: datePages },
  ];
  for (const { orderby, pages } of plans) {
    for (let page = 1; page <= pages; page++) {
      try {
        const apiUrl = `${WP_API}/posts?per_page=${perPage}&orderby=${orderby}&order=desc&page=${page}&${fields}`;
        const jsonText = await fetchRemoteText(apiUrl, 20000, "application/json");
        const posts = JSON.parse(jsonText);
        if (!Array.isArray(posts) || !posts.length) break;
        for (const p of posts) {
          if (!p || !p.link) continue;
          const rawTitle = typeof p.title === "object" && p.title ? p.title.rendered : String(p.title || "");
          const decodedTitle = cleanText(
            cheerio.load(`<div>${rawTitle}</div>`).text()
          );
          const catLabels = Array.isArray(p.categories) ? p.categories.map((id) => catNames.get(Number(id)) || "").filter(Boolean) : [];
          const hints = [];
          for (const cl of catLabels) {
            const key = cl.toLowerCase().replace(/[^a-z\s]/g, "").trim();
            if (BOARD_HINT_MAP[key]) hints.push(BOARD_HINT_MAP[key]);
          }
          add(p.link, {
            wpTitle: decodedTitle,
            wpModified: p.modified ? new Date(`${p.modified}+05:30`).toISOString() : undefined,
            wpPublished: p.date ? new Date(`${p.date}+05:30`).toISOString() : undefined,
            categoriesWp: catLabels,
            boardHint: hints[0],
          });
        }
      } catch {
        break;
      }
    }
  }

  return candidates;
}

async function discoverHomepageBoards() {
  const out = [];
  const html = await fetchRemoteText(`${BASE}/`, 25000);
  const $ = cheerio.load(html);
  const boardOrderCounter = { i: 0 };

  $("p.gb-headline, h2.gb-headline, h3.gb-headline, h4.gb-headline").each((_, el) => {
    const heading = cleanText($(el).text()).toLowerCase();
    const hint = BOARD_HINT_MAP[heading];
    if (!hint) return;

    // Walk up to the smallest container that holds at least 3 links (stops inside single board box)
    let container = $(el).parent();
    for (let depth = 0; depth < 5 && container.length; depth++) {
      const linkCount = container.find("a").length;
      if (linkCount >= 3) break;
      container = container.parent();
    }
    if (!container.length || container.find("a").length > 90) return;

    container.find("a[href]").each((__, a) => {
      const rawHref = $(a).attr("href") || "";
      const label = cleanText($(a).text());
      const u = normalizeUrl(rawHref);
      if (!u || !isSrHost(u)) return;
      try {
        const p = new URL(u).pathname.toLowerCase();
        if (BOARD_HOME_PATHS.has(p) || p === "/") return;
        // Skip board landing links (link text equals board heading)
        if (label.toLowerCase() === heading) return;
      } catch {
        return;
      }
      out.push({ url: u, boardHint: hint, boardOrder: boardOrderCounter.i++, anchorText: label });
    });
  });

  return out;
}

// ---------- Main entry ----------

/**
 * @param {object} opts
 * @param {number} [opts.limit]          Maximum SR items to return (fresh + cached). Default 800.
 * @param {number} [opts.detailBudget]   Max new/stale detail pages to fetch over network this run. Default 120.
 * @param {number} [opts.timeoutBudgetMs] Total time budget for network detail fetching (ms). Default 150000.
 * @param {number} [opts.staleMs]        Re-fetch detail after this many ms for cached board items without WP modified. Default 12h.
 * @param {string} [opts.cachePath]      Path to sr-cache.json.
 * @param {boolean} [opts.quiet]         Suppress progress logs.
 */
export async function fetchSarkariResultItems(opts = {}) {
  const limit = opts.limit ?? 750;
  const detailBudget = opts.detailBudget ?? 240;
  const timeoutBudgetMs = opts.timeoutBudgetMs ?? 150000;
  const staleMs = opts.staleMs ?? 12 * 60 * 60 * 1000;
  const cachePath = opts.cachePath || DEFAULT_CACHE_PATH;
  const log = opts.quiet ? () => {} : (...args) => console.log(...args);

  const started = Date.now();
  const cache = loadCache(cachePath);

  const [wpResult, boardResult] = await Promise.allSettled([
    discoverWpPosts({ modifiedPages: 7, datePages: 2, perPage: 100 }),
    discoverHomepageBoards(),
  ]);

  const merged = new Map();
  if (wpResult.status === "fulfilled") {
    for (const [u, meta] of wpResult.value) merged.set(u, meta);
  } else {
    log(`⚠ sarkariresult WP REST discovery failed: ${wpResult.reason?.message || wpResult.reason}`);
  }

  const boardItems = boardResult.status === "fulfilled" ? boardResult.value : [];
  if (boardResult.status !== "fulfilled") {
    log(`⚠ sarkariresult homepage board discovery failed: ${boardResult.reason?.message || boardResult.reason}`);
  }

  for (const b of boardItems) {
    const prev = merged.get(b.url);
    if (prev) {
      if (!prev.boardHints.includes(b.boardHint)) prev.boardHints.push(b.boardHint);
      prev.boardOrder = prev.boardOrder === undefined ? b.boardOrder : Math.min(prev.boardOrder, b.boardOrder);
      if (b.anchorText && !prev.boardTitle) prev.boardTitle = b.anchorText;
    } else {
      merged.set(b.url, {
        url: b.url,
        boardHints: [b.boardHint],
        boardOrder: b.boardOrder,
        boardTitle: b.anchorText,
        categoriesWp: [],
      });
    }
  }

  log(`ℹ SarkariResult discovery: ${merged.size} unique post URLs (${wpResult.status === "fulfilled" ? wpResult.value.size : 0} WP REST, ${boardItems.length} board links)`);

  const now = Date.now();
  const candidateMap = new Map(merged);
  // Also keep recently cached SR posts in the pool (up to 25 days old) so falling off
  // page 1 of WP REST / homepage boards does not shrink the SR archive between runs.
  const archiveWindowMs = 25 * 86400000;
  for (const [u, entry] of Object.entries(cache.items)) {
    if (candidateMap.has(u) || !entry?.detail?.slug) continue;
    const seenMs = Date.parse(entry.fetchedAt || "") || Date.parse(entry.detail.publishedAt || "") || 0;
    if (seenMs > 0 && now - seenMs <= archiveWindowMs) {
      candidateMap.set(u, { url: u, boardHints: [], categoriesWp: [] });
    }
  }
  const candidates = Array.from(candidateMap.values());

  // Score candidates for detail-fetch priority:
  // group 0 = never cached (new URLs), group 1 = WP post modified since cache,
  // group 2 = stale board-discovered cache entry, group 3 = stale cache-only archive entry
  const scored = candidates.map((c) => {
    const cached = cache.items[c.url];
    const hasCached = Boolean(cached && cached.detail && cached.detail.slug);
    const cachedAgeMs = hasCached ? now - (Date.parse(cached.fetchedAt || "") || 0) : Infinity;
    const cachedFresh = hasCached && cachedAgeMs < staleMs;
    const wpModMs = c.wpModified ? Date.parse(c.wpModified) : 0;

    let group = -1; // no fetch needed
    let orderKey = 0;
    if (!hasCached) {
      group = 0;
      orderKey = -(wpModMs || now - 3 * 86400000) / 1000 - (c.boardOrder !== undefined ? Math.max(0, 2000 - c.boardOrder) : 0);
    } else if (cached.parserVersion !== PARSER_VERSION) {
      group = 1;
      orderKey = -(wpModMs || Date.parse(cached.detail.publishedAt || "") || 0) / 1000;
    } else if (c.wpModified && cached.modified) {
      const cacheModMs = Date.parse(cached.modified) || 0;
      if (Math.abs(cacheModMs - wpModMs) > 2000) {
        group = 1;
        orderKey = -wpModMs / 1000;
      } else if (!cachedFresh) {
        group = 2;
        orderKey = Date.parse(cached.fetchedAt || "") || 0;
      }
    } else if (!cachedFresh) {
      const inCurrentDiscovery = merged.has(c.url);
      group = inCurrentDiscovery ? 2 : 3;
      orderKey = Date.parse(cached.fetchedAt || "") || 0; // oldest fetchedAt refreshed first
    }

    return { c, cached, hasCached, group, orderKey };
  });

  const toFetch = scored
    .filter((s) => s.group >= 0)
    .sort((a, b) => (a.group !== b.group ? a.group - b.group : a.orderKey - b.orderKey));

  let fetchCount = 0;
  let okCount = 0;
  let failCount = 0;
  let cursor = 0;
  const CONCURRENCY = 6;
  const byUrl = new Map();

  async function worker() {
    while (cursor < toFetch.length && fetchCount < detailBudget) {
      if (Date.now() - started > timeoutBudgetMs) break;
      const item = toFetch[cursor++];
      if (!item) break;
      fetchCount++;
      const { c } = item;
      try {
        const html = await fetchRemoteText(c.url, 20000);
        const detail = parseSrDetail(html, c.url, c.boardHints, c);
        if (detail) {
          cache.items[c.url] = {
            modified: c.wpModified || new Date().toISOString(),
            fetchedAt: new Date().toISOString(),
            parserVersion: PARSER_VERSION,
            detail,
          };
          byUrl.set(c.url, detail);
          okCount++;
        } else {
          failCount++;
        }
      } catch {
        failCount++;
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  // Merge: newly fetched details first, then fresh cached details, then stale cached details as fallback.
  // Sort by publishedAt (SR bumps Post Date on updates) so newest announcements lead.
  for (const s of scored) {
    if (s.hasCached && !byUrl.has(s.c.url)) byUrl.set(s.c.url, s.cached.detail);
  }

  const effectiveTs = (d) => {
    const p = d.publishedAt ? Date.parse(d.publishedAt) : 0;
    return Number.isNaN(p) || !p ? Date.parse(d.fetchedAt || "") || 0 : p;
  };

  const results = Array.from(byUrl.values())
    .sort((a, b) => effectiveTs(b) - effectiveTs(a))
    .slice(0, limit);

  saveCache(cachePath, cache);

  const srMs = Date.now() - started;
  log(`✔ sarkariresult-api: ${results.length} items ready (${okCount} new detail fetches OK, ${failCount} skipped/invalid, ${fetchCount} attempted, ${srMs}ms)`);

  return results;
}

// CLI entry point
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const getArg = (flag, def) => {
    const i = args.indexOf(flag);
    return i !== -1 && args[i + 1] ? Number(args[i + 1]) : def;
  };
  fetchSarkariResultItems({
    limit: getArg("--limit", 750),
    detailBudget: getArg("--fetch-budget", 240),
    timeoutBudgetMs: getArg("--budget-ms", 150000),
  })
    .then((items) => {
      console.log("\nSample items:");
      for (const it of items.slice(0, 5)) {
        console.log(`- [${it.category}] ${it.titleEn} | lastDate=${it.lastDate || "-"} | fee=${it.importantInfo.find((k) => k.labelEn === "Application Fee")?.value || "-"}`);
        console.log(`  org=${it.organization} | src=${it.sourceUrl} | apply=${it.applyUrl || "-"} | notice=${it.noticeUrl || "-"}`);
      }
    })
    .catch((err) => {
      console.error("sarkariresult-api error:", err);
      process.exit(1);
    });
}
