import updatesRaw from "@/data/updates.json";
import trendsRaw from "@/data/trends.json";
import metaRaw from "@/data/meta.json";
import videosRaw from "@/data/videos.json";
import { CATEGORIES, getCategoryById, getCategoryBySlug } from "./categories";
import { GUIDES } from "./guides";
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
  सरकारी: "sarkari government official",
  सरकार: "government ministry official",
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
      (item.tags || []).join(" "),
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

export function getRelatedItems(item: UpdateItem, limit = 6): UpdateItem[] {
  const sameCat = ALL_ITEMS.filter(
    (i) =>
      i.slug !== item.slug &&
      (i.category === item.category || i.extraCategories?.includes(item.category))
  );
  const orgKey = item.organization.toLowerCase().split(" ")[0];
  sameCat.sort((a, b) => {
    const aOrg = a.organization.toLowerCase().includes(orgKey) ? 1 : 0;
    const bOrg = b.organization.toLowerCase().includes(orgKey) ? 1 : 0;
    if (aOrg !== bOrg) return bOrg - aOrg;
    if (a.isGuide !== b.isGuide) return a.isGuide ? 1 : -1;
    return effectiveDateTs(b) - effectiveDateTs(a);
  });
  return sameCat.slice(0, limit);
}

export function getStatus(item: UpdateItem): {
  type: "guide" | "new" | "closed" | "live";
  labelEn: string;
  labelHi: string;
} {
  if (item.isGuide) return { type: "guide", labelEn: "Official Guide", labelHi: "आधिकारिक गाइड" };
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
        qEn: "Is oppertunity.xyz the official website of this scheme?",
        qHi: "क्या oppertunity.xyz इस योजना की आधिकारिक वेबसाइट है?",
        aEn: `No. oppertunity.xyz is an independent information guide that explains official rules in simple language. Applications, document uploads and verification happen only on the official government portal (${cleanDomain}).`,
        aHi: `नहीं। oppertunity.xyz एक स्वतंत्र जानकारी पोर्टल है, जो आधिकारिक नियमों को सरल भाषा में समझाता है। आवेदन, दस्तावेज़ अपलोड और सत्यापन केवल सरकार की आधिकारिक वेबसाइट (${cleanDomain}) पर ही होते हैं।`,
      });
      return faqs;
    }
    faqs.push({
      qEn: `How do I apply or check ${item.titleEn.split("—")[0].split("(")[0].trim()} on the official portal?`,
      qHi: `आधिकारिक पोर्टल पर आवेदन / जांच कैसे करें?`,
      aEn: item.stepsEn?.[0] || `Visit the official website (${cleanDomain}) directly using the official link on this page.`,
      aHi: item.stepsHi?.[0] || `सीधे इस पेज पर दिए गए आधिकारिक लिंक (${cleanDomain}) का उपयोग करें।`,
    });
    faqs.push({
      qEn: "Who is eligible, and where can I verify the exact eligibility rules?",
      qHi: "पात्रता (Eligibility) क्या है और सटीक शर्तें कहाँ जांचें?",
      aEn:
        "Please read the 'Official Eligibility Highlights' listed in the Eligibility Criteria section on this page, then confirm your category, age/income and residential rules in the official notification on " +
        cleanDomain +
        " before submitting the form.",
      aHi:
        "इस पेज के 'पात्रता मानदंड (Eligibility Criteria)' अनुभाग में दिए गए आधिकारिक स्रोत के बिंदु पढ़ें और फॉर्म भरने से पहले " +
        cleanDomain +
        " पर अपनी श्रेणी, आयु/आय और निवास संबंधी सटीक शर्तों की पुष्टि करें।",
    });
    faqs.push({
      qEn: "Which documents are commonly needed?",
      qHi: "कौन-से दस्तावेज़ सामान्यतः चाहिए होते हैं?",
      aEn: item.stepsHi && item.stepsEn
        ? "Commonly required documents include Aadhaar/photo ID, mobile number linked for OTP/eKYC, bank passbook details for DBT (for schemes) or scanned photograph and signature (for online forms), plus category/income/domicile certificates if applicable. Always cross-check the official checklist on this page."
        : `Commonly required documents include Aadhaar/photo ID and scanned photograph & signature for online forms. See the Documents Needed section on this page and the official notice on ${cleanDomain} for the exact list.`,
      aHi:
        "सामान्यतः आधार/पहचान पत्र, OTP/eKYC के लिए मोबाइल नंबर, ऑनलाइन फॉर्म हेतु स्कैन किया फोटो व हस्ताक्षर, DBT योजनाओं में बैंक पासबुक विवरण और लागू होने पर जाति/आय/निवास प्रमाण पत्र चाहिए होते हैं। सटीक सूची के लिए इस पेज के 'आवश्यक दस्तावेज़' अनुभाग और आधिकारिक सूचना देखें।",
    });
    faqs.push({
      qEn: "Is oppertunity.xyz the official website for this scheme?",
      qHi: "क्या oppertunity.xyz इस योजना की आधिकारिक वेबसाइट है?",
      aEn: `No. We are an independent information portal. All applications and verification must be completed only on the official government website (${cleanDomain}).`,
      aHi: `नहीं। हम एक स्वतंत्र सूचना पोर्टल हैं। सभी आवेदन और सत्यापन केवल आधिकारिक सरकारी वेबसाइट (${cleanDomain}) पर करें।`,
    });
    return faqs;
  }

  faqs.push({
    qEn: `Where can I read the official notification for "${item.originalTitle.slice(0, 70)}${item.originalTitle.length > 70 ? "…" : ""}"?`,
    qHi: "इस अपडेट की आधिकारिक सूचना कहां पढ़ें?",
    aEn: `You can read and verify the complete official notice on the official source website (${cleanDomain}) using the Important Official Links section on this page.`,
    aHi: `आप इस पेज के 'महत्वपूर्ण आधिकारिक लिंक' अनुभाग से आधिकारिक स्रोत (${cleanDomain}) पर जाकर पूरी सूचना पढ़ और सत्यापित कर सकते हैं।`,
  });

  const pdfElig = item.pdfFacts?.eligibility?.slice(0, 2) || [];
  faqs.push({
    qEn: "What are the eligibility criteria for this update?",
    qHi: "इस अपडेट के लिए पात्रता (Eligibility) क्या है?",
    aEn: pdfElig.length
      ? `As stated verbatim in the official notice: ${pdfElig.join(" ")} Please read the complete eligibility conditions in the official notification before applying.`
      : item.category === "admit-cards"
        ? "Candidates who successfully completed registration/application for this examination as per the official notice are generally eligible to download the admit card. Verify your category/post eligibility in the original notification."
        : item.category === "results"
          ? "Candidates who appeared in the concerned examination/recruitment stage can check their result using their Roll Number / Application Number and required credentials on the official portal."
          : `Eligibility depends on educational qualification, age limit, nationality/residency and category-specific rules specified by ${item.organization}. Check the 'Eligibility Criteria' section on this page and confirm exact conditions in the official notice on ${cleanDomain}.`,
    aHi: pdfElig.length
      ? `आधिकारिक PDF में उल्लिखित मूल पंक्तियाँ: ${pdfElig.join(" ")} आवेदन से पहले पूरी पात्रता शर्तें आधिकारिक विज्ञप्ति में जरूर पढ़ें।`
      : item.category === "admit-cards"
        ? "आम तौर पर जिन अभ्यर्थियों ने आधिकारिक सूचना के अनुसार इस परीक्षा के लिए सफल पंजीकरण/आवेदन किया है, वे प्रवेश पत्र डाउनलोड कर सकते हैं। अपनी श्रेणी/पद की सटीक पात्रता मूल विज्ञप्ति में जांचें।"
        : item.category === "results"
          ? "संबंधित परीक्षा/भर्ती चरण में सम्मिलित अभ्यर्थी आधिकारिक पोर्टल पर Roll Number / Application Number और आवश्यक विवरण से अपना परिणाम देख सकते हैं।"
          : `पात्रता ${item.organization} द्वारा निर्धारित शैक्षणिक योग्यता, आयु सीमा, नागरिकता/निवास और श्रेणी-विशेष नियमों पर निर्भर करती है। इस पेज के 'पात्रता मानदंड' अनुभाग के बिंदु देखें और सटीक शर्तों की पुष्टि ${cleanDomain} पर आधिकारिक विज्ञप्ति से करें।`,
  });

  faqs.push({
    qEn: "What documents or details do I need to apply or download?",
    qHi: "आवेदन या डाउनलोड के लिए कौन-से दस्तावेज़/विवरण चाहिए?",
    aEn:
      item.category === "admit-cards"
        ? "Generally you need your Application Number / Roll Number, Date of Birth or password, and a security pin/captcha from the official download portal. On exam day carry a printed admit card and an original valid photo ID as instructed in the admit card."
        : item.category === "results"
          ? "Generally Roll Number / Application Number / Registration Number and Date of Birth (or captcha) are needed to view the scorecard/result PDF on the official portal."
          : "Commonly required items for online forms include a valid email ID and mobile number, scanned recent passport-size photograph, scanned signature, educational qualification certificates/mark sheets, ID proof (such as Aadhaar), and caste/income/EWS/PwD certificates if claiming relaxation — verify exact specifications in the official notification.",
    aHi:
      item.category === "admit-cards"
        ? "सामान्यतः आधिकारिक पोर्टल से प्रवेश पत्र डाउनलोड करने के लिए Application Number / Roll Number, जन्म तिथि या password और security pin/captcha चाहिए होता है। परीक्षा दिवस मुद्रित प्रवेश पत्र और मूल वैध फोटो पहचान पत्र साथ लाएँ।"
        : item.category === "results"
          ? "आधिकारिक पोर्टल पर परिणाम/स्कोरकार्ड देखने के लिए सामान्यतः Roll Number / Application Number / Registration Number और जन्म तिथि (या captcha) चाहिए होता है।"
          : "ऑनलाइन फॉर्म के लिए सामान्यतः सक्रिय ईमेल व मोबाइल नंबर, स्कैन किया हालिया पासपोर्ट साइज फोटो, स्कैन हस्ताक्षर, शैक्षणिक प्रमाण पत्र/मार्कशीट, पहचान प्रमाण (जैसे आधार) और आरक्षण/छूट हेतु जाति/आय/EWS/PwD प्रमाण पत्र चाहिए होते हैं — सटीक साइज और प्रारूप आधिकारिक विज्ञप्ति में देखें।",
  });

  if (item.lastDate) {
    faqs.push({
      qEn: "What is the last date mentioned in this update?",
      qHi: "इस अपडेट में अंतिम तिथि क्या है?",
      aEn: `The date mentioned by the source is ${item.lastDate}. Please confirm the exact closing time and any extensions on the official website before applying.`,
      aHi: `स्रोत द्वारा दी गई तिथि ${item.lastDate} है। आवेदन से पहले कृपया सटीक समय और संभावित समय-विस्तार की पुष्टि आधिकारिक वेबसाइट पर करें।`,
    });
  }

  if (item.examDate && item.examDate !== "NA") {
    faqs.push({
      qEn: "What is the examination date?",
      qHi: "परीक्षा की तारीख क्या है?",
      aEn: `As listed on the official source: ${item.examDate}. Always check the exam-day instructions and admit card for final schedule details.`,
      aHi: `आधिकारिक स्रोत के अनुसार: ${item.examDate}। अंतिम समय-सारणी और निर्देशों के लिए परीक्षा सूचना व प्रवेश पत्र जरूर देखें।`,
    });
  }

  faqs.push({
    qEn: "Is this an official government website?",
    qHi: "क्या यह सरकार की आधिकारिक वेबसाइट है?",
    aEn: `No. oppertunity.xyz is not affiliated with any government body. We automatically fetch public information from ${item.sourceName}. Always apply or download only from official links.`,
    aHi: `नहीं। oppertunity.xyz किसी भी सरकारी संगठन से संबद्ध नहीं है। जानकारी ${item.sourceName} से स्वचालित रूप से ली जाती है। आवेदन या डाउनलोड केवल आधिकारिक लिंक से करें।`,
  });

  return faqs;
}

export const CATEGORIES_LIST = CATEGORIES;
