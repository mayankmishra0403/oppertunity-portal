import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Database, Globe, Layers, RefreshCw, ShieldCheck, ExternalLink, Sparkles } from "lucide-react";
import { CATEGORIES, catDesc, catName } from "@/lib/categories";
import {
  ALL_ITEMS,
  INGEST_META,
  getCategoryCount,
  getItemsByCategory,
} from "@/lib/data";
import { GUIDES, OFFICIAL_PORTAL_LINKS } from "@/lib/guides";
import { SITE_NAME, SITE_URL, formatDateTime, ui } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import type { Lang } from "@/lib/types";
import { CategoryIcon } from "@/components/category-icon";
import { HeroSearch } from "@/components/hero-search";
import { BoardColumn } from "@/components/board-grid";
import { UpdateCard } from "@/components/update-row";
import { AdSlot } from "@/components/ad-slot";
import { TrendingCard, OfficialPortalsCard, TrustCard } from "@/components/sidebar-widgets";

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
  const popularSchemeGuides = GUIDES.filter((g) => g.category === "schemes").slice(0, 6);

  // Point popular links to real, indexable landing pages / evergreen guides (not noindex search URLs)
  const guideLink = (slug: string, fallbackCat: string) => {
    const g = GUIDES.find((x) => x.slug === slug);
    return g ? `/${lang}/${g.category}/${g.slug}` : `/${lang}/${fallbackCat}`;
  };
  const popularHi = [
    { label: "NTA प्रवेश पत्र", href: `/${lang}/admit-cards` },
    { label: "UPSC परिणाम", href: `/${lang}/results` },
    { label: "SBI भर्ती", href: `/${lang}/jobs` },
    { label: "IBPS भर्ती", href: `/${lang}/jobs` },
    { label: "उत्तर कुंजी", href: `/${lang}/exams` },
    { label: "PM किसान योजना", href: guideLink("pm-kisan-samman-nidhi-guide", "schemes") },
  ];
  const popularEn = [
    { label: "NTA Admit Card", href: `/${lang}/admit-cards` },
    { label: "UPSC Result", href: `/${lang}/results` },
    { label: "SBI Jobs", href: `/${lang}/jobs` },
    { label: "IBPS PO", href: `/${lang}/jobs` },
    { label: "Answer Key", href: `/${lang}/exams` },
    { label: "PM Kisan Yojana", href: guideLink("pm-kisan-samman-nidhi-guide", "schemes") },
  ];
  const popular = lang === "hi" ? popularHi : popularEn;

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
        {/* Category tiles */}
        <section className="py-10">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                {t.browseByCategory}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {lang === "hi"
                  ? "हर श्रेणी सीधे सरकारी व संगठनात्मक वेबसाइटों से लाइव ली गई है"
                  : "Every category fetched directly from government and recruiting organization websites"}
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

        <AdSlot className="mb-8" minHeight={90} />

        {/* 4-column Sarkari Board */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              {t.latestBoardTitle}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <BoardColumn categoryId="jobs" items={jobs} lang={lang} maxItems={10} />
            <BoardColumn categoryId="results" items={results} lang={lang} maxItems={10} />
            <BoardColumn categoryId="admit-cards" items={admitCards} lang={lang} maxItems={10} />
            <BoardColumn categoryId="schemes" items={schemes} lang={lang} maxItems={10} />
          </div>
        </section>

        {/* Exams + Notifications */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-12">
          <BoardColumn categoryId="exams" items={exams} lang={lang} maxItems={7} />
          <BoardColumn categoryId="notifications" items={notifications} lang={lang} maxItems={7} />
        </section>

        {/* Main feed + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_330px] gap-8 items-start">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                {t.latestUpdates}
              </h2>
              <Link href={`/${lang}/jobs`} className="text-xs font-semibold text-blue-700 hover:underline flex items-center gap-1">
                {t.viewAll} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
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

        {/* Scheme Guides strip */}
        <section className="mt-14 bg-gradient-to-br from-indigo-50 via-white to-purple-50 rounded-3xl border border-indigo-100 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                {lang === "hi" ? "भारत सरकार की प्रमुख योजनाएं" : "Popular Government Schemes"}
              </span>
              <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900">{t.guidesSection}</h2>
              <p className="text-sm text-slate-600 mt-1">{t.guidesSub}</p>
            </div>
            <Link
              href={`/${lang}/schemes`}
              className="text-xs font-semibold text-indigo-700 hover:underline flex items-center gap-1 shrink-0"
            >
              {t.viewAll} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {popularSchemeGuides.map((g) => (
              <Link
                key={g.slug}
                href={`/${lang}/schemes/${g.slug}`}
                className="bg-white rounded-2xl p-5 border border-indigo-100 hover:border-indigo-300 hover:shadow-md transition flex flex-col group"
              >
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {g.organization}
                </span>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-700 leading-snug">
                  {lang === "hi" ? g.titleHi : g.titleEn}
                </h3>
                <p className="mt-2 text-xs text-slate-500 line-clamp-3 leading-relaxed">
                  {lang === "hi" ? g.summaryHi : g.summaryEn}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                  {lang === "hi" ? "पूरी जानकारी पढ़ें" : "Read official guide"} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>

          {/* Official directory links */}
          <div className="mt-8 pt-6 border-t border-indigo-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              {lang === "hi" ? "प्रमुख सरकारी पोर्टल — सीधे आधिकारिक लिंक" : "Official Government Portals — Direct Links"}
            </h3>
            <div className="flex flex-wrap gap-2">
              {OFFICIAL_PORTAL_LINKS.map((p) => (
                <a
                  key={p.url}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center gap-1.5 text-xs font-medium bg-white border border-slate-200 hover:border-emerald-300 hover:text-emerald-700 text-slate-700 px-3 py-1.5 rounded-lg transition"
                >
                  {lang === "hi" ? p.nameHi : p.name.split(" (")[0]} <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
