import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { ALL_ITEMS, INGEST_META, getItemsByCategory } from "@/lib/data";
import { getHubItems, getTopTags, getValidHubs } from "@/lib/keywords";
import { GUIDES, OFFICIAL_PORTAL_LINKS } from "@/lib/guides";
import { SITE_URL, formatDate, ui } from "@/lib/i18n";
import { buildPageMetadata, cleanItemTitle } from "@/lib/seo";
import type { CategoryId, Lang } from "@/lib/types";
import { HeroSearch } from "@/components/hero-search";
import { AdSlot } from "@/components/ad-slot";
import { RunningTickers } from "@/components/running-tickers";
import { OfficialSocialVideos } from "@/components/official-social-videos";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: raw } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";
  return buildPageMetadata({
    lang,
    suffix: "",
    title: {
      absolute:
        lang === "hi"
          ? "Sarkari Result 2026 — सरकारी नौकरी व Admit Card | Opportunity"
          : "Sarkari Result 2026 — Sarkari Jobs, Admit Card & Answer Key",
    },
    description:
      lang === "hi"
        ? "Sarkari Result 2026: सरकारी नौकरी भर्ती, रिजल्ट, Admit Card, Answer Key, परीक्षा तिथि और Sarkari Yojana — SSC, UPSC, Railway, 10th/12th पास अपडेट हर 30 मिनट में हिन्दी में।"
        : "Sarkari Result 2026: Latest Sarkari Jobs, exam results, admit cards, answer keys, syllabus & govt yojana — SSC, UPSC, Railway, 10th/12th pass updates every 30 min.",
    keywords: [
      "sarkari result", "sarkari result 2026", "sarkari result online", "sarkari result com", "sarkari naukri",
      "sarkari job", "sarkari jobs 2026", "sarkari bharti", "sarkari admit card", "sarkari answer key",
      "admit card", "answer key", "exam date", "syllabus", "sarkari yojana", "sarkari exam",
      "latest jobs", "free job alert", "ssc result", "ssc jobs", "railway jobs", "rrb admit card",
      "upsc result", "ibps result", "bank jobs", "upsssc pet", "10th pass jobs", "12th pass jobs",
      "graduate jobs", "up sarkari result", "bihar sarkari result", "sarkari result hindi me",
      "सरकारी नौकरी", "सरकारी रिजल्ट", "सरकारी भर्ती", "प्रवेश पत्र", "उत्तर कुंजी", "सरकारी योजना",
      "oppertunity.xyz", "oppertunity", "opportunity sarkari",
    ],
  });
}

const MONTH_SHORT: Record<string, string> = {
  jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
  jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
};

/** Strict date parsing only — never guess a deadline from vague text. */
function parseExplicitIso(raw?: string): string | null {
  if (!raw) return null;
  const s = raw.trim();
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const isoInText = s.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
  if (isoInText) return `${isoInText[1]}-${isoInText[2]}-${isoInText[3]}`;
  const dmy = s.match(/\b(\d{1,2})[./-](\d{1,2})[./-](20\d{2})\b/);
  if (dmy) {
    const dd = Number(dmy[1]);
    const mm = Number(dmy[2]);
    if (dd >= 1 && dd <= 31 && mm >= 1 && mm <= 12) {
      return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
    }
  }
  const dMon = s.match(/\b(\d{1,2})\s*[-/\s]\s*([A-Za-z]{3})[a-z]*\s*[-/\s]\s*(20\d{2})\b/);
  if (dMon) {
    const mm = MONTH_SHORT[dMon[2].slice(0, 3).toLowerCase()];
    if (mm) return `${dMon[3]}-${mm}-${dMon[1].padStart(2, "0")}`;
  }
  return null;
}

function daysBetween(fromIso: string, toIso: string): number {
  return Math.round(
    (Date.parse(`${toIso}T00:00:00Z`) - Date.parse(`${fromIso}T00:00:00Z`)) / 86400000
  );
}

function sourceDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";
  const hi = lang === "hi";
  const t = ui(lang);

  const istToday = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const guideHref = (slug: string, fallback: CategoryId = "schemes"): string => {
    const g = GUIDES.find((x) => x.slug === slug);
    return g ? `/${lang}/${g.category}/${g.slug}` : `/${lang}/${fallback}`;
  };

  const kanyaGuide = GUIDES.find((g) => g.slug === "mukhyamantri-kanya-sumangala-yojana-guide");
  const kanyaTable = kanyaGuide?.stageTable;

  const jobs = getItemsByCategory("jobs", { includeGuides: false, limit: 3 });
  const results = getItemsByCategory("results", { includeGuides: false, limit: 3 });
  const admitCards = getItemsByCategory("admit-cards", { includeGuides: false, limit: 3 });
  const exams = getItemsByCategory("exams", { includeGuides: false, limit: 3 });
  const notifications = getItemsByCategory("notifications", { includeGuides: false, limit: 3 });

  const latestLedger = getItemsByCategory("all", { includeGuides: false })
    .sort((a, b) => {
      const ta = Date.parse(a.publishedAt || a.fetchedAt || "") || 0;
      const tb = Date.parse(b.publishedAt || b.fetchedAt || "") || 0;
      return tb - ta;
    })
    .slice(0, 10);

  const closingSoon = getItemsByCategory("all", { includeGuides: false })
    .map((item) => {
      const rawIso = item.deadlineIso || parseExplicitIso(item.lastDate);
      const iso = rawIso && /^\d{4}-\d{2}-\d{2}$/.test(rawIso) ? rawIso : null;
      if (!iso || iso < istToday) return null;
      return { item, iso, daysLeft: daysBetween(istToday, iso) };
    })
    .filter((x): x is { item: (typeof latestLedger)[number]; iso: string; daysLeft: number } => x !== null)
    .sort((a, b) => a.daysLeft - b.daysLeft || a.iso.localeCompare(b.iso))
    .filter(
      (entry, idx, arr) =>
        arr.findIndex((other) => other.item.slug === entry.item.slug) === idx
    )
    .slice(0, 7);

  const CAT_LABEL: Record<CategoryId, { hi: string; en: string }> = {
    jobs: { hi: "नौकरी", en: "Job" },
    results: { hi: "रिजल्ट", en: "Result" },
    "admit-cards": { hi: "एडमिट कार्ड", en: "Admit Card" },
    schemes: { hi: "योजना", en: "Scheme" },
    exams: { hi: "परीक्षा", en: "Exam" },
    notifications: { hi: "विज्ञप्ति", en: "Notice" },
  };

  const popularLinks = [
    {
      label: hi ? "कन्या सुमंगला ₹25,000 नियम" : "Kanya Sumangala ₹25,000 rules",
      href: guideHref("mukhyamantri-kanya-sumangala-yojana-guide"),
    },
    {
      label: hi ? "CM कमल योजना (UP)" : "CM Kamal Yojana (UP)",
      href: guideHref("cm-kamal-yojana-apply-status-guide"),
    },
    {
      label: hi ? "आयुष्मान कार्ड कैसे बनवाएँ" : "How to get Ayushman Card",
      href: guideHref("ayushman-card-drive-vay-vandana-50-crore"),
    },
    {
      label: hi ? "प्रवेश पत्र (एडमिट कार्ड)" : "Admit cards",
      href: `/${lang}/admit-cards`,
    },
    {
      label: hi ? "सरकारी रिजल्ट" : "Sarkari results",
      href: `/${lang}/results`,
    },
    {
      label: hi ? "नई भर्तियाँ" : "Latest jobs",
      href: `/${lang}/jobs`,
    },
  ];

  const directPortals = [
    {
      label: hi ? "कन्या सुमंगला पोर्टल (UP)" : "Kanya Sumangala Portal (UP)",
      domain: "mksy.up.gov.in",
      url: "https://mksy.up.gov.in/women_welfare/",
    },
    {
      label: hi ? "CM कमल योजना (UP)" : "CM Kamal Portal (UP)",
      domain: "cmkamal.up.gov.in",
      url: "https://cmkamal.up.gov.in/",
    },
    {
      label: hi ? "आयुष्मान कार्ड बनवाएँ" : "Ayushman Card Portal",
      domain: "beneficiary.nha.gov.in",
      url: "https://beneficiary.nha.gov.in/",
    },
    {
      label: hi ? "SSC भर्ती पोर्टल" : "SSC Recruitment Portal",
      domain: "ssc.gov.in",
      url: "https://ssc.gov.in/",
    },
    {
      label: hi ? "UPSC परीक्षा पोर्टल" : "UPSC Exam Portal",
      domain: "upsc.gov.in",
      url: "https://upsc.gov.in/",
    },
    {
      label: hi ? "NTA परीक्षा पोर्टल" : "NTA Exam Portal",
      domain: "nta.ac.in",
      url: "https://nta.ac.in/",
    },
  ];

  const taskBlocks: {
    num: string;
    titleHi: string;
    titleEn: string;
    descHi: string;
    descEn: string;
    links: { label: string; href: string }[];
    moreLabelHi: string;
    moreLabelEn: string;
    moreHref: string;
  }[] = [
    {
      num: "01",
      titleHi: "नौकरी के लिए आवेदन करना है",
      titleEn: "I want to apply for a job",
      descHi: "नई सरकारी भर्ती की सूचना, अंतिम तारीख और फॉर्म भरने का तरीका देखें।",
      descEn: "See latest vacancies, closing dates and how to apply.",
      links: [
        ...jobs.map((i) => ({
          label: cleanItemTitle(i, lang),
          href: `/${lang}/${i.category}/${i.slug}`,
        })),
        {
          label: hi ? "UPSC आवेदन पोर्टल गाइड" : "UPSC Application Portal Guide",
          href: guideHref("upsc-official-application-portal-guide", "jobs"),
        },
      ],
      moreLabelHi: "सभी सरकारी भर्तियाँ",
      moreLabelEn: "All government jobs",
      moreHref: `/${lang}/jobs`,
    },
    {
      num: "02",
      titleHi: "परीक्षा का रिजल्ट देखना है",
      titleEn: "I want to check my exam result",
      descHi: "परीक्षा परिणाम, मेरिट लिस्ट और स्कोरकार्ड के आधिकारिक लिंक यहाँ हैं।",
      descEn: "Official result, merit list and scorecard links.",
      links: [
        ...results.map((i) => ({
          label: cleanItemTitle(i, lang),
          href: `/${lang}/${i.category}/${i.slug}`,
        })),
        {
          label: hi ? "NTA रिजल्ट कहाँ देखें — गाइड" : "Where to check NTA results — guide",
          href: guideHref("nta-official-results-guide", "results"),
        },
      ],
      moreLabelHi: "सभी सरकारी रिजल्ट",
      moreLabelEn: "All exam results",
      moreHref: `/${lang}/results`,
    },
    {
      num: "03",
      titleHi: "एडमिट कार्ड डाउनलोड करना है",
      titleEn: "I want to download an admit card",
      descHi: "प्रवेश पत्र, हॉल टिकट और परीक्षा शहर सूचना के लिंक।",
      descEn: "Hall tickets, admit cards and exam city intimation links.",
      links: [
        ...admitCards.map((i) => ({
          label: cleanItemTitle(i, lang),
          href: `/${lang}/${i.category}/${i.slug}`,
        })),
        {
          label: hi ? "NTA एडमिट कार्ड डाउनलोड करने का तरीका" : "How to download NTA admit card",
          href: guideHref("how-to-download-nta-admit-card", "admit-cards"),
        },
      ],
      moreLabelHi: "सभी प्रवेश पत्र",
      moreLabelEn: "All admit cards",
      moreHref: `/${lang}/admit-cards`,
    },
    {
      num: "04",
      titleHi: "किसी योजना का पैसा या कार्ड चाहिए",
      titleEn: "I need a government scheme benefit",
      descHi: "पात्रता, कितना पैसा मिलेगा और कहाँ आवेदन करना है — सरल भाषा में गाइड।",
      descEn: "Eligibility, benefit amount and official application steps.",
      links: [
        {
          label: hi ? "कन्या सुमंगला योजना — ₹25,000 के 6 चरण" : "Kanya Sumangala — 6 stages of ₹25,000",
          href: guideHref("mukhyamantri-kanya-sumangala-yojana-guide"),
        },
        {
          label: hi ? "CM कमल योजना — आवेदन व स्टेटस" : "CM Kamal Yojana — apply & status",
          href: guideHref("cm-kamal-yojana-apply-status-guide"),
        },
        {
          label: hi ? "PM किसान — किस्त, eKYC और पंजीकरण" : "PM-Kisan — instalment, eKYC & registration",
          href: guideHref("pm-kisan-samman-nidhi-guide"),
        },
        {
          label: hi ? "आयुष्मान कार्ड — पात्रता और मुफ़्त कार्ड" : "Ayushman Card — eligibility & free card",
          href: guideHref("ayushman-bharat-pmjay-card-guide"),
        },
      ],
      moreLabelHi: "सभी सरकारी योजनाएँ",
      moreLabelEn: "All government schemes",
      moreHref: `/${lang}/schemes`,
    },
    {
      num: "05",
      titleHi: "परीक्षा की तारीख या उत्तर कुंजी चाहिए",
      titleEn: "I need exam dates or answer keys",
      descHi: "परीक्षा कार्यक्रम, आवेदन करेक्शन विंडो और उत्तर कुंजी की सूचनाएँ।",
      descEn: "Exam schedules, correction windows and answer key notices.",
      links: [
        ...exams.map((i) => ({
          label: cleanItemTitle(i, lang),
          href: `/${lang}/${i.category}/${i.slug}`,
        })),
        {
          label: hi ? "IBPS बैंक भर्ती पोर्टल गाइड" : "IBPS Bank Recruitment Guide",
          href: guideHref("ibps-official-recruitment-guide", "jobs"),
        },
      ],
      moreLabelHi: "सभी परीक्षा सूचनाएँ",
      moreLabelEn: "All exam notices",
      moreHref: `/${lang}/exams`,
    },
    {
      num: "06",
      titleHi: "सरकारी विज्ञप्ति और नियम पढ़ने हैं",
      titleEn: "I want official notices and rules",
      descHi: "मंत्रालयों और सरकार की आधिकारिक विज्ञप्तियाँ, शासनादेश और घोषणाएँ।",
      descEn: "Ministry press releases, government orders and circulars.",
      links: [
        ...notifications.map((i) => ({
          label: cleanItemTitle(i, lang),
          href: `/${lang}/${i.category}/${i.slug}`,
        })),
        {
          label: hi ? "myScheme से अपनी योजना खोजें — गाइड" : "Find schemes on myScheme — guide",
          href: guideHref("myscheme-official-portal-guide", "schemes"),
        },
      ],
      moreLabelHi: "सभी सरकारी सूचनाएँ",
      moreLabelEn: "All official notifications",
      moreHref: `/${lang}/notifications`,
    },
  ];

  const schemeGuideIndex = [
    {
      slug: "mukhyamantri-kanya-sumangala-yojana-guide",
      hi: "कन्या सुमंगला योजना — ₹25,000 नियम, आयु व आय प्रमाण पत्र",
      en: "Kanya Sumangala Yojana — ₹25,000 rules, age & income certificate",
    },
    {
      slug: "cm-kamal-yojana-apply-status-guide",
      hi: "CM कमल योजना — आवेदन, पात्रता और स्टेटस",
      en: "CM Kamal Yojana — apply, eligibility and status",
    },
    {
      slug: "ayushman-card-drive-vay-vandana-50-crore",
      hi: "आयुष्मान कार्ड मुहिम और वाय वंदना योजना",
      en: "Ayushman Card Drive and Vay Vandana scheme",
    },
    {
      slug: "ayushman-bharat-pmjay-card-guide",
      hi: "आयुष्मान भारत (PMJAY) कार्ड कैसे बनवाएँ",
      en: "How to get an Ayushman Bharat (PMJAY) card",
    },
    {
      slug: "pm-kisan-samman-nidhi-guide",
      hi: "PM किसान सम्मान निधि — किस्त और eKYC",
      en: "PM-Kisan Samman Nidhi — instalments and eKYC",
    },
    {
      slug: "pm-awas-yojana-urban-guide",
      hi: "प्रधानमंत्री आवास योजना (शहरी)",
      en: "Pradhan Mantri Awas Yojana (Urban)",
    },
    {
      slug: "pm-ujjwala-yojana-guide",
      hi: "उज्ज्वला गैस कनेक्शन योजना",
      en: "PM Ujjwala Yojana (LPG connection)",
    },
    {
      slug: "national-scholarship-portal-guide",
      hi: "राष्ट्रीय छात्रवृत्ति पोर्टल (NSP) — आवेदन व OTR",
      en: "National Scholarship Portal (NSP) — apply & OTR",
    },
    {
      slug: "e-shram-card-registration-guide",
      hi: "ई-श्रम कार्ड रजिस्ट्रेशन (असंगठित मजदूर)",
      en: "e-Shram Card Registration (unorganised workers)",
    },
    {
      slug: "mgnrega-job-card-guide",
      hi: "मनरेगा जॉब कार्ड — काम और भुगतान की जानकारी",
      en: "MGNREGA Job Card — work and wage info",
    },
    {
      slug: "atal-pension-yojana-guide",
      hi: "अटल पेंशन योजना — नियमित पेंशन खाता",
      en: "Atal Pension Yojana — guaranteed pension account",
    },
    {
      slug: "myscheme-official-portal-guide",
      hi: "myScheme — राज्य और श्रेणी से योजना खोजें",
      en: "myScheme — find schemes by state and category",
    },
  ];

  const portalGroups = [
    {
      titleHi: "भर्ती और परीक्षा की सरकारी वेबसाइटें",
      titleEn: "Recruitment & exam portals",
      domains: ["ssc.gov.in", "upsc.gov.in", "nta.ac.in", "upessc.up.gov.in", "ctet.nic.in", "www.ibps.in", "www.rrbapply.gov.in", "www.sbi.co.in", "www.ncs.gov.in"],
    },
    {
      titleHi: "योजना, छात्रवृत्ति और स्वास्थ्य पोर्टल",
      titleEn: "Schemes, scholarship & health portals",
      domains: ["mksy.up.gov.in", "cmkamal.up.gov.in", "beneficiary.nha.gov.in", "www.myscheme.gov.in", "scholarships.gov.in"],
    },
    {
      titleHi: "सरकारी प्रेस विज्ञप्तियाँ",
      titleEn: "Official press releases",
      domains: ["www.pib.gov.in"],
    },
  ];

  const pageLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/${lang}#webpage`,
    name: t.heroTitle,
    description: t.heroSubtitle,
    url: `${SITE_URL}/${lang}`,
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageLd).replace(/</g, "\\u003c") }}
      />

      {/* 1. HERO — Civic Help Desk */}
      <section className="border-b border-[#DCD7CC] bg-[#F7F5F0]">
        <div className="max-w-7xl mx-auto px-4 pt-8 sm:pt-11 pb-9">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3 text-xs font-semibold text-[#12315B] pb-3 border-b border-[#CFC9BE]">
                <span>{hi ? "Sarkari Result • भर्ती • प्रवेश पत्र • योजनाएँ" : "Sarkari Result • Jobs • Admit Card • Yojana"}</span>
                <span className="text-[#A39C8F]" aria-hidden="true">|</span>
                <span className="font-medium text-[#57534A]">
                  {hi ? "हर 30 मिनट लाइव अपडेट" : "Live updates every 30 min"}
                </span>
              </div>

              <h1 className="serif-heading mt-5 text-[29px] sm:text-[38px] lg:text-[44px] leading-[1.2] text-[#17191C] max-w-3xl">
                {hi
                  ? "Sarkari Result 2026 — सरकारी नौकरी, Admit Card और Answer Key"
                  : "Sarkari Result 2026 — Sarkari Jobs, Admit Card & Answer Key"}
              </h1>

              <div className="mt-4 space-y-2 max-w-2xl text-[15px] sm:text-[16px] leading-relaxed text-[#3F3B34]">
                <p>
                  {hi
                    ? "भर्ती फॉर्म कहाँ भरना है, अंतिम तारीख क्या है, कितना शुल्क लगेगा और रिजल्ट कब आएगा — SSC, UPSC, Railway, बैंक और राज्य परीक्षाओं का ताज़ा अपडेट सरल भाषा में देखें।"
                    : "Where to apply, last dates, application fees and result schedules — track fresh SSC, UPSC, Railway, banking and state exam updates in plain language."}
                </p>
                <p className="text-[#17191C] font-medium">
                  {hi
                    ? "सरकारी पोर्टल (UPSC, NTA, PIB, IBPS) और Sarkari Result दोनों के नवीनतम अपडेट एक जगह — हिन्दी और English में, सीधे लिंक के साथ।"
                    : "Latest updates from both government portals (UPSC, NTA, PIB, IBPS) and Sarkari Result in one place — Hindi & English with direct links."}
                </p>
              </div>

              <div className="mt-6">
                <HeroSearch lang={lang} />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-[13px]">
                <span className="font-semibold text-[#57534A]">
                  {hi ? "अक्सर खोजे जाने वाले:" : "Most searched:"}
                </span>
                {popularLinks.map((p, idx) => (
                  <span key={p.href} className="inline-flex items-center gap-3">
                    <Link
                      href={p.href}
                      className="font-semibold text-[#12315B] underline decoration-[#12315B]/40 underline-offset-4 hover:decoration-[#12315B]"
                    >
                      {p.label}
                    </Link>
                    {idx < popularLinks.length - 1 && (
                      <span className="text-[#B9B2A5]" aria-hidden="true">·</span>
                    )}
                  </span>
                ))}
              </div>
            </div>

            {/* Direct official portals — no middleman confusion */}
            <div className="lg:col-span-4 bg-white border border-[#C9C3B8] rounded-[3px]">
              <div className="bg-[#12315B] text-white px-4 py-3">
                <h2 className="text-sm font-semibold">
                  {hi ? "सीधे सरकारी वेबसाइट खोलनी हैं?" : "Want to open the official site directly?"}
                </h2>
                <p className="text-[11px] text-[#D5E0F0] mt-0.5">
                  {hi
                    ? "नीचे के लिंक आपको बाहर सरकार के पोर्टल पर ले जाएँगे"
                    : "These links take you directly to external govt portals"}
                </p>
              </div>
              <ul className="divide-y divide-[#E7E2D8]">
                {directPortals.map((p) => (
                  <li key={p.url}>
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#F5F2EB] transition group"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#17191C] group-hover:text-[#12315B]">
                          {p.label}
                        </div>
                        <div className="text-xs font-mono text-[#57534A] mt-0.5">{p.domain}</div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-[#12315B] shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TASK BLOCKS 01–06 */}
      <section id="tasks" className="max-w-7xl mx-auto px-4 pt-10 sm:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-4 border-b-2 border-[#17191C]">
          <div>
            <h2 className="serif-heading text-2xl sm:text-[30px] text-[#17191C]">
              {hi ? "आप क्या करना चाहते हैं?" : "What do you want to do?"}
            </h2>
            <p className="text-sm text-[#57534A] mt-1">
              {hi
                ? "अपना काम चुनें — नीचे उसी काम से जुड़े ताज़ा लिंक और पूरी गाइड हैं।"
                : "Choose your task — below are fresh links and full guides for that exact task."}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-l border-[#C9C3B8]">
          {taskBlocks.map((block) => (
            <div
              key={block.num}
              className="flex flex-col bg-white border-r border-b border-[#C9C3B8] p-5 sm:p-6"
            >
              <div className="flex items-baseline gap-3">
                <span className="serif-latin text-2xl font-bold text-[#B4341B] leading-none">
                  {block.num}
                </span>
                <h3 className="text-[17px] sm:text-lg font-bold text-[#17191C] leading-snug">
                  {hi ? block.titleHi : block.titleEn}
                </h3>
              </div>
              <p className="mt-2.5 text-xs sm:text-[13px] text-[#57534A] leading-relaxed">
                {hi ? block.descHi : block.descEn}
              </p>
              <ul className="mt-4 space-y-2.5 flex-1">
                {block.links.slice(0, 4).map((l, idx) => (
                  <li key={`${block.num}-${idx}`} className="flex items-start gap-2">
                    <span className="text-[#12315B] mt-0.5 text-xs" aria-hidden="true">▸</span>
                    <Link
                      href={l.href}
                      className="text-[13px] leading-snug text-[#17191C] hover:text-[#12315B] hover:underline line-clamp-2"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-5 pt-3 border-t border-[#E7E2D8]">
                <Link
                  href={block.moreHref}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#12315B] hover:underline"
                >
                  {hi ? block.moreLabelHi : block.moreLabelEn}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. KANYA SUMANGALA SPOTLIGHT + SCHEME GUIDE INDEX */}
      <section id="kanya-sumangala" className="max-w-7xl mx-auto px-4 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-[#C9C3B8] border-t-4 border-t-[#12315B] rounded-[3px] p-5 sm:p-7">
            <p className="text-xs font-bold text-[#12315B] uppercase tracking-wide">
              {hi ? "विशेष गाइड • उत्तर प्रदेश सरकार की बेटी योजना" : "Featured guide • Uttar Pradesh girls' welfare scheme"}
            </p>
            <h2 className="serif-heading mt-2 text-2xl sm:text-[30px] leading-snug text-[#17191C]">
              {hi
                ? "मुख्यमंत्री कन्या सुमंगला योजना: अब कुल ₹25,000, नई उम्र और आय प्रमाण पत्र नियम"
                : "Mukhyamantri Kanya Sumangala Yojana: ₹25,000 total, new age windows & income certificate rules"}
            </h2>
            <p className="mt-3 text-sm sm:text-[15px] text-[#3F3B34] leading-relaxed">
              {hi
                ? "कई पुराने वीडियो और पोस्ट में अभी भी ₹15,000 और पुरानी तारीखें बताई जा रही हैं। हमने mksy.up.gov.in पर लगे नवीनतम शासनादेश (15 फरवरी 2024, 16 दिसंबर 2025 और 23 फरवरी 2026) और आय प्रमाण पत्र मैनुअल पढ़कर सही नियम एक जगह रखे हैं।"
                : "Many old videos and posts still mention ₹15,000 and outdated cutoffs. We read the latest GOs on mksy.up.gov.in (15 Feb 2024, 16 Dec 2025 and 23 Feb 2026) and the Income Certificate manual to put the correct rules in one place."}
            </p>

            {kanyaTable && (
              <div className="mt-5 border border-[#DCD7CC] rounded-[3px] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[520px]">
                    <thead>
                      <tr className="bg-[#EFECE5] text-[#17191C]">
                        <th scope="col" className="px-3 py-2.5 font-bold border-b border-[#C9C3B8]">
                          {hi ? "चरण" : "Stage"}
                        </th>
                        <th scope="col" className="px-3 py-2.5 font-bold border-b border-[#C9C3B8]">
                          {hi ? "फॉर्म खुलने की आयु सीमा" : "Age window for form"}
                        </th>
                        <th scope="col" className="px-3 py-2.5 font-bold border-b border-[#C9C3B8] text-right whitespace-nowrap">
                          {hi ? "राशि" : "Amount"}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {(hi ? kanyaTable.rowsHi : kanyaTable.rowsEn).map((row, i) => (
                        <tr key={i} className={i % 2 === 1 ? "bg-[#FAF9F6]" : "bg-white"}>
                          <td className="px-3 py-2 font-semibold text-[#17191C] border-b border-[#ECE8DF] whitespace-nowrap">
                            {row[0]}
                          </td>
                          <td className="px-3 py-2 text-[#3F3B34] border-b border-[#ECE8DF]">
                            {row[2]}
                          </td>
                          <td className="px-3 py-2 text-right font-bold text-[#12315B] tabular-nums border-b border-[#ECE8DF] whitespace-nowrap">
                            {row[3]}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    {(hi ? kanyaTable.footerHi : kanyaTable.footerEn) && (
                      <tfoot>
                        <tr className="bg-[#EFECE5]">
                          <td colSpan={3} className="px-3 py-2.5 text-xs font-bold text-[#17191C] border-t border-[#C9C3B8]">
                            {hi ? kanyaTable.footerHi : kanyaTable.footerEn}
                          </td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href={guideHref("mukhyamantri-kanya-sumangala-yojana-guide")}
                className="inline-flex items-center gap-2 rounded-[3px] bg-[#12315B] hover:bg-[#0C2342] text-white text-sm font-semibold px-4 py-2.5 transition"
              >
                {hi ? "पूरी गाइड और आवेदन चरण पढ़ें" : "Read full guide & application steps"}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="https://mksy.up.gov.in/women_welfare/citizen/guest_login.php"
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex items-center gap-2 rounded-[3px] bg-white border border-[#17191C] text-[#17191C] hover:bg-[#EFECE5] text-sm font-semibold px-4 py-2.5 transition"
              >
                {hi ? "सरकारी फॉर्म पोर्टल (mksy.up.gov.in)" : "Official form portal (mksy.up.gov.in)"}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <p className="mt-3 text-[11px] text-[#57534A]">
              {hi
                ? "पोर्टल पर नाम मिलाने के लिए: आय प्रमाण पत्र माता या पिता के नाम का होना चाहिए और खाता Aadhaar-NPCI मैप (ABPS) होना चाहिए।"
                : "Important rules: Income Certificate must be in mother's or father's name, and bank account must be Aadhaar-NPCI mapped (ABPS)."}
            </p>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#C9C3B8] rounded-[3px] p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-2 pb-3 border-b-2 border-[#17191C]">
              <h2 className="text-base sm:text-lg font-bold text-[#17191C]">
                {hi ? "सरकारी योजनाओं की सीधी गाइडें" : "Plain guides to govt schemes"}
              </h2>
              <Link href={`/${lang}/schemes`} className="text-xs font-semibold text-[#12315B] hover:underline">
                {hi ? "सभी देखें" : "View all"}
              </Link>
            </div>
            <ul className="divide-y divide-[#E7E2D8]">
              {schemeGuideIndex.map((g) => (
                <li key={g.slug}>
                  <Link
                    href={guideHref(g.slug)}
                    className="flex items-start justify-between gap-3 py-2.5 text-[13px] font-medium text-[#17191C] hover:text-[#12315B] group"
                  >
                    <span className="group-hover:underline leading-snug">{hi ? g.hi : g.en}</span>
                    <ArrowRight className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#8A8478] group-hover:text-[#12315B]" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4">
        <AdSlot format="auto" minHeight={90} className="mt-10" />
      </div>

      {/* 4. LATEST UPDATES LEDGER + CLOSING SOON + ONE SLIM TICKER */}
      <section id="latest-updates" className="max-w-7xl mx-auto px-4 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b-2 border-[#17191C] mb-4">
          <h2 className="serif-heading text-2xl sm:text-[28px] text-[#17191C]">
            {hi ? "ताज़ा सरकारी अपडेट" : "Latest Government Updates"}
          </h2>
          <p className="text-xs text-[#57534A] tabular-nums">
            {hi ? "स्रोत जांच का अंतिम समय: " : "Last source sync: "}
            {formatDate(INGEST_META.lastRunAt, lang)}
          </p>
        </div>

        {/* One slim clean RunningTickers strip */}
        <RunningTickers lang={lang} />

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white border border-[#C9C3B8] rounded-[3px]">
            <div className="px-4 py-3 bg-[#EFECE5] border-b border-[#C9C3B8] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#17191C]">
                {hi ? "नवीनतम सरकारी अपडेट (स्रोत लिंक के साथ)" : "Latest Sarkari Updates (with source links)"}
              </h3>
              <Link href={`/${lang}/notifications`} className="text-xs font-semibold text-[#12315B] hover:underline">
                {hi ? "सभी विज्ञप्तियाँ" : "All notices"}
              </Link>
            </div>
            <ul className="divide-y divide-[#E7E2D8]">
              {latestLedger.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/${lang}/${item.category}/${item.slug}`}
                    className="flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-4 px-4 py-3.5 hover:bg-[#FAF8F3] transition group"
                  >
                    <span className="text-xs text-[#6B665D] tabular-nums sm:w-24 shrink-0">
                      {item.publishedAt ? formatDate(item.publishedAt, lang) : hi ? "हालिया" : "Recent"}
                    </span>
                    <span className="text-xs font-semibold text-[#12315B] shrink-0 sm:w-20">
                      [{CAT_LABEL[item.category][hi ? "hi" : "en"]}]
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-medium text-[#17191C] group-hover:text-[#12315B] group-hover:underline leading-snug">
                        {cleanItemTitle(item, lang)}
                      </span>
                      <span className="block text-[11px] font-mono text-[#7A756B] mt-1">
                        {sourceDomain(item.sourceUrl)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="px-4 py-3 bg-[#FAF8F3] border-t border-[#E7E2D8] flex flex-wrap gap-x-4 gap-y-2 text-xs">
              <Link href={`/${lang}/jobs`} className="font-semibold text-[#12315B] hover:underline">
                {hi ? "भर्ती →" : "Jobs →"}
              </Link>
              <Link href={`/${lang}/results`} className="font-semibold text-[#12315B] hover:underline">
                {hi ? "रिजल्ट →" : "Results →"}
              </Link>
              <Link href={`/${lang}/admit-cards`} className="font-semibold text-[#12315B] hover:underline">
                {hi ? "एडमिट कार्ड →" : "Admit cards →"}
              </Link>
              <Link href={`/${lang}/exams`} className="font-semibold text-[#12315B] hover:underline">
                {hi ? "परीक्षा →" : "Exams →"}
              </Link>
            </div>
          </div>

          {/* Closing soon box */}
          <aside className="lg:col-span-4 bg-white border border-[#C9C3B8] rounded-[3px]">
            <div className="px-4 py-3 bg-[#12315B] text-white">
              <h3 className="text-sm font-bold">
                {hi ? "आख़िरी तारीख नज़दीक है" : "Closing dates coming up"}
              </h3>
              <p className="text-[11px] text-[#D5E0F0] mt-0.5">
                {hi
                  ? "केवल स्पष्ट तारीख वाली सूचनाएँ — क्रम सबसे कम बचे दिनों का"
                  : "Explicit dates only — ordered by fewest days remaining"}
              </p>
            </div>
            {closingSoon.length > 0 ? (
              <ul className="divide-y divide-[#E7E2D8]">
                {closingSoon.map(({ item, iso, daysLeft }) => (
                  <li key={item.slug}>
                    <Link
                      href={`/${lang}/${item.category}/${item.slug}`}
                      className="block px-4 py-3 hover:bg-[#FAF8F3] group"
                    >
                      <span className="block text-xs text-[#6B665D] mb-1">
                        {CAT_LABEL[item.category][hi ? "hi" : "en"]}
                        {" • "}
                        <span
                          className={`tabular-nums font-semibold ${
                            daysLeft <= 3 ? "text-[#B4341B]" : "text-[#17191C]"
                          }`}
                        >
                          {formatDate(iso, lang)}
                        </span>
                        {daysLeft === 0
                          ? hi
                            ? " (आज अंतिम दिन)"
                            : " (closes today)"
                          : hi
                            ? ` (${daysLeft} दिन बाकी)`
                            : ` (${daysLeft}d left)`}
                      </span>
                      <span className="block text-[13px] font-medium text-[#17191C] group-hover:text-[#12315B] group-hover:underline leading-snug line-clamp-2">
                        {cleanItemTitle(item, lang)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-5 text-xs text-[#57534A] leading-relaxed">
                {hi
                  ? "आज के हिसाब से आने वाली स्पष्ट अंतिम तिथि वाली सूचनाएँ फिलहाल सूची में नहीं हैं। सबसे नई भर्तियाँ देखें।"
                  : "No upcoming items with explicit future closing dates are listed right now. Check the latest job notifications."}
              </p>
            )}
            <div className="px-4 py-3 border-t border-[#E7E2D8] bg-[#FAF8F3] text-[11px] text-[#57534A] leading-relaxed">
              {hi
                ? "नोट: अंतिम तारीख भरने से पहले संबंधित पेज पर लगे मूल सरकारी नोटिस PDF में एक बार अवश्य मिलान करें।"
                : "Always cross-check the closing date in the original official notice PDF linked on the detail page."}
            </div>
          </aside>
        </div>
      </section>

      {/* 5. OFFICIAL PORTALS DIRECTORY — grouped, visible real domains */}
      <section id="official-portals" className="max-w-7xl mx-auto px-4 pt-12">
        <div className="pb-3 border-b-2 border-[#17191C] mb-5">
          <h2 className="serif-heading text-2xl sm:text-[28px] text-[#17191C]">
            {hi ? "सीधे सरकारी वेबसाइटें — असली पता (Domain) के साथ" : "Official Government Websites — With Their Real Domains"}
          </h2>
          <p className="text-sm text-[#57534A] mt-1">
            {hi
              ? "हमारी वेबसाइट छोड़ने से पहले नीचे लिखे डोमेन पते (जैसे ssc.gov.in या mksy.up.gov.in) मिला लें — यही आपकी पहचान है।"
              : "Before you leave our site, match the printed domain below (like ssc.gov.in or mksy.up.gov.in) so you land on the real portal."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portalGroups.map((group) => {
            const portals = group.domains
              .map((d) => OFFICIAL_PORTAL_LINKS.find((p) => p.domain === d))
              .filter((p): p is (typeof OFFICIAL_PORTAL_LINKS)[number] => Boolean(p));
            return (
              <div key={group.titleEn} className="bg-white border border-[#C9C3B8] rounded-[3px]">
                <div className="px-4 py-3 bg-[#EFECE5] border-b border-[#C9C3B8]">
                  <h3 className="text-sm font-bold text-[#17191C]">
                    {hi ? group.titleHi : group.titleEn}
                  </h3>
                </div>
                <ul className="divide-y divide-[#E7E2D8]">
                  {portals.map((p) => (
                    <li key={p.url}>
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#FAF8F3] group"
                      >
                        <span className="min-w-0">
                          <span className="block text-[13px] font-semibold text-[#17191C] group-hover:text-[#12315B] group-hover:underline leading-snug">
                            {hi ? p.nameHi : p.name}
                          </span>
                          <span className="block text-xs font-mono text-[#1B6B43] mt-0.5">
                            {p.domain}
                          </span>
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-[#57534A] shrink-0" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}

          <div className="bg-[#FFFFFF] border border-[#B4341B]/40 border-l-4 border-l-[#B4341B] rounded-[3px] p-5 self-start">
            <h3 className="text-sm font-bold text-[#17191C]">
              {hi ? "अपनी जेब और OTP की सुरक्षा करें" : "Protect your money and OTP"}
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#3F3B34] list-disc pl-4">
              <li>
                {hi
                  ? "कोई भी सच्चा सरकारी पोर्टल WhatsApp या व्यक्तिगत नंबर पर SMS OTP माँगकर आवेदन नहीं करता।"
                  : "No genuine government portal asks for your SMS OTP over WhatsApp or personal phone calls to apply for you."}
              </li>
              <li>
                {hi
                  ? "योजना की सहायता राशि सीधे बैंक खाते में DBT से आती है — 'पक्का पास कराने' के नाम पर अगर कोई पैसे माँगे तो धोखा है।"
                  : "Scheme money is credited directly by DBT — anyone demanding cash to 'guarantee approval' is misleading you."}
              </li>
              <li>
                {hi
                  ? "Oppertunity (oppertunity.xyz) किसी भी यूज़र से आवेदन शुल्क या बैंक जानकारी नहीं लेता।"
                  : "Oppertunity (oppertunity.xyz) never collects application fees or bank credentials from users."}
              </li>
            </ul>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4">
        <AdSlot format="auto" minHeight={90} className="mt-10" />
      </div>

      {/* 6. OFFICIAL VIDEOS (lower on page) */}
      <section id="official-videos" className="max-w-7xl mx-auto px-4 pt-10">
        <OfficialSocialVideos lang={lang} />
      </section>

      {/* 6.5 POPULAR SARKARI HUBS & KEYWORD TAGS — programmatic SEO directory */}
      <HomeHubDirectory lang={lang} />

      {/* 7. HOW WE WORK — honest, plain editorial colophon */}
      <section id="how-we-work" className="max-w-7xl mx-auto px-4 pt-10 pb-4">
        <div className="bg-[#EFECE5] border border-[#C9C3B8] rounded-[3px] p-5 sm:p-7">
          <div className="pb-3 border-b border-[#CFC9BE]">
            <h2 className="serif-heading text-xl sm:text-2xl text-[#17191C]">
              {hi ? "यह पोर्टल जानकारी कैसे इकट्ठा करता है?" : "How does this portal collect its information?"}
            </h2>
          </div>
          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-6 text-[13px] leading-relaxed text-[#3F3B34]">
            <div>
              <h3 className="font-bold text-[#17191C] mb-1.5">
                1. {hi ? "सरकारी पोर्टल + Sarkari Result" : "Govt portals + Sarkari Result"}
              </h3>
              <p>
                {hi
                  ? "हम PIB, SSC, UPSC, NTA, IBPS और राज्य सरकारी पोर्टलों के साथ-साथ SarkariResult.com की लेटेस्ट लिस्टिंग से भी अपडेट लेते हैं। दोनों जगह आने वाली एक ही भर्ती को मिलाकर डुप्लिकेट हटाए जाते हैं और हर पेज पर स्रोत दिखाया जाता है।"
                  : "We pull from PIB, SSC, UPSC, NTA, IBPS and state portals alongside fresh SarkariResult.com listings. Matching cross-source postings are deduplicated and every page labels its source."}
              </p>
            </div>
            <div>
              <h3 className="font-bold text-[#17191C] mb-1.5">
                2. {hi ? "हर 30 मिनट में स्वचालित जांच" : "Automatic check every 30 minutes"}
              </h3>
              <p>
                {hi
                  ? "हमारी प्रणाली हर 30 मिनट में क्लाउड पर स्रोतों को जांचती है, इसलिए आपके मोबाइल या कंप्यूटर बंद होने पर भी पोर्टल ताज़ा रहता है। पेज पर दिखने वाला 'सिंक समय' वह समय है जब हमने सबसे आख़िरी बार स्रोत जांचा।"
                  : "Our cloud pipeline checks sources every 30 minutes, so the portal stays fresh even when your device is off. The 'sync time' shown on pages is the timestamp of our last source fetch."}
              </p>
            </div>
            <div>
              <h3 className="font-bold text-[#17191C] mb-1.5">
                3. {hi ? "साफ तिथि, शुल्क और सीधे लिंक" : "Clear dates, fees and direct links"}
              </h3>
              <p>
                {hi
                  ? "पात्रता, अंतिम तारीख, आयु सीमा और आवेदन शुल्क अलग-अलग कार्ड में दिखाए जाते हैं, और साथ में नोटिफिकेशन PDF व आवेदन लिंक दिए जाते हैं। हर बाहरी लिंक के साथ उसका असली वेबसाइट डोमेन लिखा होता है।"
                  : "Eligibility, last dates, age limits and application fees are shown in dedicated cards alongside notification PDF and apply links. Every external link displays its actual target domain."}
              </p>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#CFC9BE] flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold">
            <Link href={`/${lang}/about`} className="text-[#12315B] hover:underline">{t.about}</Link>
            <Link href={`/${lang}/editorial-policy`} className="text-[#12315B] hover:underline">{t.editorialPolicy}</Link>
            <Link href={`/${lang}/sources`} className="text-[#12315B] hover:underline">{t.sourcesStatus}</Link>
            <Link href={`/${lang}/keywords`} className="text-[#12315B] hover:underline">{hi ? "सभी कीवर्ड हब" : "All Keyword Hubs"}</Link>
            <Link href={`/${lang}/privacy`} className="text-[#12315B] hover:underline">{t.privacy}</Link>
            <Link href={`/${lang}/contact`} className="text-[#12315B] hover:underline">{t.contact}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

const FEATURED_HUB_GROUPS: { hi: string; en: string; slugs: string[] }[] = [
  {
    hi: "परीक्षा बोर्ड और भर्ती संस्थाएं",
    en: "Exam Boards & Recruiters",
    slugs: ["ssc", "upsc", "railway-rrb", "ibps", "sbi", "bank-jobs", "nta", "neet", "ctet", "upsssc", "uppsc", "bpsc"],
  },
  {
    hi: "योग्यता अनुसार सरकारी नौकरी",
    en: "Jobs by Qualification",
    slugs: ["10th-pass", "12th-pass", "graduate-jobs", "post-graduate", "iti-pass", "diploma-jobs", "police-bharti", "teaching-jobs"],
  },
  {
    hi: "राज्य अनुसार भर्ती और रिजल्ट",
    en: "State-wise Sarkari Updates",
    slugs: ["uttar-pradesh", "bihar", "madhya-pradesh", "rajasthan", "delhi", "haryana", "maharashtra", "uttarakhand"],
  },
  {
    hi: "उत्तर कुंजी, तिथि, सिलेबस और अन्य विषय",
    en: "Answer Key, Dates, Syllabus & More",
    slugs: ["answer-key", "exam-date", "syllabus", "last-date", "admission", "merit-list", "cut-off", "offline-form"],
  },
];

function HomeHubDirectory({ lang }: { lang: Lang }) {
  const hi = lang === "hi";
  const validSlugs = new Set(getValidHubs(ALL_ITEMS).map((h) => h.slug));
  const tags = getTopTags(ALL_ITEMS, 32);

  return (
    <section id="sarkari-hubs" className="max-w-7xl mx-auto px-4 pt-10">
      <div className="bg-white border border-[#C9C3B8] rounded-[3px] overflow-hidden">
        <div className="px-5 py-4 bg-[#12315B] text-white flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold">
              {hi ? "लोकप्रिय सरकारी हब और कीवर्ड खोज" : "Popular Sarkari Hubs & Keyword Searches"}
            </h2>
            <p className="text-xs text-[#D5E0F0] mt-0.5">
              {hi
                ? "SSC, Railway, उत्तर कुंजी, 10वीं/12वीं नौकरी, राज्यवार रिजल्ट — सीधे विषय पेज खोलें"
                : "Jump straight to SSC, Railway, Answer Key, 10th/12th Pass jobs, state results and more"}
            </p>
          </div>
          <Link
            href={`/${lang}/keywords`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white text-[#12315B] px-3 py-1.5 rounded hover:bg-[#EFECE5] transition"
          >
            {hi ? "सभी हब और टैग देखें" : "View all hubs & tags"} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURED_HUB_GROUPS.map((group) => {
            const links = group.slugs.filter((s) => validSlugs.has(s));
            return (
              <div key={group.en}>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#12315B] pb-2 mb-2.5 border-b border-[#E7E2D8]">
                  {hi ? group.hi : group.en}
                </h3>
                <ul className="space-y-1.5">
                  {links.map((slug) => (
                    <li key={slug}>
                      <HubLinkItem lang={lang} slug={slug} />
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="px-5 pb-5 pt-1 border-t border-[#E7E2D8]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#57534A] mb-3">
            {hi ? "ट्रेंडिंग सरकारी टैग" : "Trending Sarkari Tags"}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <Link
                key={t.slug}
                href={`/${lang}/tag/${t.slug}`}
                className="text-xs px-2.5 py-1 rounded bg-[#F7F5F0] border border-[#DDD8CE] text-[#17191C] hover:border-[#12315B] hover:text-[#12315B] transition"
              >
                {t.label} <span className="text-[10px] text-[#7A756B] tabular-nums">({t.count})</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function HubLinkItem({ lang, slug }: { lang: Lang; slug: string }) {
  const hub = ALL_HUB_MAP.get(slug);
  const count = getHubItems(slug, ALL_ITEMS).length;
  if (!hub) return null;
  return (
    <Link
      href={`/${lang}/hub/${slug}`}
      className="flex items-center justify-between gap-2 text-[13px] text-[#17191C] hover:text-[#12315B] group py-0.5"
    >
      <span className="group-hover:underline font-medium">{lang === "hi" ? hub.shortHi : hub.shortEn}</span>
      <span className="text-[10px] text-[#7A756B] tabular-nums">{count}</span>
    </Link>
  );
}

const ALL_HUB_MAP = new Map(getValidHubs(ALL_ITEMS).map((h) => [h.slug, h]));
