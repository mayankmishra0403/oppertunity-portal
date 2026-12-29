import type { Lang, UpdateItem } from "./types";

export const SITE_URL = "https://oppertunity.xyz";
export const SITE_NAME = "Opportunity";
export const SITE_DOMAIN = "oppertunity.xyz";

export const UI = {
  en: {
    tagline: "Sarkari Jobs, Results, Admit Cards & Schemes",
    heroTitle: "Sarkari Jobs, Results & Schemes — Directly from Official Sources.",
    heroSubtitle:
      "Live government jobs, results, admit cards, exams and welfare schemes in Hindi & English — automatically fetched from official government portals, never copied from third-party sites.",
    searchPlaceholder: "Search SSC, NTA, UPSC, Bank Jobs, Result, Yojana…",
    searchBtn: "Search",
    popularSearches: "Popular:",
    liveFromSources: "Live updates from official sources",
    officialSources: "Official sources",
    languages: "Hindi + English",
    latestUpdates: "Latest Official Updates",
    viewAll: "View All",
    trendingIndia: "Trending Searches in India",
    trendingSub: "Live trending queries from Google Trends India",
    officialPortals: "Quick Links to Official Portals",
    notGovt: "This is NOT an official government website.",
    disclaimerShort:
      "oppertunity.xyz is an independent information portal. We fetch and summarize publicly available notices from official government sources. Always verify details and apply only through the official website links provided.",
    officialSource: "Official Source",
    lastChecked: "Last fetched",
    publishedOn: "Published on",
    lastDate: "Last Date",
    examDate: "Exam Date",
    guideBadge: "Official Guide",
    newBadge: "NEW",
    closedBadge: "Closed",
    applyOnline: "Apply Online (Official)",
    downloadNotice: "Official Notice / PDF",
    visitOfficial: "Visit Official Website",
    importantLinks: "Important Official Links",
    importantInfo: "Key Details",
    overview: "Overview",
    officialHighlights: "From the Official Release",
    howToApply: "How to Apply / Check on Official Portal",
    faq: "Frequently Asked Questions (FAQ)",
    relatedUpdates: "Related Official Updates",
    sourceLabel: "Source",
    fetchedFrom: "Fetched automatically from",
    crossLangNoteEn:
      "Original official release (in Hindi) is shown above as published. Click the official link for the full document.",
    crossLangNoteHi:
      "ऊपर दी गई मूल विज्ञप्ति अंग्रेज़ी में है। पूरा दस्तावेज़ पढ़ने के लिए आधिकारिक लिंक खोलें।",
    home: "Home",
    sourcesStatus: "Sources & Live Fetch Status",
    editorialPolicy: "Editorial Policy",
    about: "About Us",
    contact: "Contact",
    privacy: "Privacy Policy",
    disclaimer: "Disclaimer",
    guidesSection: "Evergreen Official Guides & Portals",
    guidesSub: "Reference guides with direct links to official government portals",
    trustTitle: "Why trust Opportunity?",
    trust1Title: "Official sources only",
    trust1Body:
      "Data is fetched automatically from .gov.in, .nic.in and PSU official domains — never from unofficial aggregators.",
    trust2Title: "Direct official links",
    trust2Body:
      "Every listing points you straight to the original notice, PDF or official portal. No misleading download buttons.",
    trust3Title: "Bilingual by design",
    trust3Body:
      "Full interface in English and हिन्दी, with native Hindi releases from PIB and clear bilingual summaries.",
    browseByCategory: "Browse by Category",
    latestBoardTitle: "Today's Sarkari Board",
    filterAll: "All Sources",
    sortNewest: "Newest first",
    sortDeadline: "Closing soon",
    loadMore: "Load more",
    noResults: "No matching updates found.",
    noResultsHint:
      "Try a broader keyword (like NTA, UPSC, Bank, Result, Yojana) or explore categories below.",
    checkAgain: "Last auto-sync:",
    itemsLive: "live items",
    officialLinkSafe: "Opens official government / organization website",
    showOriginal: "Official title as published",
  },
  hi: {
    tagline: "सरकारी नौकरी, रिजल्ट, प्रवेश पत्र और योजनाएं",
    heroTitle: "सरकारी नौकरी, रिजल्ट और योजनाएं — सीधे आधिकारिक स्रोत से",
    heroSubtitle:
      "सरकारी नौकरी, रिजल्ट, प्रवेश पत्र, परीक्षा सूचना और सरकारी योजनाएं — हिन्दी और English में, बिना किसी थर्ड-पार्टी वेबसाइट से कॉपी किए, सीधे आधिकारिक पोर्टल से अपने आप अपडेट।",
    searchPlaceholder: "SSC, NTA, UPSC, बैंक भर्ती, Result, योजना खोजें…",
    searchBtn: "खोजें",
    popularSearches: "लोकप्रिय:",
    liveFromSources: "आधिकारिक स्रोतों से लाइव अपडेट",
    officialSources: "आधिकारिक स्रोत",
    languages: "हिन्दी + English",
    latestUpdates: "नवीनतम आधिकारिक अपडेट",
    viewAll: "सभी देखें",
    trendingIndia: "भारत में ट्रेंडिंग सर्च",
    trendingSub: "Google Trends India से लाइव ट्रेंडिंग खोजें",
    officialPortals: "आधिकारिक पोर्टल क्विक लिंक",
    notGovt: "यह कोई आधिकारिक सरकारी वेबसाइट नहीं है।",
    disclaimerShort:
      "oppertunity.xyz एक स्वतंत्र सूचना पोर्टल है। हम सरकारी आधिकारिक स्रोतों से सार्वजनिक रूप से उपलब्ध सूचनाएं प्राप्त कर सारांश देते हैं। आवेदन से पहले विवरण की पुष्टि और आवेदन केवल आधिकारिक वेबसाइट पर करें।",
    officialSource: "आधिकारिक स्रोत",
    lastChecked: "अंतिम अपडेट जांच",
    publishedOn: "प्रकाशित तिथि",
    lastDate: "अंतिम तिथि",
    examDate: "परीक्षा तिथि",
    guideBadge: "आधिकारिक गाइड",
    newBadge: "नया",
    closedBadge: "समाप्त",
    applyOnline: "ऑनलाइन आवेदन (Official)",
    downloadNotice: "आधिकारिक नोटिस / PDF",
    visitOfficial: "आधिकारिक वेबसाइट खोलें",
    importantLinks: "महत्वपूर्ण आधिकारिक लिंक",
    importantInfo: "मुख्य विवरण",
    overview: "परिचय",
    officialHighlights: "आधिकारिक प्रेस विज्ञप्ति से मुख्य जानकारी",
    howToApply: "आधिकारिक पोर्टल पर आवेदन / जांच कैसे करें",
    faq: "अक्सर पूछे जाने वाले प्रश्न (FAQ)",
    relatedUpdates: "संबंधित सरकारी अपडेट",
    sourceLabel: "स्रोत",
    fetchedFrom: "स्वचालित रूप से प्राप्त किया गया स्रोत",
    crossLangNoteEn:
      "ऊपर दी गई मूल विज्ञप्ति हिन्दी में है। पूरा दस्तावेज़ पढ़ने के लिए आधिकारिक लिंक खोलें।",
    crossLangNoteHi:
      "ऊपर दी गई मूल विज्ञप्ति अंग्रेज़ी में है। पूरा दस्तावेज़ पढ़ने के लिए आधिकारिक लिंक खोलें।",
    home: "होम",
    sourcesStatus: "स्रोत और लाइव अपडेट स्थिति",
    editorialPolicy: "संपादकीय नीति",
    about: "हमारे बारे में",
    contact: "संपर्क करें",
    privacy: "गोपनीयता नीति",
    disclaimer: "अस्वीकरण",
    guidesSection: "महत्वपूर्ण योजना गाइड और आधिकारिक पोर्टल",
    guidesSub: "सीधे आधिकारिक सरकारी पोर्टल से जुड़े सहायक गाइड",
    trustTitle: "Opportunity पर भरोसा क्यों करें?",
    trust1Title: "केवल आधिकारिक स्रोत",
    trust1Body:
      "डेटा सीधे .gov.in, .nic.in और सरकारी संगठनों के आधिकारिक डोमेन से लिया जाता है — किसी अनौपचारिक वेबसाइट से नहीं।",
    trust2Title: "सीधे आधिकारिक लिंक",
    trust2Body:
      "हर जानकारी में मूल सूचना, PDF या आधिकारिक पोर्टल का सीधा लिंक मिलता है। कोई भ्रामक डाउनलोड बटन नहीं।",
    trust3Title: "द्विभाषी (Hindi + English)",
    trust3Body:
      "पूरा इंटरफ़ेस English और हिन्दी में, साथ ही PIB की मूल हिन्दी प्रेस विज्ञप्तियां और स्पष्ट सारांश।",
    browseByCategory: "श्रेणी के अनुसार देखें",
    latestBoardTitle: "आज का सरकारी बोर्ड",
    filterAll: "सभी स्रोत",
    sortNewest: "नवीनतम पहले",
    sortDeadline: "जल्द बंद होने वाले",
    loadMore: "और देखें",
    noResults: "कोई संबंधित जानकारी नहीं मिली।",
    noResultsHint:
      "कोई सामान्य शब्द (जैसे NTA, UPSC, Bank, Result, योजना) खोजें या नीचे दी गई श्रेणियां देखें।",
    checkAgain: "अंतिम ऑटो-सिंक:",
    itemsLive: "लाइव अपडेट",
    officialLinkSafe: "आधिकारिक सरकारी / संगठन वेबसाइट खुलेगी",
    showOriginal: "मूल आधिकारिक शीर्षक",
  },
} as const;

export type UIKey = keyof typeof UI.en;

export function ui(lang: Lang) {
  return UI[lang] || UI.en;
}

export function getItemTitle(item: UpdateItem, lang: Lang): string {
  if (lang === "hi") return item.titleHi || item.originalTitle;
  if (item.sourceLanguage === "hi") {
    // For English UI, show native Hindi title cleanly (with English org context)
    return item.titleHi || item.originalTitle;
  }
  return item.titleEn || item.originalTitle;
}

export function getItemSummary(item: UpdateItem, lang: Lang): string {
  if (lang === "hi") return item.summaryHi || item.summaryEn;
  return item.summaryEn || item.summaryHi;
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_NAMES_HI = ["जन", "फ़र", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अग", "सितं", "अक्टू", "नव", "दिसं"];

export function formatDate(iso: string | undefined, lang: Lang): string {
  if (!iso) return "—";
  const d = new Date(iso.includes("T") ? iso : `${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  const months = lang === "hi" ? MONTH_NAMES_HI : MONTH_NAMES;
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDateTime(iso: string | undefined, lang: Lang): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const months = lang === "hi" ? MONTH_NAMES_HI : MONTH_NAMES;
  let hrs = d.getHours();
  const ampm = hrs >= 12 ? (lang === "hi" ? "PM" : "PM") : "AM";
  hrs = hrs % 12 || 12;
  const mins = String(d.getMinutes()).padStart(2, "0");
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}, ${hrs}:${mins} ${ampm}`;
}
