import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Database,
  Globe,
  Layers,
  RefreshCw,
  ShieldCheck,
  ExternalLink,
  Sparkles,
  Flame,
  BellRing,
  Users,
  FileCheck2,
  CalendarClock,
  BookOpenCheck,
  ShieldAlert,
} from "lucide-react";
import { CATEGORIES, catDesc, catName, catShort } from "@/lib/categories";
import {
  ALL_ITEMS,
  INGEST_META,
  getCategoryCount,
  getItemsByCategory,
} from "@/lib/data";
import { GUIDES, OFFICIAL_PORTAL_LINKS } from "@/lib/guides";
import { SITE_URL, formatDateTime, ui } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import type { Lang } from "@/lib/types";
import { CategoryIcon } from "@/components/category-icon";
import { HeroSearch } from "@/components/hero-search";
import { BoardColumn } from "@/components/board-grid";
import { UpdateCard } from "@/components/update-row";
import { AdSlot } from "@/components/ad-slot";
import { TrendingCard, OfficialPortalsCard, TrustCard } from "@/components/sidebar-widgets";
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
          ? "Opportunity — सरकारी नौकरी, रिजल्ट, प्रवेश पत्र और योजनाएं"
          : "Opportunity — Sarkari Jobs, Sarkari Result, Admit Card & Schemes",
    },
    description:
      lang === "hi"
        ? "सरकारी नौकरी भर्ती, सरकारी रिजल्ट, प्रवेश पत्र (Admit Card), परीक्षा तिथि और सरकारी योजनाओं की नवीनतम सूचनाएं — सीधे सरकारी आधिकारिक पोर्टल से हर 30 मिनट में अपडेट।"
        : "Latest Sarkari jobs, results, admit cards, exam dates and government scheme updates — fetched every 30 minutes directly from official Indian government portals.",
  });
}

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";
  const hi = lang === "hi";
  const t = ui(lang);

  const liveCount = ALL_ITEMS.filter((i) => !i.isGuide).length;
  const okFeeds = INGEST_META.sources.filter((s) => s.status === "ok").length;
  const jobs = getItemsByCategory("jobs", { includeGuides: false });
  const results = getItemsByCategory("results", { includeGuides: false });
  const admitCards = getItemsByCategory("admit-cards", { includeGuides: false });
  const schemes = getItemsByCategory("schemes", { includeGuides: false });
  const exams = getItemsByCategory("exams", { includeGuides: false });
  const notifications = getItemsByCategory("notifications", { includeGuides: false });
  const latestFeed = getItemsByCategory("all", { includeGuides: false, limit: 8 });

  const FEATURED_SLUGS = [
    "cm-kamal-yojana-apply-status-guide",
    "ayushman-card-drive-vay-vandana-50-crore",
    "ayushman-bharat-pmjay-card-guide",
  ];
  const otherSchemeGuides = GUIDES.filter((g) => g.category === "schemes" && !FEATURED_SLUGS.includes(g.slug)).slice(0, 4);

  // Point popular links to real, indexable landing pages / evergreen guides (not noindex search URLs)
  const guideLink = (slug: string, fallbackCat: string) => {
    const g = GUIDES.find((x) => x.slug === slug);
    return g ? `/${lang}/${g.category}/${g.slug}` : `/${lang}/${fallbackCat}`;
  };
  const popularHi = [
    { label: "CM कमल योजना", href: guideLink("cm-kamal-yojana-apply-status-guide", "schemes") },
    { label: "आयुष्मान कार्ड मुहिम", href: guideLink("ayushman-card-drive-vay-vandana-50-crore", "schemes") },
    { label: "NTA प्रवेश पत्र", href: `/${lang}/admit-cards` },
    { label: "UPSC परिणाम", href: `/${lang}/results` },
    { label: "SBI भर्ती", href: `/${lang}/jobs` },
    { label: "उत्तर कुंजी", href: `/${lang}/exams` },
  ];
  const popularEn = [
    { label: "CM Kamal Yojana", href: guideLink("cm-kamal-yojana-apply-status-guide", "schemes") },
    { label: "Ayushman Card Drive", href: guideLink("ayushman-card-drive-vay-vandana-50-crore", "schemes") },
    { label: "NTA Admit Card", href: `/${lang}/admit-cards` },
    { label: "UPSC Result", href: `/${lang}/results` },
    { label: "SBI Jobs", href: `/${lang}/jobs` },
    { label: "Answer Key", href: `/${lang}/exams` },
  ];
  const popular = lang === "hi" ? popularHi : popularEn;

  const jumpLinks = [
    { href: "#live-banners", label: hi ? "लाइव रनिंग बैनर" : "Live Banners", icon: <BellRing className="w-3.5 h-3.5" /> },
    { href: "#trending-yojana", label: hi ? "ट्रेंडिंग योजनाएं" : "Trending Schemes", icon: <Flame className="w-3.5 h-3.5" /> },
    { href: "#categories", label: hi ? "6 श्रेणियाँ" : "6 Categories", icon: <Layers className="w-3.5 h-3.5" /> },
    { href: "#board", label: hi ? "सरकारी बोर्ड" : "Sarkari Board", icon: <Sparkles className="w-3.5 h-3.5" /> },
    { href: "#video-social", label: hi ? "वीडियो, न्यूज़ और सोशल" : "Videos, News & Social", icon: <Globe className="w-3.5 h-3.5" /> },
    { href: "#latest-updates", label: hi ? "नवीनतम अपडेट" : "Latest Updates", icon: <RefreshCw className="w-3.5 h-3.5" /> },
    { href: "#portals", label: hi ? "आधिकारिक पोर्टल" : "Official Portals", icon: <ShieldCheck className="w-3.5 h-3.5" /> },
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageLd).replace(/</g, "\\u003c") }} />

      {/* HERO */}
      <section className="relative bg-gradient-to-br from-[#0c1f4a] via-[#122c66] to-[#1d4ed8] text-white overflow-hidden">
        <div className="absolute inset-0 hero-pattern pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 pt-10 pb-12 sm:pt-14 sm:pb-14">
          <div className="flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 backdrop-blur px-3.5 py-1.5 text-xs font-medium text-blue-100 mb-5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {lang === "hi"
                ? `${okFeeds} सक्रिय स्रोत • हर 30 मिनट में ऑटो-अपडेट`
                : `${okFeeds} active sources • Auto-synced every 30 minutes`}
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.15] max-w-4xl">
              {t.heroTitle}
            </h1>
            <p className="mt-4 text-sm sm:text-base lg:text-lg text-blue-100/90 max-w-2xl leading-relaxed">
              {t.heroSubtitle}
            </p>

            <div className="mt-7 w-full flex justify-center">
              <HeroSearch lang={lang} />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-blue-200/80 font-medium">{t.popularSearches}</span>
              {popular.map((p) => (
                <Link
                  key={p.href + p.label}
                  href={p.href}
                  className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white transition"
                >
                  {p.label}
                </Link>
              ))}
            </div>

            {/* Stats row */}
            <div className="mt-9 grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-4xl">
              {[
                {
                  icon: <Database className="w-4 h-4 text-emerald-300" />,
                  value: `${liveCount}+`,
                  label: t.liveFromSources,
                },
                {
                  icon: <Layers className="w-4 h-4 text-amber-300" />,
                  value: "6",
                  label: t.browseByCategory,
                },
                {
                  icon: <Globe className="w-4 h-4 text-sky-300" />,
                  value: t.languages,
                  label: "Bilingual Interface",
                },
                {
                  icon: <RefreshCw className="w-4 h-4 text-violet-300" />,
                  value: `${INGEST_META.sources.length}`,
                  label: t.officialSources,
                },
              ].map((s, i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur px-4 py-3 flex flex-col items-center justify-center text-center"
                >
                  <div className="flex items-center gap-1.5 text-white font-bold text-base sm:text-lg">
                    {s.icon}
                    <span>{s.value}</span>
                  </div>
                  <div className="text-[11px] text-blue-100/80 mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4">
        {/* Section Jump Bar — connects all homepage sections cleanly */}
        <nav aria-label={hi ? "होमपेज अनुभाग" : "Homepage sections"} className="pt-5 pb-1">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
            <span className="text-[11px] font-bold text-slate-500 shrink-0 mr-1">
              {hi ? "सीधे जाएं:" : "Jump to:"}
            </span>
            {jumpLinks.map((j) => (
              <a
                key={j.href}
                href={j.href}
                className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white border border-slate-200 hover:border-blue-300 hover:text-blue-700 text-slate-700 px-3 py-1.5 rounded-full whitespace-nowrap shadow-2xs transition"
              >
                <span className="text-blue-600">{j.icon}</span>
                {j.label}
              </a>
            ))}
          </div>
        </nav>

        {/* 1) MOVING RUNNING BANNERS */}
        <section id="live-banners" className="scroll-mt-32 pt-5 pb-6">
          <div className="flex items-center justify-between mb-3.5">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <BellRing className="w-5 h-5 text-blue-600" />
                {hi ? "लाइव रनिंग बैनर — नवीनतम अपडेट और अंतिम तिथि पास" : "Live Running Banners — Latest & Closing Soon"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {hi
                  ? "पहली पट्टी में नवीनतम अपडेट, दूसरी में आवेदन की आखिरी तारीख, सुधार विंडो और आगामी परीक्षा तिथियां (IST)"
                  : "Top strip shows latest notices; bottom strip shows upcoming application deadlines, correction windows & exam dates (IST)"}
              </p>
            </div>
          </div>
          <RunningTickers lang={lang} />
        </section>

        {/* 2) TRENDING SPOTLIGHT — CM Kamal + Ayushman Drive + 4 More Scheme Guides */}
        <section id="trending-yojana" className="scroll-mt-32 py-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-700 bg-orange-50 border border-orange-100 px-2.5 py-1 rounded-full">
                <Flame className="w-3 h-3" />
                {hi ? "इस समय सबसे ज्यादा खोजी जा रही योजनाएं" : "Most Searched Government Schemes Right Now"}
              </span>
              <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                {hi ? "ट्रेंडिंग योजनाएं और शोध-आधारित गाइड" : "Trending Scheme Spotlights & Researched Guides"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {hi
                  ? "सरकारी पोर्टल के फॉर्म, स्व-घोषणाओं और PIB रिलीज़ से सत्यापित तथ्य — पूरी पात्रता, दस्तावेज़ और प्रक्रिया"
                  : "Facts verified from official portals, form declarations & PIB releases — full eligibility, documents & process"}
              </p>
            </div>
            <Link href={`/${lang}/schemes`} className="text-xs font-semibold text-blue-700 hover:underline flex items-center gap-1 shrink-0">
              {hi ? "सभी योजनाएं देखें" : "All schemes"} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
            {/* CM Kamal Yojana — Uttar Pradesh */}
            <div className="relative rounded-3xl bg-gradient-to-br from-purple-700 via-fuchsia-700 to-rose-600 text-white p-6 sm:p-7 shadow-lg shadow-purple-900/10 overflow-hidden flex flex-col">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-white/20 backdrop-blur px-2.5 py-1 rounded-full">
                  <Flame className="w-3 h-3 text-amber-300" /> {hi ? "ट्रेंडिंग #1 • उत्तर प्रदेश" : "Trending #1 • Uttar Pradesh"}
                </span>
                <span className="text-[11px] font-semibold bg-emerald-400/25 border border-emerald-300/40 text-emerald-50 px-2.5 py-1 rounded-full">
                  {hi ? "₹0 निःशुल्क आवेदन" : "₹0 Application Fee"}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold leading-tight">
                <Link href={guideLink("cm-kamal-yojana-apply-status-guide", "schemes")} className="hover:underline decoration-white/60 underline-offset-4">
                  {hi ? "CM कमल योजना (मुख्यमंत्री कर्मशील आत्मनिर्भर महिला लाभ योजना)" : "CM Kamal Yojana (UP Self-Reliant Women Scheme)"}
                </Link>
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-purple-50/95 leading-relaxed">
                {hi
                  ? "उत्तर प्रदेश की महिलाओं के लिए ₹20,000 सहायता (2 किस्तों में DBT), निःशुल्क कौशल प्रशिक्षण और ब्याजमुक्त, गारंटी-रहित बैंक ऋण की पूरी प्रक्रिया।"
                  : "₹20,000 assistance in 2 DBT instalments, free skill training and interest-free, collateral-free bank loan support for eligible women of Uttar Pradesh."}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {[
                  { big: "₹20,000", sub: hi ? "₹10,000 + ₹10,000 (2 किस्तें, DBT)" : "₹10,000 + ₹10,000 in 2 DBT instalments" },
                  { big: hi ? "15 दिसंबर 2026" : "15 Dec 2026", sub: hi ? "पंजीकरण शुरू (पूर्वाह्न 11:30)" : "Registration started (11:30 AM IST)" },
                  { big: "Aadhaar + Voter", sub: hi ? "eKYC वोटर ID / फॉर्म-6 विकल्प के साथ" : "eKYC with EPIC or Form-6 options" },
                  { big: hi ? "अंतिम तिथि नहीं" : "No Last Date Yet", sub: hi ? "पोर्टल पर कोई अंतिम तिथि घोषित नहीं" : "No official closing date announced" },
                ].map((s, i) => (
                  <div key={i} className="rounded-2xl bg-white/12 border border-white/15 px-3.5 py-3">
                    <div className="text-sm sm:text-base font-extrabold text-white">{s.big}</div>
                    <div className="text-[11px] text-purple-50/90 mt-0.5 leading-snug">{s.sub}</div>
                  </div>
                ))}
              </div>

              <ul className="mt-4 space-y-1.5 text-xs text-purple-50/95">
                {(hi
                  ? [
                      "UP निवासी और UP विधानसभा मतदाता सूची में नाम होना आवश्यक",
                      "फॉर्म की 4 स्व-घोषणाएं: स्वयं/पति आयकर दाता नहीं, परिवार में नियमित सरकारी सेवा नहीं, संविदा/मानदेय पर सरकारी काम नहीं",
                      "5 चरण: वोटर ID → Aadhaar eKYC → फैमिली ID → पता → eSign",
                      "सहायता के लिए: पंचायत सहायक, CSC केंद्र या पोर्टल का 'अन्य के माध्यम से' आवेदन",
                    ]
                  : [
                      "Must be a UP resident with name on UP Assembly voter list",
                      "4 portal self-declarations: no income-tax payer self/husband, no regular govt job in family, no govt contract/honorarium work",
                      "5 steps: Voter ID → Aadhaar eKYC → Family ID → Address → eSign",
                      "Assisted apply: Gram Sachivalaya Sahayak, CSC operator or portal assisted mode",
                    ]
                ).map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <FileCheck2 className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 pt-4 border-t border-white/15 flex flex-wrap items-center gap-2.5 mt-auto">
                <Link
                  href={guideLink("cm-kamal-yojana-apply-status-guide", "schemes")}
                  className="inline-flex items-center gap-1.5 bg-white text-purple-800 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl hover:bg-purple-50 transition"
                >
                  {hi ? "पूरी जानकारी और Status चेक गाइड" : "Full Guide & Status Check"} <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="https://cmkamal.up.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center gap-1.5 bg-white/15 border border-white/25 text-white font-semibold text-xs px-3.5 py-2.5 rounded-xl hover:bg-white/25 transition"
                >
                  cmkamal.up.gov.in <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Ayushman Card Drive — 50 Crore & 70+ Vay Vandana */}
            <div className="relative rounded-3xl bg-gradient-to-br from-emerald-700 via-teal-700 to-cyan-700 text-white p-6 sm:p-7 shadow-lg shadow-emerald-900/10 overflow-hidden flex flex-col">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-white/20 backdrop-blur px-2.5 py-1 rounded-full">
                  <Flame className="w-3 h-3 text-amber-300" /> {hi ? "सरकारी आयुष्मान कार्ड मुहिम" : "Govt Ayushman Card Drive"}
                </span>
                <span className="text-[11px] font-semibold bg-amber-300/20 border border-amber-200/40 text-amber-50 px-2.5 py-1 rounded-full">
                  {hi ? "₹5 लाख कैशलेस कवर / वर्ष" : "₹5 Lakh Cashless Cover / Year"}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold leading-tight">
                <Link href={guideLink("ayushman-card-drive-vay-vandana-50-crore", "schemes")} className="hover:underline decoration-white/60 underline-offset-4">
                  {hi ? "आयुष्मान कार्ड अभियान: 50 करोड़ कार्ड और 70+ वरिष्ठ नागरिकों के लिए Vay Vandana" : "Ayushman Card Drive: 50 Crore Milestone & 70+ Vay Vandana Cover"}
                </Link>
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-emerald-50/95 leading-relaxed">
                {hi
                  ? "देश में 50 करोड़ से अधिक आयुष्मान कार्ड बन चुके हैं। 70 वर्ष से अधिक उम्र के सभी वरिष्ठ नागरिक (परिवार की आय से बेफ़िक्र) Ayushman Vay Vandana के तहत कवरेज पा सकते हैं।"
                  : "Over 50 crore Ayushman cards created nationwide. All citizens aged 70+ are eligible under Ayushman Vay Vandana regardless of socio-economic status."}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {[
                  { big: hi ? "50 करोड़+" : "50 Crore+", sub: hi ? "बनाए गए आयुष्मान कार्ड (PIB 6 दिसंबर)" : "Ayushman cards created (PIB, 6 Dec)" },
                  { big: hi ? "1.41 करोड़" : "1.41 Crore", sub: hi ? "Vay Vandana कार्ड (30 नवंबर 2026 तक)" : "Vay Vandana cards (as of 30 Nov 2026)" },
                  { big: "₹5,881.43 Cr", sub: hi ? "70+ के 25.61 लाख कैशलेस इलाज (राशि)" : "Treatment value for 25.61 lakh 70+ admissions" },
                  { big: "14555", sub: hi ? "आयुष्मान टोल-फ्री हेल्पलाइन" : "Ayushman toll-free helpline" },
                ].map((s, i) => (
                  <div key={i} className="rounded-2xl bg-white/12 border border-white/15 px-3.5 py-3">
                    <div className="text-sm sm:text-base font-extrabold text-white">{s.big}</div>
                    <div className="text-[11px] text-emerald-50/90 mt-0.5 leading-snug">{s.sub}</div>
                  </div>
                ))}
              </div>

              <ul className="mt-4 space-y-1.5 text-xs text-emerald-50/95">
                {(hi
                  ? [
                      "पहले से PM-JAY परिवार में शामिल 70+ बुजुर्गों को अतिरिक्त ₹5 लाख/वर्ष टॉप-अप कवर (बाकी परिवार की सीमा समाप्त होने पर भी उपलब्ध)",
                      "कार्ड बनाने के दो आधिकारिक रास्ते: Ayushman App (सेल्फ-वेरिफिकेशन) और beneficiary.nha.gov.in का Vay Vandana सेक्शन",
                      "1,900+ उपचार पैकेज (27 विशेषज्ञता क्षेत्र), सूचीबद्ध पैकेज में 3 दिन पहले व 15 दिन बाद के खर्च",
                      "सहायता: 14555 कॉल, Ayushman Sarathi WhatsApp बॉट, अस्पताल में Pradhan Mantri Arogya Mitra",
                    ]
                  : [
                      "70+ seniors in existing PM-JAY families get an additional shared ₹5 lakh/year top-up, usable even if base wallet is exhausted",
                      "Two official card routes: Ayushman App self-verification and Vay Vandana workflow on beneficiary.nha.gov.in",
                      "1,900+ treatment packages across 27 specialties; 3 days pre & 15 days post hospitalisation in listed packages",
                      "Help: call 14555, Ayushman Sarathi WhatsApp bot, or Pradhan Mantri Arogya Mitra at empanelled hospitals",
                    ]
                ).map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 pt-4 border-t border-white/15 flex flex-wrap items-center gap-2.5 mt-auto">
                <Link
                  href={guideLink("ayushman-card-drive-vay-vandana-50-crore", "schemes")}
                  className="inline-flex items-center gap-1.5 bg-white text-emerald-800 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl hover:bg-emerald-50 transition"
                >
                  {hi ? "पूरी प्रक्रिया और पात्रता गाइड" : "Full Eligibility & Process Guide"} <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="https://beneficiary.nha.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center gap-1.5 bg-white/15 border border-white/25 text-white font-semibold text-xs px-3.5 py-2.5 rounded-xl hover:bg-white/25 transition"
                >
                  beneficiary.nha.gov.in <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {otherSchemeGuides.map((g) => (
              <Link
                key={g.slug}
                href={`/${lang}/schemes/${g.slug}`}
                className="bg-white rounded-2xl p-5 border border-indigo-100 hover:border-indigo-300 hover:shadow-md transition flex flex-col group"
              >
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 mb-2">
                  <BookOpenCheck className="w-3.5 h-3.5" />
                  {hi ? "योजना गाइड" : "Scheme Guide"}
                </span>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-700 leading-snug">
                  {lang === "hi" ? g.titleHi : g.titleEn}
                </h3>
                <p className="mt-2 text-xs text-slate-500 line-clamp-3 leading-relaxed">
                  {lang === "hi" ? g.summaryHi : g.summaryEn}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 mt-auto pt-2">
                  {lang === "hi" ? "पूरी जानकारी पढ़ें" : "Read guide"} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-500 px-1">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              {hi
                ? "ठगी से सावधान: योजनाओं का आवेदन केवल आधिकारिक सरकारी पोर्टल या सरकार द्वारा नियुक्त केंद्रों से करें। किसी बिचौलिए को कमीशन न दें।"
                : "Beware of fraud: apply only through official government portals or authorised government centres. Never pay middlemen."}
            </span>
          </div>
        </section>

        {/* 3) CATEGORY TILES */}
        <section id="categories" className="scroll-mt-32 py-8 border-t border-slate-200/80">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                {t.browseByCategory}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {lang === "hi"
                  ? "हर श्रेणी सीधे सरकारी व संगठनात्मक वेबसाइटों से लाइव ली गई है — अपनी ज़रूरत की श्रेणी चुनें"
                  : "Every category fetched directly from government and recruiting organization websites — pick your category"}
              </p>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1 text-xs text-slate-500">
              <RefreshCw className="w-3.5 h-3.5" />
              {t.checkAgain} {formatDateTime(INGEST_META.lastRunAt, lang)}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            {CATEGORIES.map((c) => (
              <Link
                key={c.id}
                href={`/${lang}/${c.slug}`}
                className="group relative bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-0.5 transition-all overflow-hidden"
              >
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${c.accentBg}`} />
                <div className="flex items-start justify-between gap-2">
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${c.accentBg} text-white flex items-center justify-center shadow-sm`}>
                    <CategoryIcon name={c.icon} className="w-5 h-5" />
                  </div>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ring-1 ring-inset ${c.badgeClass}`}>
                    {getCategoryCount(c.id)} {lang === "hi" ? "लाइव" : "Live"}
                  </span>
                </div>
                <h3 className="mt-3.5 text-sm sm:text-base font-bold text-slate-900 group-hover:text-blue-700">
                  {catName(c, lang)}
                </h3>
                <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">{catDesc(c, lang)}</p>
              </Link>
            ))}
          </div>
        </section>

        <AdSlot className="my-8" minHeight={90} />

        {/* 4) SARKARI BOARD — 4 Columns + Exams/Notifications grouped in one section */}
        <section id="board" className="scroll-mt-32 mb-12 space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                {t.latestBoardTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {hi
                  ? "भर्ती, परिणाम, प्रवेश पत्र, योजनाएं, परीक्षा और सूचनाएं — अलग-अलग कॉलम में ताकि तुरंत मिले"
                  : "Jobs, results, admit cards, schemes, exams & notices arranged in dedicated columns"}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <BoardColumn categoryId="jobs" items={jobs} lang={lang} maxItems={10} />
            <BoardColumn categoryId="results" items={results} lang={lang} maxItems={10} />
            <BoardColumn categoryId="admit-cards" items={admitCards} lang={lang} maxItems={10} />
            <BoardColumn categoryId="schemes" items={schemes} lang={lang} maxItems={10} />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
            <BoardColumn categoryId="exams" items={exams} lang={lang} maxItems={7} />
            <BoardColumn categoryId="notifications" items={notifications} lang={lang} maxItems={7} />
          </div>
        </section>

        {/* 5) VIDEO, NEWS & VERIFIED SOCIAL */}
        <section id="video-social" className="scroll-mt-32 py-8 border-t border-slate-200/80">
          <div className="mb-5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {hi ? "आधिकारिक वीडियो, समाचार-ब्लॉग और सरकारी सोशल हैंडल" : "Official Videos, News & Government Social Handles"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {hi
                ? "PIB की वीडियो ब्रीफ़िंग, Prasar Bharati (News On AIR) समाचार और सरकारी संस्थाओं के सत्यापित X / Instagram / YouTube अकाउंट — सब एक जगह"
                : "PIB video briefings, Prasar Bharati (News On AIR) reports and verified X / Instagram / YouTube accounts of government bodies in one place"}
            </p>
          </div>
          <OfficialSocialVideos lang={lang} />
          <AdSlot className="mt-8" minHeight={90} />
        </section>

        {/* 6) LATEST UPDATES FEED + SIDEBAR */}
        <section id="latest-updates" className="scroll-mt-32 py-8 border-t border-slate-200/80">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_330px] gap-8 items-start">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                    <CalendarClock className="w-5 h-5 text-blue-600" />
                    {t.latestUpdates}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {hi ? "नीचे दी गई श्रेणियों पर क्लिक करके पूरी सूची देखें" : "Open a category below for its complete live list"}
                  </p>
                </div>
                <Link href={`/${lang}/search`} className="text-xs font-semibold text-blue-700 hover:underline flex items-center gap-1 shrink-0">
                  {hi ? "खोज करें" : "Search all"} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <Link
                    key={c.id}
                    href={`/${lang}/${c.slug}`}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full ring-1 ring-inset hover:opacity-90 transition ${c.badgeClass}`}
                  >
                    {catShort(c, lang)}
                    <span className="text-[10px] opacity-75">{getCategoryCount(c.id)}</span>
                  </Link>
                ))}
              </div>

              {latestFeed.map((item, idx) => (
                <div key={item.slug} className="space-y-4">
                  <UpdateCard item={item} lang={lang} />
                  {idx === 3 && <AdSlot minHeight={90} />}
                </div>
              ))}
            </div>

            <aside className="space-y-5 lg:sticky lg:top-32">
              <TrendingCard lang={lang} />
              <AdSlot minHeight={250} />
              <OfficialPortalsCard lang={lang} />
              <TrustCard lang={lang} />
            </aside>
          </div>
        </section>

        {/* 7) OFFICIAL PORTALS DIRECTORY */}
        <section id="portals" className="scroll-mt-32 py-10 border-t border-slate-200/80">
          <div className="bg-slate-50 rounded-3xl border border-slate-200 p-6 sm:p-8">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  {hi ? "प्रमुख सरकारी पोर्टल — सीधे आधिकारिक लिंक" : "Official Government Portals — Direct Verified Links"}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {hi
                    ? "किसी भी आवेदन, कार्ड या स्थिति की जांच के लिए केवल आधिकारिक डोमेन (.gov.in / .nic.in / आधिकारिक संगठन डोमेन) का उपयोग करें। नीचे दिए लिंक नई टैब में आधिकारिक वेबसाइट खोलते हैं।"
                    : "For any application, card or status check, use official domains (.gov.in / .nic.in / official recruiting bodies). Links below open official sites in a new tab."}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {OFFICIAL_PORTAL_LINKS.map((p) => (
                <a
                  key={p.url}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center justify-between gap-2 text-xs font-medium bg-white border border-slate-200 hover:border-emerald-300 hover:text-emerald-700 text-slate-700 px-3.5 py-2.5 rounded-xl transition"
                >
                  <span className="truncate">{lang === "hi" ? p.nameHi : p.name.split(" (")[0]}</span>
                  <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                </a>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-2 text-[11px] text-slate-500">
              <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>
                {hi
                  ? "Opportunity एक स्वतंत्र सूचना पोर्टल है, सरकारी वेबसाइट नहीं। आखिरी निर्णय से पहले मूल आधिकारिक सूचना पढ़ना आवश्यक है।"
                  : "Opportunity is an independent information portal, not a government website. Always read the original official notice before applying."}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
