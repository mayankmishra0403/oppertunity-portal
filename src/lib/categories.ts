import type { CategoryId, Lang } from "./types";

export interface CategoryDef {
  id: CategoryId;
  slug: string;
  nameEn: string;
  nameHi: string;
  shortEn: string;
  shortHi: string;
  descEn: string;
  descHi: string;
  badgeClass: string;
  accentBg: string;
  iconBg: string;
  borderAccent: string;
  icon: string;
}

export const CATEGORIES: CategoryDef[] = [
  {
    id: "jobs",
    slug: "jobs",
    nameEn: "Latest Sarkari Jobs",
    nameHi: "सरकारी नौकरी (Latest Jobs)",
    shortEn: "Jobs",
    shortHi: "नौकरी",
    descEn:
      "Latest government job notifications, bank & PSU recruitments, SSC, Railway, UPSC and state vacancy updates with dates, fees and direct links.",
    descHi:
      "नवीनतम सरकारी नौकरी भर्ती, बैंक और सरकारी संगठनों की भर्तियां, SSC, रेलवे, UPSC और राज्य भर्ती अपडेट — तिथि, शुल्क और सीधे लिंक के साथ।",
    badgeClass: "bg-blue-50 text-blue-700 ring-blue-200",
    accentBg: "from-blue-600 to-indigo-600",
    iconBg: "bg-blue-600",
    borderAccent: "border-t-blue-600",
    icon: "briefcase",
  },
  {
    id: "results",
    slug: "results",
    nameEn: "Sarkari Results",
    nameHi: "सरकारी रिजल्ट (Results)",
    shortEn: "Results",
    shortHi: "रिजल्ट",
    descEn:
      "Official exam results, recruitment final result lists, merit lists and score card announcements with links to the original notice.",
    descHi:
      "परीक्षा परिणाम, भर्ती अंतिम रिजल्ट सूची, मेरिट लिस्ट, कटऑफ और स्कोरकार्ड के नवीनतम अपडेट व सीधे लिंक।",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    accentBg: "from-emerald-600 to-teal-600",
    iconBg: "bg-emerald-600",
    borderAccent: "border-t-emerald-600",
    icon: "award",
  },
  {
    id: "admit-cards",
    slug: "admit-cards",
    nameEn: "Admit Cards",
    nameHi: "प्रवेश पत्र (Admit Card)",
    shortEn: "Admit Cards",
    shortHi: "प्रवेश पत्र",
    descEn:
      "Download links and official notices for exam admit cards, hall tickets and exam city intimation slips.",
    descHi:
      "परीक्षा प्रवेश पत्र, हॉल टिकट और एग्जाम सिटी स्लिप डाउनलोड लिंक व नोटिफिकेशन।",
    badgeClass: "bg-amber-50 text-amber-700 ring-amber-200",
    accentBg: "from-amber-500 to-orange-600",
    iconBg: "bg-amber-500",
    borderAccent: "border-t-amber-500",
    icon: "id-card",
  },
  {
    id: "schemes",
    slug: "schemes",
    nameEn: "Sarkari Schemes & Yojanas",
    nameHi: "सरकारी योजनाएं (Schemes)",
    shortEn: "Schemes",
    shortHi: "योजनाएं",
    descEn:
      "Central government welfare schemes, ministry announcements, subsidies, pensions, scholarships and official scheme updates.",
    descHi:
      "केंद्र और राज्य सरकार की योजनाएं, सब्सिडी, पेंशन, छात्रवृत्ति और लाभार्थी सूची से जुड़ी जानकारी।",
    badgeClass: "bg-purple-50 text-purple-700 ring-purple-200",
    accentBg: "from-purple-600 to-fuchsia-600",
    iconBg: "bg-purple-600",
    borderAccent: "border-t-purple-600",
    icon: "landmark",
  },
  {
    id: "exams",
    slug: "exams",
    nameEn: "Exams, Answer Keys & Dates",
    nameHi: "परीक्षा, उत्तर कुंजी और तिथियां",
    shortEn: "Exams",
    shortHi: "परीक्षा",
    descEn:
      "Exam schedules, application dates, correction windows, provisional answer keys and exam syllabi notices.",
    descHi:
      "परीक्षा कार्यक्रम, आवेदन तिथियां, सुधार विंडो, उत्तर कुंजी (Answer Key) और सिलेबस अपडेट।",
    badgeClass: "bg-sky-50 text-sky-700 ring-sky-200",
    accentBg: "from-sky-600 to-blue-600",
    iconBg: "bg-sky-600",
    borderAccent: "border-t-sky-600",
    icon: "file-text",
  },
  {
    id: "notifications",
    slug: "notifications",
    nameEn: "Govt Notifications",
    nameHi: "सरकारी सूचनाएं",
    shortEn: "Notifications",
    shortHi: "सूचनाएं",
    descEn:
      "Official public notices from UPESSC (UP TGT/PGT/UPTET), CTET, PIB and government departments — linked to the original notice.",
    descHi:
      "भर्ती नोटिफिकेशन, प्रवेश और परीक्षा संबंधी सूचनाएं, PIB प्रेस विज्ञप्तियां और विभागीय अपडेट।",
    badgeClass: "bg-rose-50 text-rose-700 ring-rose-200",
    accentBg: "from-rose-600 to-pink-600",
    iconBg: "bg-rose-600",
    borderAccent: "border-t-rose-600",
    icon: "megaphone",
  },
];

export function getCategoryBySlug(slug: string): CategoryDef | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getCategoryById(id: string): CategoryDef {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];
}

export function catName(cat: CategoryDef, lang: Lang): string {
  return lang === "hi" ? cat.nameHi : cat.nameEn;
}

export function catShort(cat: CategoryDef, lang: Lang): string {
  return lang === "hi" ? cat.shortHi : cat.shortEn;
}

export function catDesc(cat: CategoryDef, lang: Lang): string {
  return lang === "hi" ? cat.descHi : cat.descEn;
}

/** Search-optimized, natural category titles (rendered with `| Opportunity` template). */
export function catSeoTitle(cat: CategoryDef, lang: Lang): string {
  const year = new Date().getFullYear();
  const hi: Record<CategoryId, string> = {
    jobs: `सरकारी नौकरी ${year} — नवीनतम सरकारी भर्ती व Sarkari Jobs`,
    results: `सरकारी रिजल्ट ${year} — परीक्षा परिणाम व मेरिट लिस्ट`,
    "admit-cards": `प्रवेश पत्र / Admit Card ${year} — डाउनलोड सूचनाएं`,
    schemes: `सरकारी योजनाएं ${year} — Sarkari Yojana हिन्दी में`,
    exams: `सरकारी परीक्षा ${year} — तिथि, उत्तर कुंजी व सिलेबस`,
    notifications: `सरकारी सूचनाएं ${year} — आधिकारिक घोषणाएं व विज्ञप्तियां`,
  };
  const en: Record<CategoryId, string> = {
    jobs: `Latest Sarkari Jobs ${year} — Government Job Notifications`,
    results: `Sarkari Result ${year} — Official Exam Results & Merit Lists`,
    "admit-cards": `Admit Card ${year} — Download Hall Tickets & Exam Notices`,
    schemes: `Sarkari Schemes & Yojana ${year} — Govt Welfare Schemes`,
    exams: `Govt Exam Dates ${year} — Schedule, Answer Key & Syllabus`,
    notifications: `Govt Notifications ${year} — Official Notices & Releases`,
  };
  return (lang === "hi" ? hi : en)[cat.id] || catName(cat, lang);
}

export function catSeoDesc(cat: CategoryDef, lang: Lang): string {
  const hi: Record<CategoryId, string> = {
    jobs: `सरकारी नौकरी भर्ती ${new Date().getFullYear()} — SSC, UPSC, RRB Railway, IBPS, SBI बैंक और राज्य भर्ती के लेटेस्ट फॉर्म, अंतिम तिथि, शुल्क, योग्यता और आवेदन लिंक हिन्दी में।`,
    results: `सरकारी रिजल्ट ${new Date().getFullYear()} — सभी बोर्ड, SSC, UPSC, RRB, IBPS, NTA और राज्य परीक्षाओं के रिजल्ट, मेरिट लिस्ट, कटऑफ और स्कोरकार्ड लिंक एक जगह।`,
    "admit-cards": `Admit Card ${new Date().getFullYear()} — SSC, RRB, NTA, UPSC, IBPS और राज्य परीक्षाओं का प्रवेश पत्र, हॉल टिकट और एग्जाम सिटी स्लिप डाउनलोड लिंक।`,
    schemes: `सरकारी योजनाएं ${new Date().getFullYear()} — PM Kisan, Ayushman Card, पेंशन, छात्रवृत्ति, सब्सिडी और केंद्र/राज्य योजनाओं की पात्रता व आवेदन जानकारी।`,
    exams: `सरकारी परीक्षा ${new Date().getFullYear()} — परीक्षा तिथि, एग्जाम डेट, उत्तर कुंजी (Answer Key), आपत्ति विंडो, सिलेबस और करेक्शन विंडो के ताज़ा अपडेट।`,
    notifications: `सरकारी सूचनाएं और नोटिफिकेशन ${new Date().getFullYear()} — भर्ती विज्ञप्ति, शासनादेश, PIB प्रेस रिलीज़ और सरकारी घोषणाएं हिन्दी व English में।`,
  };
  const en: Record<CategoryId, string> = {
    jobs: `Latest Sarkari Jobs ${new Date().getFullYear()} — SSC, UPSC, RRB Railway, IBPS, SBI Bank and State Govt recruitment forms, last dates, fees, eligibility & apply links.`,
    results: `Sarkari Result ${new Date().getFullYear()} — latest exam results, final merit lists, cut-offs and scorecard links from SSC, UPSC, RRB, IBPS, NTA & State Boards.`,
    "admit-cards": `Admit Card ${new Date().getFullYear()} — download hall tickets, admit cards and exam city slips for SSC, RRB, NTA, UPSC, IBPS and State Exams with direct links.`,
    schemes: `Sarkari Yojana ${new Date().getFullYear()} — PM Kisan, Ayushman Card, pensions, scholarships, subsidies and Central/State govt scheme eligibility & apply details.`,
    exams: `Govt Exam Dates & Answer Key ${new Date().getFullYear()} — exam schedules, admit card dates, answer keys, objection windows, syllabus and correction dates.`,
    notifications: `Latest Govt Notifications ${new Date().getFullYear()} — recruitment notices, department circulars, PIB press releases and public announcements in Hindi & English.`,
  };
  return (lang === "hi" ? hi : en)[cat.id] || catDesc(cat, lang);
}

export function catKeywords(cat: CategoryDef): string[] {
  const common = ["sarkari result", "sarkari update", "government jobs", "सरकारी नौकरी", "sarkari naukri", "latest notification"];
  const map: Record<CategoryId, string[]> = {
    jobs: [
      "sarkari jobs", "latest jobs", "sarkari bharti", "government jobs 2026", "sarkari naukri 2026",
      "SSC jobs", "UPSC jobs", "railway jobs", "RRB recruitment", "bank jobs", "IBPS recruitment", "SBI jobs",
      "10th pass jobs", "12th pass jobs", "graduate jobs", "constable bharti", "police bharti", "teacher jobs",
      "UPSSSC recruitment", "Bihar jobs", "UP govt jobs", "सरकारी भर्ती", "नौकरी भर्ती",
    ],
    results: [
      "sarkari result", "sarkari result 2026", "exam result", "result download", "merit list", "cut off marks",
      "final result", "scorecard download", "SSC result", "UPSC result", "RRB result", "IBPS result", "NTA result",
      "board result", "परीक्षा परिणाम", "रिजल्ट", "Sarkari Result online",
    ],
    "admit-cards": [
      "admit card", "admit card download", "hall ticket", "hall ticket download", "pravesh patra", "प्रवेश पत्र",
      "SSC admit card", "RRB admit card", "NTA admit card", "UPSC admit card", "exam city slip", "call letter",
    ],
    schemes: [
      "sarkari yojana", "sarkari scheme", "PM Kisan", "Ayushman Card", "scholarship", "pension scheme",
      "PM Kisan status", "subsidy yojana", "मोदी योजना", "सरकारी योजना", "छात्रवृत्ति", "welfare schemes India",
    ],
    exams: [
      "exam date", "exam schedule", "answer key", "answer key download", "sarkari answer key", "syllabus",
      "exam syllabus", "correction window", "exam date 2026", "उत्तर कुंजी", "परीक्षा तिथि", "सिलेबस",
      "SSC exam date", "RRB exam date", "UPSC exam calendar", "NTA exam date",
    ],
    notifications: [
      "sarkari notification", "govt notification", "recruitment notification", "official notice", "PIB press release",
      "government circular", "notice board", "latest notification", "सरकारी सूचना", "विज्ञप्ति",
    ],
  };
  return Array.from(new Set([...map[cat.id], ...common]));
}
