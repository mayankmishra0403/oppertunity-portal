import type { Lang, UpdateItem } from "./types";

export const SITE_URL = "https://oppertunity.xyz";
export const SITE_NAME = "Opportunity";
export const SITE_DOMAIN = "oppertunity.xyz";

export const UI = {
  en: {
    tagline: "Sarkari Jobs, Results, Admit Cards & Schemes",
    heroTitle: "Sarkari Jobs, Results, Admit Cards & Schemes — Updated Every 30 Minutes.",
    heroSubtitle:
      "Latest sarkari jobs, results, admit cards, answer keys, syllabus, admissions and government schemes in Hindi & English — live from official portals and Sarkari Result with direct links, dates, fees and eligibility.",
    siteDescription:
      "Opportunity (oppertunity.xyz) is a bilingual Hindi & English sarkari update portal covering government jobs, results, admit cards, answer keys, exam dates and schemes — updated automatically every 30 minutes.",
    searchPlaceholder: "Search SSC, RRB, NTA, UPSC, Bank Jobs, Result, Admit Card, Yojana…",
    searchBtn: "Search",
    popularSearches: "Popular:",
    liveFromSources: "Live sarkari updates",
    officialSources: "Sources",
    languages: "Hindi + English",
    latestUpdates: "Latest Sarkari Updates",
    viewAll: "View All",
    trendingIndia: "Trending Searches in India",
    trendingSub: "Live trending queries from Google Trends India",
    officialPortals: "Quick Links to Portals",
    officialSource: "Source",
    lastChecked: "Last fetched",
    publishedOn: "Published on",
    lastDate: "Last Date",
    examDate: "Exam Date",
    guideBadge: "Guide",
    newBadge: "NEW",
    closedBadge: "Closed",
    applyOnline: "Apply Online",
    downloadNotice: "Notification / PDF",
    visitOfficial: "Open Source Website",
    importantLinks: "Important Links",
    importantInfo: "Key Details",
    overview: "Overview",
    officialHighlights: "Highlights & Key Information",
    howToApply: "How to Apply / Check Online",
    faq: "Frequently Asked Questions (FAQ)",
    relatedUpdates: "Related Updates",
    sourceLabel: "Source",
    fetchedFrom: "Source feed",
    crossLangNoteEn:
      "Original source title and details are shown as published. Use the links below to view the full notice or open the portal.",
    crossLangNoteHi:
      "ऊपर मूल शीर्षक और विवरण प्रकाशित रूप में दिया गया है। पूरा विवरण देखने के लिए नीचे दिए गए लिंक खोलें।",
    home: "Home",
    sourcesStatus: "Sources & Live Fetch Status",
    editorialPolicy: "Editorial Policy",
    about: "About Us",
    contact: "Contact",
    privacy: "Privacy Policy",
    guidesSection: "Evergreen Guides & Useful Portals",
    guidesSub: "Helpful guides with direct links to government portals",
    trustTitle: "Why use Opportunity?",
    trust1Title: "Official + Sarkari Result coverage",
    trust1Body:
      "Jobs, results, admit cards and exam updates pulled every 30 minutes from government portals and Sarkari Result, with source links shown on every page.",
    trust2Title: "Direct links & complete dates",
    trust2Body:
      "Apply links, notification PDFs, last dates, fees and eligibility organized on one clean page — with real target URLs shown.",
    trust3Title: "Hindi + English bilingual",
    trust3Body:
      "Full interface and keyword hubs in both English and हिन्दी so you can find sarkari updates in the language you search in.",
    browseByCategory: "Browse by Category",
    latestBoardTitle: "Today's Sarkari Board",
    filterAll: "All Sources",
    sortNewest: "Newest first",
    sortDeadline: "Closing soon",
    loadMore: "Load more",
    noResults: "No matching updates found.",
    noResultsHint:
      "Try a broader keyword (like SSC, RRB, NTA, UPSC, Bank, Result, Yojana) or explore categories below.",
    checkAgain: "Last auto-sync:",
    itemsLive: "live items",
    officialLinkSafe: "Opens external website in a new tab — check the domain shown below",
    showOriginal: "Title as published",
  },
  hi: {
    tagline: "सरकारी नौकरी, रिजल्ट, प्रवेश पत्र और योजनाएं",
    heroTitle: "सरकारी नौकरी, रिजल्ट, प्रवेश पत्र और योजनाएं — हर 30 मिनट में अपडेट",
    heroSubtitle:
      "नवीनतम सरकारी नौकरी भर्ती, रिजल्ट, प्रवेश पत्र (Admit Card), उत्तर कुंजी, सिलेबस, परीक्षा तिथि और सरकारी योजनाएं — हिन्दी और English में, सरकारी पोर्टल और Sarkari Result से लाइव अपडेट।",
    siteDescription:
      "Opportunity (oppertunity.xyz) एक द्विभाषी सरकारी सूचना पोर्टल है — सरकारी नौकरी भर्ती, रिजल्ट, प्रवेश पत्र, उत्तर कुंजी, परीक्षा तिथि और योजनाओं के लाइव अपडेट हर 30 मिनट में।",
    searchPlaceholder: "SSC, RRB, NTA, UPSC, बैंक भर्ती, Result, Admit Card, योजना खोजें…",
    searchBtn: "खोजें",
    popularSearches: "लोकप्रिय:",
    liveFromSources: "लाइव सरकारी अपडेट",
    officialSources: "स्रोत",
    languages: "हिन्दी + English",
    latestUpdates: "नवीनतम सरकारी अपडेट",
    viewAll: "सभी देखें",
    trendingIndia: "भारत में ट्रेंडिंग सर्च",
    trendingSub: "Google Trends India से लाइव ट्रेंडिंग खोजें",
    officialPortals: "महत्वपूर्ण पोर्टल क्विक लिंक",
    officialSource: "स्रोत",
    lastChecked: "अंतिम अपडेट जांच",
    publishedOn: "प्रकाशित तिथि",
    lastDate: "अंतिम तिथि",
    examDate: "परीक्षा तिथि",
    guideBadge: "गाइड",
    newBadge: "नया",
    closedBadge: "समाप्त",
    applyOnline: "ऑनलाइन आवेदन करें",
    downloadNotice: "नोटिफिकेशन / PDF",
    visitOfficial: "स्रोत वेबसाइट खोलें",
    importantLinks: "महत्वपूर्ण लिंक",
    importantInfo: "मुख्य विवरण",
    overview: "परिचय",
    officialHighlights: "मुख्य जानकारी और हाइलाइट्स",
    howToApply: "ऑनलाइन आवेदन / जांच कैसे करें",
    faq: "अक्सर पूछे जाने वाले प्रश्न (FAQ)",
    relatedUpdates: "संबंधित सरकारी अपडेट",
    sourceLabel: "स्रोत",
    fetchedFrom: "स्रोत फ़ीड",
    crossLangNoteEn:
      "ऊपर मूल शीर्षक और विवरण प्रकाशित रूप में दिया गया है। पूरा विवरण देखने के लिए नीचे दिए गए लिंक खोलें।",
    crossLangNoteHi:
      "ऊपर मूल शीर्षक और विवरण प्रकाशित रूप में दिया गया है। पूरा विवरण देखने के लिए नीचे दिए गए लिंक खोलें।",
    home: "होम",
    sourcesStatus: "स्रोत और लाइव अपडेट स्थिति",
    editorialPolicy: "संपादकीय नीति",
    about: "हमारे बारे में",
    contact: "संपर्क करें",
    privacy: "गोपनीयता नीति",
    guidesSection: "महत्वपूर्ण गाइड और उपयोगी पोर्टल",
    guidesSub: "सरकारी पोर्टल के सीधे लिंक वाले सहायक गाइड",
    trustTitle: "Opportunity का उपयोग क्यों करें?",
    trust1Title: "आधिकारिक पोर्टल + Sarkari Result कवरेज",
    trust1Body:
      "सरकारी पोर्टल और Sarkari Result से हर 30 मिनट में नौकरी, रिजल्ट और एडमिट कार्ड अपडेट — हर पेज पर स्रोत लिंक के साथ।",
    trust2Title: "सीधे लिंक और पूरी तिथियां",
    trust2Body:
      "आवेदन लिंक, नोटिफिकेशन PDF, अंतिम तिथि, शुल्क और पात्रता एक ही पेज पर — लिंक का असली वेबसाइट नाम साफ दिखता है।",
    trust3Title: "द्विभाषी (Hindi + English)",
    trust3Body:
      "पूरा इंटरफ़ेस और कीवर्ड हब English और हिन्दी दोनों में — जिस भाषा में खोजें, उसी में जानकारी पाएं।",
    browseByCategory: "श्रेणी के अनुसार देखें",
    latestBoardTitle: "आज का सरकारी बोर्ड",
    filterAll: "सभी स्रोत",
    sortNewest: "नवीनतम पहले",
    sortDeadline: "जल्द बंद होने वाले",
    loadMore: "और देखें",
    noResults: "कोई संबंधित जानकारी नहीं मिली।",
    noResultsHint:
      "कोई सामान्य शब्द (जैसे SSC, RRB, NTA, UPSC, Bank, Result, योजना) खोजें या नीचे दी गई श्रेणियां देखें।",
    checkAgain: "अंतिम ऑटो-सिंक:",
    itemsLive: "लाइव अपडेट",
    officialLinkSafe: "नए टैब में बाहरी वेबसाइट खुलेगी — नीचे दिखाया गया डोमेन देखें",
    showOriginal: "प्रकाशित मूल शीर्षक",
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
