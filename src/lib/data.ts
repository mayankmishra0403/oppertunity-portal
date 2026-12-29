import updatesRaw from "@/data/updates.json";
import trendsRaw from "@/data/trends.json";
import metaRaw from "@/data/meta.json";
import { CATEGORIES, getCategoryById, getCategoryBySlug } from "./categories";
import { GUIDES } from "./guides";
import type {
  CategoryId,
  IngestMeta,
  TrendItem,
  UpdateItem,
} from "./types";

const LIVE_ITEMS = updatesRaw as unknown as UpdateItem[];
export const ALL_ITEMS: UpdateItem[] = [...LIVE_ITEMS, ...GUIDES];
export const INGEST_META = metaRaw as unknown as IngestMeta;
export const TRENDS = trendsRaw as unknown as TrendItem[];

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
  if (item.isGuide) {
    faqs.push({
      qEn: `How do I apply or check ${item.titleEn.split("—")[0].split("(")[0].trim()} on the official portal?`,
      qHi: `आधिकारिक पोर्टल पर आवेदन / जांच कैसे करें?`,
      aEn: item.stepsEn?.[0] || `Visit the official website (${domain}) directly using the official link on this page.`,
      aHi: item.stepsHi?.[0] || `सीधे इस पेज पर दिए गए आधिकारिक लिंक (${domain}) का उपयोग करें।`,
    });
    faqs.push({
      qEn: "Is oppertunity.xyz the official website for this scheme?",
      qHi: "क्या oppertunity.xyz इस योजना की आधिकारिक वेबसाइट है?",
      aEn: `No. We are an independent information portal. All applications and verification must be completed only on the official government website (${domain}).`,
      aHi: `नहीं। हम एक स्वतंत्र सूचना पोर्टल हैं। सभी आवेदन और सत्यापन केवल आधिकारिक सरकारी वेबसाइट (${domain}) पर करें।`,
    });
    return faqs;
  }

  faqs.push({
    qEn: `Where can I read the official notification for "${item.originalTitle.slice(0, 70)}${item.originalTitle.length > 70 ? "…" : ""}"?`,
    qHi: "इस अपडेट की आधिकारिक सूचना कहां पढ़ें?",
    aEn: `You can read and verify the complete official notice on the official source website (${domain}) using the Important Official Links section on this page.`,
    aHi: `आप इस पेज के 'महत्वपूर्ण आधिकारिक लिंक' अनुभाग से आधिकारिक स्रोत (${domain}) पर जाकर पूरी सूचना पढ़ और सत्यापित कर सकते हैं।`,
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
