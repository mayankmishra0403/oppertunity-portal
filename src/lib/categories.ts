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
      "Latest government job notifications, bank & PSU recruitments, UPSC active exams and vacancy notices — fetched directly from official portals.",
    descHi:
      "नवीनतम सरकारी नौकरी भर्ती, बैंक और सरकारी संगठनों की भर्तियां, UPSC परीक्षा सूचनाएं — सीधे आधिकारिक स्रोतों से अपडेट।",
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
      "परीक्षा परिणाम, भर्ती अंतिम रिजल्ट सूची, मेरिट लिस्ट और स्कोरकार्ड की आधिकारिक सूचनाएं।",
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
      "परीक्षा प्रवेश पत्र, हॉल टिकट और शहर सूचना पर्ची के आधिकारिक डाउनलोड लिंक व सूचनाएं।",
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
      "केंद्र सरकार की योजनाएं, मंत्रालयों के अपडेट, सब्सिडी, पेंशन और छात्रवृत्ति से जुड़ी आधिकारिक जानकारी।",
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
      "परीक्षा कार्यक्रम, आवेदन तिथियां, सुधार विंडो, उत्तर कुंजी और पाठ्यक्रम की आधिकारिक सूचनाएं।",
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
      "UPESSC (UP TGT/PGT/UPTET), CTET, प्रेस सूचना ब्यूरो (PIB) और सरकारी विभागों की आधिकारिक सूचनाएं — मूल स्रोत लिंक के साथ।",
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
    jobs: "सरकारी नौकरी भर्ती की नवीनतम सूचनाएं — UPSC, IBPS, बैंक, PSU और केंद्र/राज्य सरकारी विभागों के आधिकारिक पोर्टल से सीधे लाइव अपडेट, अंतिम तिथि और मूल PDF लिंक के साथ।",
    results: "सभी सरकारी परीक्षा रिजल्ट, अंतिम परिणाम, मेरिट लिस्ट और स्कोरकार्ड की आधिकारिक सूचनाएं — UPSC, NTA, IBPS और अन्य बोर्ड की आधिकारिक वेबसाइट से सीधे लिंक।",
    "admit-cards": "हर परीक्षा के प्रवेश पत्र (Admit Card), हॉल टिकट और एग्जाम सिटी सूचना की आधिकारिक सूचना एक जगह — NTA, UPSC और अन्य संस्थाओं के सीधे डाउनलोड लिंक के साथ।",
    schemes: "केंद्र सरकार की सरकारी योजनाएं (Sarkari Yojana), मोदी योजना अपडेट, पेंशन, छात्रवृत्ति और सब्सिडी की सटीक जानकारी — PIB और आधिकारिक सरकारी स्रोतों से सीधे।",
    exams: "सरकारी परीक्षा की तारीख, परीक्षा कार्यक्रम, आवेदन तिथि, करेक्शन विंडो, उत्तर कुंजी (Answer Key) और सिलेबस — सीधे परीक्षा संचालक की आधिकारिक वेबसाइट से अपडेट।",
    notifications: "प्रेस सूचना ब्यूरो (PIB) और भारत सरकार के मंत्रालयों की नवीनतम आधिकारिक सूचनाएं, घोषणाएं और प्रेस विज्ञप्तियां — हिन्दी और English में सीधे स्रोत के साथ।",
  };
  const en: Record<CategoryId, string> = {
    jobs: "Latest government job notifications from UPSC, IBPS, PSU banks and official recruitment portals — vacancies, last dates and original PDF links in one place.",
    results: "Official exam results, final merit lists and score card announcements from UPSC, NTA, IBPS and government recruiting bodies with direct source links.",
    "admit-cards": "Official admit card, hall ticket and exam city intimation notices in one place — direct download links to NTA, UPSC and other official exam portals.",
    schemes: "Central government welfare schemes, PIB scheme announcements, pensions, subsidies and scholarships explained clearly in Hindi & English with official links.",
    exams: "Official exam dates, schedules, application deadlines, correction windows, answer keys and syllabus notices directly from conducting authorities.",
    notifications: "Latest official press releases and public announcements from the Press Information Bureau (PIB) and Government of India ministries.",
  };
  return (lang === "hi" ? hi : en)[cat.id] || catDesc(cat, lang);
}
