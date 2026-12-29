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
      "Official press releases and public announcements from the Press Information Bureau and Government of India ministries.",
    descHi:
      "प्रेस सूचना ब्यूरो (PIB) और भारत सरकार के मंत्रालयों की आधिकारिक प्रेस विज्ञप्तियां व घोषणाएं।",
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
