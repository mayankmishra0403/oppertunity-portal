import updatesRaw from "@/data/updates.json";
import trendsRaw from "@/data/trends.json";
import metaRaw from "@/data/meta.json";
import videosRaw from "@/data/videos.json";
import { CATEGORIES, getCategoryById, getCategoryBySlug } from "./categories";
import { GUIDES } from "./guides";
import { getItemTags } from "./keywords";
import type {
  CategoryId,
  IngestMeta,
  TrendItem,
  UpdateItem,
  VideoItem,
} from "./types";

const LIVE_ITEMS = updatesRaw as unknown as UpdateItem[];
export const ALL_ITEMS: UpdateItem[] = [...LIVE_ITEMS, ...GUIDES];
export const INGEST_META = metaRaw as unknown as IngestMeta;
export const TRENDS = trendsRaw as unknown as TrendItem[];
export const VIDEOS = videosRaw as unknown as VideoItem[];

const SYNONYM_MAP: Record<string, string> = {
  रिजल्ट: "result परिणाम",
  परिणाम: "result परिणाम",
  नौकरी: "job recruitment भर्ती नौकरी",
  भर्ती: "recruitment job भर्ती",
  नौकरियां: "jobs recruitment भर्ती",
  प्रवेश: "admit card hall ticket प्रवेश",
  एडमिट: "admit card admit प्रवेश",
  "एडमिट कार्ड": "admit card प्रवेश पत्र",
  योजना: "scheme yojana योजना",
  योजनाएं: "schemes yojana योजना",
  योजनाओं: "scheme yojana योजना",
  उत्तर: "answer key उत्तर कुंजी",
  कुंजी: "answer key उत्तर कुंजी",
  पेंशन: "pension apy pension",
  कमल: "kamal yojana cm महिला",
  kamal: "कमल yojana cm women",
  आयुष्मान: "ayushman pmjay card health स्वास्थ्य",
  ayushman: "आयुष्मान pmjay card health",
  pmjay: "ayushman आयुष्मान card health",
  स्वास्थ्य: "health ayushman pmjay आयुष्मान",
  वंदना: "vandana ayushman vay",
  vandana: "वंदना ayushman वय",
  स्कूटी: "scooty scootie लड़कियों",
  scooty: "स्कूटी girls up",
  छात्रवृत्ति: "scholarship nsp छात्रवृत्ति",
  आवास: "awas housing आवास",
  किसान: "kisan pm kisan farmer किसान",
  कार्ड: "card admit",
  पत्र: "card letter notice",
  बैंक: "bank sbi ibps",
  परीक्षा: "exam examination परीक्षा",
  सूचना: "notice notification सूचना",
  आवेदन: "apply application registration आवेदन",
  तिथि: "date last date तिथि",
  सरकारी: "sarkari government नौकरी",
  सरकार: "government ministry सरकार",
  रेलवे: "railway railways rrb रेलवे",
  railway: "रेलवे railways rrb",
  railways: "रेलवे rrb railway",
  rrb: "railway रेलवे railway",
  पुलिस: "police constable si पुलिस",
  police: "पुलिस constable सिपाही",
  सिपाही: "constable police पुलिस",
  शिक्षक: "teacher tgt pgt शिक्षक",
  teacher: "शिक्षक teachers tgt pgt",
  teachers: "शिक्षक teacher शिक्षिका",
  ssc: "staff selection commission एसएससी",
  upsc: "union public service commission संघ लोक सेवा",
  nta: "national testing agency एनटीए",
  ibps: "institute banking personnel बैंक",
  sbi: "state bank of india बैंक",
  admitcard: "admit card प्रवेश पत्र",
  hallticket: "hall ticket admit card",
  "hall ticket": "admit card हॉल टिकट प्रवेश पत्र",
  syllabus: "पाठ्यक्रम सिलेबस exam pattern",
  सिलेबस: "syllabus पाठ्यक्रम",
  पाठ्यक्रम: "syllabus सिलेबस",
  "answer key": "उत्तर कुंजी उत्तर",
  admission: "प्रवेश entrance प्रवेश",
  प्रवेशपत्र: "admit card hall ticket",
  "प्रवेश पत्र": "admit card hall ticket",
  अंतिम: "last date deadline अंतिम",
  शुल्क: "fee application fee शुल्क",
  "आयु सीमा": "age limit minimum maximum आयु",
  उम्र: "age limit आयु",
  योग्यता: "qualification eligibility योग्यता",
  पात्रता: "eligibility qualification पात्रता",
  रिक्ति: "vacancy vacancies posts रिक्ति",
  रिक्तियां: "vacancies posts vacancy",
  उत्तरकुंजी: "answer key उत्तर कुंजी",
  छत्तीसगढ़: "chhattisgarh cg",
  उत्तरप्रदेश: "uttar pradesh up",
  बिहार: "bihar bpsc",
  राजस्थान: "rajasthan rpsc",
  दिल्ली: "delhi dsssb",
  मध्यप्रदेश: "madhya pradesh mp",
  sarkari: "सरकारी सरकारी",
};

function normalize(s: string): string {
  return s.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();
}

function tokenize(query: string): string[] {
  // Keep combining marks (\p{M}: Devanagari matras and halant/virama) attached to words
  return normalize(query).split(/[^\p{L}\p{N}\p{M}]+/u).filter(Boolean);
}

function searchableText(item: UpdateItem): string {
  return normalize(
    [
      item.titleEn,
      item.titleHi,
      item.originalTitle,
      item.organization,
      item.summaryEn,
      item.summaryHi,
      item.sourceName,
      item.ageLimit || "",
      (item.qualifications || []).join(" "),
      (item.importantInfo || []).map((k) => `${k.labelEn} ${k.labelHi} ${k.value}`).join(" "),
      getItemTags(item).join(" "),
      getCategoryById(item.category).nameEn,
      getCategoryById(item.category).nameHi,
    ].join(" | ")
  );
}

function matchesQuery(item: UpdateItem, query: string): number {
  if (!query.trim()) return 1;
  const hay = searchableText(item);
  const rawTokens = tokenize(query);
  if (!rawTokens.length) return 1;

  // Each core token or one of its synonyms must match (OR within synonym variants)
  const groups: string[][] = [];
  for (const tok of rawTokens) {
    const group = [tok];
    for (const [key, val] of Object.entries(SYNONYM_MAP)) {
      if (tok.includes(key)) {
        group.push(...val.toLowerCase().split(" ").filter(Boolean));
      }
    }
    groups.push(Array.from(new Set(group)));
  }

  let score = 0;
  let matchedGroups = 0;
  for (const group of groups) {
    let groupHit = false;
    for (const term of group) {
      if (hay.includes(term)) {
        groupHit = true;
        score += item.titleEn.toLowerCase().includes(term) || item.titleHi.includes(term) ? 5 : 2;
      }
    }
    if (groupHit) matchedGroups++;
  }

  // Full phrase bonus
  if (hay.includes(normalize(query))) score += 15;

  if (matchedGroups === 0) return 0;
  // Partial query tolerance: match if >=60% groups hit (or 1 group for short queries)
  if (matchedGroups < rawTokens.length && matchedGroups / rawTokens.length < 0.6) return 0;
  return score;
}

function effectiveDateTs(item: UpdateItem): number {
  const d = item.publishedAt || item.deadlineIso;
  if (!d) return 0;
  const t = Date.parse(d);
  return Number.isNaN(t) ? 0 : t;
}

export function sortLiveFirst(items: UpdateItem[], sortBy: "newest" | "deadline" = "newest"): UpdateItem[] {
  const nonGuides = items.filter((i) => !i.isGuide);
  const guides = items.filter((i) => i.isGuide);

  nonGuides.sort((a, b) => {
    if (sortBy === "deadline") {
      const now = Date.now() - 86400000;
      const da = a.deadlineIso ? Date.parse(a.deadlineIso) : Number.MAX_SAFE_INTEGER;
      const db = b.deadlineIso ? Date.parse(b.deadlineIso) : Number.MAX_SAFE_INTEGER;
      const aOpen = da >= now ? 0 : 1;
      const bOpen = db >= now ? 0 : 1;
      if (aOpen !== bOpen) return aOpen - bOpen;
      if (da !== db) return da - db;
    }
    const diff = effectiveDateTs(b) - effectiveDateTs(a);
    if (diff !== 0) return diff;
    return Date.parse(b.fetchedAt || "2026-01-01") - Date.parse(a.fetchedAt || "2026-01-01");
  });

  guides.sort((a, b) => a.slug.localeCompare(b.slug));
  return [...nonGuides, ...guides];
}

export function getItemsByCategory(
  categoryId: CategoryId | "all",
  opts?: { sort?: "newest" | "deadline"; includeGuides?: boolean; limit?: number }
): UpdateItem[] {
  const includeGuides = opts?.includeGuides ?? true;
  let filtered = ALL_ITEMS.filter((item) => {
    const inCat =
      categoryId === "all" ||
      item.category === categoryId ||
      (item.extraCategories && item.extraCategories.includes(categoryId));
    if (!inCat) return false;
    if (!includeGuides && item.isGuide) return false;
    return true;
  });

  filtered = sortLiveFirst(filtered, opts?.sort || "newest");
  if (opts?.limit) return filtered.slice(0, opts.limit);
  return filtered;
}

export function getCategoryCount(categoryId: CategoryId): number {
  return ALL_ITEMS.filter(
    (i) => !i.isGuide && (i.category === categoryId || i.extraCategories?.includes(categoryId))
  ).length;
}

export function getItemBySlug(categorySlug: string, slug: string): UpdateItem | undefined {
  const cat = getCategoryBySlug(categorySlug);
  if (!cat) return undefined;
  return ALL_ITEMS.find(
    (i) =>
      i.slug === slug && (i.category === cat.id || i.extraCategories?.includes(cat.id))
  );
}

export function getItemBySlugAny(slug: string): UpdateItem | undefined {
  return ALL_ITEMS.find((i) => i.slug === slug);
}

export function searchItems(
  query: string,
  opts?: { category?: string; source?: string; sort?: "newest" | "relevance" }
): UpdateItem[] {
  let list = ALL_ITEMS;
  if (opts?.category && opts.category !== "all") {
    const catId = opts.category as CategoryId;
    list = list.filter((i) => i.category === catId || i.extraCategories?.includes(catId));
  }
  if (opts?.source && opts.source !== "all") {
    const q = opts.source.toLowerCase();
    list = list.filter(
      (i) => i.sourceName.toLowerCase().includes(q) || i.organization.toLowerCase().includes(q)
    );
  }

  if (!query.trim()) {
    return sortLiveFirst(list, "newest");
  }

  const scored = list
    .map((item) => ({ item, score: matchesQuery(item, query) }))
    .filter((x) => x.score > 0);

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (opts?.sort === "relevance") return effectiveDateTs(b.item) - effectiveDateTs(a.item);
    if (a.item.isGuide !== b.item.isGuide) return a.item.isGuide ? 1 : -1;
    return effectiveDateTs(b.item) - effectiveDateTs(a.item);
  });

  return scored.map((x) => x.item);
}

const ORG_STOPWORDS = new Set([
  "commission", "recruitment", "board", "service", "services", "india", "indian", "national",
  "limited", "corporation", "department", "directorate", "subordinate", "uttar", "pradesh",
  "government", "ministry", "examination", "council", "agency", "authority", "sarkari", "result",
]);

const GENERIC_TAGS = new Set(["sarkari job", "latest job", "result", "sarkari result", "bharti", "exam date", "sarkari exam"]);

export function getRelatedItems(item: UpdateItem, limit = 6): UpdateItem[] {
  const sameCat = ALL_ITEMS.filter(
    (i) =>
      i.slug !== item.slug &&
      (i.category === item.category || i.extraCategories?.includes(item.category))
  );
  const orgWords = item.organization
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2 && !ORG_STOPWORDS.has(w));
  const shortOrgAcronym = item.organization.match(/\(([A-Z]{2,8})\)/)?.[1]?.toLowerCase();
  const myTags = new Set((item.tags || []).map((t) => t.toLowerCase()).filter((t) => !GENERIC_TAGS.has(t)));

  const scored = sameCat.map((cand) => {
    let score = 0;
    const candOrg = cand.organization.toLowerCase();
    for (const w of orgWords) {
      if (candOrg.includes(w)) score += 6;
    }
    if (shortOrgAcronym && candOrg.includes(shortOrgAcronym)) score += 6;
    for (const t of cand.tags || []) {
      if (myTags.has(t.toLowerCase())) score += 3;
    }
    if (cand.isGuide === item.isGuide) score += 1;
    if (cand.isGuide) score -= 2;
    return { cand, score };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return effectiveDateTs(b.cand) - effectiveDateTs(a.cand);
  });
  return scored.slice(0, limit).map((s) => s.cand);
}

export function getStatus(item: UpdateItem): {
  type: "guide" | "new" | "closed" | "live";
  labelEn: string;
  labelHi: string;
} {
  if (item.isGuide) return { type: "guide", labelEn: "Guide", labelHi: "गाइड" };
  if (item.deadlineIso) {
    const dl = Date.parse(item.deadlineIso);
    if (!Number.isNaN(dl) && dl < Date.now() - 6 * 3600 * 1000) {
      return { type: "closed", labelEn: "Last date passed", labelHi: "अंतिम तिथि बीती" };
    }
  }
  if (item.publishedAt) {
    const pub = Date.parse(item.publishedAt);
    if (!Number.isNaN(pub) && Date.now() - pub < 10 * 86400000) {
      return { type: "new", labelEn: "NEW", labelHi: "नया" };
    }
  }
  return { type: "live", labelEn: "", labelHi: "" };
}

export function getTrendingBoardItems(limit = 10): UpdateItem[] {
  // Blend items matching real Google Trends India keywords with fresh official updates
  const trendTerms = TRENDS.map((t) => t.title.toLowerCase());
  const liveOnly = getItemsByCategory("all", { includeGuides: false });
  const scored = liveOnly.map((item) => {
    const hay = normalize(item.titleEn + " " + item.organization + " " + (item.tags || []).join(" "));
    let bonus = 0;
    for (const t of trendTerms) {
      if (t.length > 3 && hay.includes(t)) bonus += 100;
      for (const word of t.split(/\s+/)) {
        if (word.length >= 4 && /[a-z]{4,}/.test(word) && hay.includes(word)) bonus += 15;
      }
    }
    return { item, score: bonus + effectiveDateTs(item) / 1e12 };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => x.item);
}

export interface ItemFaq {
  qEn: string;
  qHi: string;
  aEn: string;
  aHi: string;
}

export function buildFaqs(item: UpdateItem, domain: string): ItemFaq[] {
  const faqs: ItemFaq[] = [];
  const cleanDomain = domain || "official website";

  if (item.isGuide) {
    if (item.customFaqs && item.customFaqs.length > 0) {
      for (const f of item.customFaqs) faqs.push({ ...f });
      faqs.push({
        qEn: "Where can I open the portal / application link for this guide?",
        qHi: "इस गाइड का पोर्टल / आवेदन लिंक कहाँ से खोलें?",
        aEn: `Use the direct links listed in the Important Links section at the top of this page (portal domain: ${cleanDomain}).`,
        aHi: `इस पेज के शीर्ष पर दिए गए महत्वपूर्ण लिंक अनुभाग से सीधे पोर्टल खोलें (पोर्टल डोमेन: ${cleanDomain})।`,
      });
      return faqs;
    }
    faqs.push({
      qEn: `How do I apply or check ${item.titleEn.split("—")[0].split("(")[0].trim()} online?`,
      qHi: `ऑनलाइन आवेदन / जांच कैसे करें?`,
      aEn: item.stepsEn?.[0] || `Open the portal using the link on this page (${cleanDomain}) and follow the application steps.`,
      aHi: item.stepsHi?.[0] || `इस पेज पर दिए गए लिंक (${cleanDomain}) से पोर्टल खोलें और आवेदन के चरण अपनाएं।`,
    });
    faqs.push({
      qEn: "What are the eligibility rules for this scheme / service?",
      qHi: "इस योजना / सेवा की पात्रता क्या है?",
      aEn:
        "Read the Eligibility Criteria section on this page for category, age/income and residency rules, and check the detailed guidelines linked in the Important Links section for exact conditions.",
      aHi:
        "श्रेणी, आयु/आय और निवास के नियमों के लिए इस पेज का पात्रता मानदंड अनुभाग पढ़ें, और सटीक शर्तों के लिए महत्वपूर्ण लिंक अनुभाग में दिया गया विस्तृत दस्तावेज़ देखें।",
    });
    faqs.push({
      qEn: "Which documents are commonly needed?",
      qHi: "कौन-से दस्तावेज़ सामान्यतः चाहिए होते हैं?",
      aEn: item.stepsHi && item.stepsEn
        ? "Commonly required documents include Aadhaar/photo ID, mobile number linked for OTP/eKYC, bank passbook details for DBT (for schemes) or scanned photograph and signature (for online forms), plus category/income/domicile certificates if applicable. See the Documents Needed checklist on this page."
        : `Commonly required documents include Aadhaar/photo ID and scanned photograph & signature for online forms. See the Documents Needed section on this page and the notice on ${cleanDomain} for the exact list.`,
      aHi:
        "सामान्यतः आधार/पहचान पत्र, OTP/eKYC के लिए मोबाइल नंबर, ऑनलाइन फॉर्म हेतु स्कैन किया फोटो व हस्ताक्षर, DBT योजनाओं में बैंक पासबुक विवरण और लागू होने पर जाति/आय/निवास प्रमाण पत्र चाहिए होते हैं। सूची के लिए इस पेज का 'आवश्यक दस्तावेज़' अनुभाग देखें।",
    });
    return faqs;
  }

  const infoValue = (re: RegExp) => item.importantInfo.find((kv) => re.test(kv.labelEn) || re.test(kv.labelHi))?.value;

  faqs.push({
    qEn: `Where can I download the notification or open the link for "${item.originalTitle.slice(0, 60)}${item.originalTitle.length > 60 ? "…" : ""}"?`,
    qHi: "नोटिफिकेशन PDF डाउनलोड करें या लिंक कहाँ से खोलें?",
    aEn: `All direct links for this update are listed in the Important Links section on this page. The main link opens ${cleanDomain}, and separate buttons are provided for Apply Online, Notification PDF, Result / Admit Card and Official Website where available.`,
    aHi: `इस अपडेट के सभी सीधे लिंक इस पेज के महत्वपूर्ण लिंक अनुभाग में दिए गए हैं। मुख्य लिंक ${cleanDomain} पर जाता है, और Apply Online, Notification PDF, Result / Admit Card तथा वेबसाइट के अलग बटन भी दिए गए हैं।`,
  });

  if (item.lastDate) {
    faqs.push({
      qEn: "What is the last date to apply for this update?",
      qHi: "आवेदन करने की अंतिम तिथि क्या है?",
      aEn: `The last date mentioned for this update is ${item.lastDate}. If a date-extension notice is listed under Important Links, the revised schedule there will show the latest closing date.`,
      aHi: `इस अपडेट के लिए दी गई अंतिम तिथि ${item.lastDate} है। यदि महत्वपूर्ण लिंक में तिथि विस्तार की सूचना दी गई है, तो वहां नवीनतम अंतिम तिथि देखें।`,
    });
  }

  const pdfElig = item.qualifications?.slice(0, 2) || item.pdfFacts?.eligibility?.slice(0, 2) || [];
  faqs.push({
    qEn: "What is the qualification / eligibility required?",
    qHi: "आवश्यक शैक्षणिक योग्यता / पात्रता क्या है?",
    aEn: pdfElig.length
      ? `Eligibility details listed for this update: ${pdfElig.join(" | ")}`
      : item.category === "admit-cards"
        ? "Candidates who completed registration/application for this examination can download the admit card using their login credentials. Post-wise eligibility is given in the exam notification."
        : item.category === "results"
          ? "Candidates who appeared in the concerned examination stage can check their result/scorecard using their Roll Number / Application Number on the linked portal."
          : `Eligibility depends on educational qualification, age limit and category rules set by ${item.organization}. Check the Key Details and Eligibility sections on this page for the listed conditions.`,
    aHi: pdfElig.length
      ? `इस अपडेट में दी गई पात्रता जानकारी: ${pdfElig.join(" | ")}`
      : item.category === "admit-cards"
        ? "जिन अभ्यर्थियों ने इस परीक्षा के लिए आवेदन किया है, वे लॉगिन विवरण से प्रवेश पत्र डाउनलोड कर सकते हैं। पद-वार पात्रता परीक्षा सूचना में दी जाती है।"
        : item.category === "results"
          ? "संबंधित परीक्षा चरण में शामिल अभ्यर्थी Roll Number / Application Number से लिंक किए गए पोर्टल पर रिजल्ट / स्कोरकार्ड देख सकते हैं।"
          : `पात्रता ${item.organization} द्वारा निर्धारित शैक्षणिक योग्यता, आयु सीमा और श्रेणी नियमों पर निर्भर करती है। इस पेज के मुख्य विवरण और पात्रता अनुभाग में दिए गए विवरण देखें।`,
  });

  const feeVal = infoValue(/fee|शुल्क/i) || item.pdfFacts?.fee?.slice(0, 3).join(" | ");
  if (feeVal) {
    faqs.push({
      qEn: "What is the application fee?",
      qHi: "आवेदन शुल्क कितना है?",
      aEn: `Application fee details: ${feeVal}`,
      aHi: `आवेदन शुल्क का विवरण: ${feeVal}`,
    });
  }

  const ageVal = infoValue(/age limit|आयु/i) || item.ageLimit;
  if (ageVal) {
    faqs.push({
      qEn: "What is the age limit?",
      qHi: "आयु सीमा क्या है?",
      aEn: `The age limit mentioned is ${ageVal}. Age relaxation for reserved categories, if applicable, follows the category-wise rules in the notification.`,
      aHi: `दी गई आयु सीमा ${ageVal} है। आरक्षित श्रेणियों के लिए आयु में छूट, यदि लागू हो, श्रेणी-वार नियमों के अनुसार मिलती है।`,
    });
  }

  if (item.examDate && item.examDate !== "NA") {
    faqs.push({
      qEn: "What is the examination date?",
      qHi: "परीक्षा की तारीख क्या है?",
      aEn: `The examination date mentioned is ${item.examDate}. Check your admit card for exam shift, reporting time and centre details.`,
      aHi: `परीक्षा तिथि के रूप में ${item.examDate} दी गई है। पारी, रिपोर्टिंग समय और परीक्षा केंद्र के विवरण के लिए अपना प्रवेश पत्र देखें।`,
    });
  }

  faqs.push({
    qEn: `How many vacancies/posts are there and which organization is this from?`,
    qHi: "कुल कितनी रिक्तियां / पद हैं और किस संगठन से है?",
    aEn: item.totalPosts
      ? `This update is from ${item.organization} with ${item.totalPosts} total posts/vacancies listed in the details.`
      : `This update is published by / relates to ${item.organization}. Refer to the vacancy table and Important Links on this page for post-wise counts.`,
    aHi: item.totalPosts
      ? `यह अपडेट ${item.organization} से संबंधित है और विवरण में कुल ${item.totalPosts} पदों की जानकारी दी गई है।`
      : `यह अपडेट ${item.organization} से संबंधित है। पद-वार संख्या के लिए इस पेज की रिक्ति तालिका और महत्वपूर्ण लिंक देखें।`,
  });

  return faqs;
}

export const CATEGORIES_LIST = CATEGORIES;
