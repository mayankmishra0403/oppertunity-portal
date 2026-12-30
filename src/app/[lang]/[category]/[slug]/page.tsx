import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ExternalLink,
  FileDown,
  Calendar,
  Clock,
  Building2,
  ShieldCheck,
  Database,
  CheckCircle2,
  Info,
  ArrowLeft,
  ArrowRight,
  ListChecks,
  FileText,
  Users,
  BookOpenCheck,
} from "lucide-react";
import { CATEGORIES, getCategoryBySlug, catName, catShort, catKeywords } from "@/lib/categories";
import { ALL_ITEMS, INGEST_META, buildFaqs, getItemBySlug, getItemsByCategory, getRelatedItems } from "@/lib/data";
import { buildDetailContent } from "@/lib/detail-content";
import { getItemTags, getRelatedHubsForItem, getTagIndex, slugifyTag } from "@/lib/keywords";
import { SITE_NAME, SITE_URL, formatDate, formatDateTime, ui } from "@/lib/i18n";
import {
  LOGO_PNG_URL,
  buildPageMetadata,
  cleanItemTitle,
  cleanWordTruncate,
  itemMetaDescription,
  jobPostingLd,
  toIsoWithTz,
} from "@/lib/seo";
import type { Lang, UpdateItem } from "@/lib/types";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { StatusBadge, CompactUpdateRow } from "@/components/update-row";
import { CategoryIcon } from "@/components/category-icon";
import { AdSlot } from "@/components/ad-slot";
import { OfficialPortalsCard } from "@/components/sidebar-widgets";

export function generateStaticParams(): { category: string; slug: string }[] {
  return ALL_ITEMS.map((item) => ({ category: item.category, slug: item.slug }));
}

function hostOf(url?: string): string {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function cleanDisplayTitle(item: UpdateItem, lang: Lang): string {
  return cleanItemTitle(item, lang);
}

function SectionHeader({
  num,
  title,
  subtitle,
  id,
  icon,
}: {
  num: string;
  title: string;
  subtitle?: string;
  id?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div id={id} className="scroll-mt-36 mb-4">
      <div className="flex items-start gap-3">
        <span className="w-8 h-8 rounded-xl bg-blue-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
          {num}
        </span>
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight flex items-center gap-2 flex-wrap">
            {title}
            {icon}
          </h2>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{subtitle}</p>}
        </div>
      </div>
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; category: string; slug: string }>;
}): Promise<Metadata> {
  const { lang: raw, category, slug } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";
  const item = getItemBySlug(category, slug);
  if (!item) return {};

  const title = cleanWordTruncate(cleanItemTitle(item, lang), 95, false);
  const description = itemMetaDescription(item, lang);
  const primaryCat = getCategoryBySlug(item.category);

  const kwSet = new Set<string>();
  const rawKeywords = [
    cleanItemTitle(item, "en"),
    item.organization,
    ...getItemTags(item).slice(0, 10),
    ...getRelatedHubsForItem(item, ALL_ITEMS, 6).flatMap((h) => [h.shortEn, h.shortHi]),
    ...(primaryCat ? catKeywords(primaryCat) : []),
    item.originalTitle,
    lang === "hi" ? item.titleHi : item.titleEn,
    `${item.organization} ${new Date().getFullYear()}`,
  ];
  for (const k of rawKeywords) {
    const v = String(k || "").replace(/\s+/g, " ").trim();
    if (v && v.length >= 2 && v.length <= 90) kwSet.add(v);
    if (kwSet.size >= 32) break;
  }

  return buildPageMetadata({
    lang,
    suffix: `/${item.category}/${item.slug}`,
    title,
    description,
    keywords: Array.from(kwSet),
    ogType: "article",
    publishedTime: toIsoWithTz(item.publishedAt),
    modifiedTime: toIsoWithTz(item.fetchedAt || INGEST_META.lastRunAt) || toIsoWithTz(item.publishedAt),
    ...(primaryCat ? { section: catName(primaryCat, lang) } : {}),
  });
}

export default async function DetailPage({
  params,
}: {
  params: Promise<{ lang: string; category: string; slug: string }>;
}) {
  const { lang: raw, category, slug } = await params;
  if (raw !== "en" && raw !== "hi") notFound();
  const lang: Lang = raw;
  const hi = lang === "hi";
  const cat = getCategoryBySlug(category);
  if (!cat) notFound();

  const item = getItemBySlug(category, slug);
  if (!item) notFound();

  const t = ui(lang);
  const content = buildDetailContent(item, lang);
  const primaryCatUrl = `/${lang}/${item.category}/${item.slug}`;
  const title = cleanDisplayTitle(item, lang);
  const summary = lang === "hi" ? item.summaryHi || item.summaryEn : item.summaryEn || item.summaryHi;
  const excerpt =
    lang === "hi" ? item.excerptHi || item.excerptEn : item.excerptEn || item.excerptHi;
  const excerptLangIsHindi = Boolean(
    lang === "hi" ? item.excerptHi : item.excerptEn
  ) || (lang === "en" ? Boolean(item.excerptHi && !item.excerptEn) : Boolean(item.excerptEn && !item.excerptHi));

  // Collect unique official action links
  const links: { label: string; url: string; kind: "apply" | "pdf" | "site" }[] = [];
  const seen = new Set<string>();
  if (item.applyUrl && !seen.has(item.applyUrl)) {
    seen.add(item.applyUrl);
    links.push({ label: t.applyOnline, url: item.applyUrl, kind: "apply" });
  }
  if (item.noticeUrl && !seen.has(item.noticeUrl)) {
    seen.add(item.noticeUrl);
    links.push({ label: t.downloadNotice, url: item.noticeUrl, kind: "pdf" });
  }
  if (item.sourceUrl && !seen.has(item.sourceUrl)) {
    seen.add(item.sourceUrl);
    links.push({ label: item.isPdf ? t.downloadNotice : t.visitOfficial, url: item.sourceUrl, kind: item.isPdf ? "pdf" : "site" });
  }

  const extraResources = (item.resourceLinks || []).filter((r) => r.url && !seen.has(r.url));
  const related = getRelatedItems(item, 8);
  const faqs = buildFaqs(item, hostOf(item.sourceUrl) || "official portal");
  const canonicalUrl = `${SITE_URL}${primaryCatUrl}`;

  // Adjacent items in the same primary category for internal link graph & user flow
  const siblings = getItemsByCategory(item.category, { includeGuides: true });
  const siblingIdx = siblings.findIndex((s) => s.slug === item.slug && s.category === item.category);
  const prevItem = siblingIdx > 0 ? siblings[siblingIdx - 1] : undefined;
  const nextItem = siblingIdx >= 0 && siblingIdx < siblings.length - 1 ? siblings[siblingIdx + 1] : undefined;

  const datePublished = toIsoWithTz(item.publishedAt);
  const syncTime = item.fetchedAt || INGEST_META.lastRunAt;
  const stageTable = item.stageTable;
  const dateModified = toIsoWithTz(item.fetchedAt || INGEST_META.lastRunAt) || datePublished;

  const articleLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${canonicalUrl}#article`,
    headline: cleanWordTruncate(title, 110, false),
    description: cleanWordTruncate(summary || item.originalTitle, 200, true),
    image: [
      `${SITE_URL}/og-image.png`,
      `${SITE_URL}/og-image-4x3.png`,
      `${SITE_URL}/og-image-1x1.png`,
    ],
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
    author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: LOGO_PNG_URL, width: 512, height: 512 },
    },
    isPartOf: { "@id": `${SITE_URL}/#website` },
    isBasedOn: item.sourceUrl,
    about: { "@type": "Organization", name: item.organization },
    isAccessibleForFree: true,
  };
  if (datePublished) articleLd.datePublished = datePublished;
  if (dateModified) articleLd.dateModified = dateModified;

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: lang === "hi" ? f.qHi : f.qEn,
      acceptedAnswer: {
        "@type": "Answer",
        text: lang === "hi" ? f.aHi : f.aEn,
      },
    })),
  };

  const jobLd = jobPostingLd(item, lang, canonicalUrl);
  const isSrItem = item.feedId === "sarkariresult-api" || item.sourceName === "Sarkari Result";

  const body = lang === "hi" ? item.bodyHi || item.bodyEn : item.bodyEn || item.bodyHi;

  const processTitleMap: Record<string, string> = hi
    ? {
        jobs: "आवेदन प्रक्रिया — कैसे आवेदन करें",
        results: "परिणाम देखने की प्रक्रिया",
        "admit-cards": "प्रवेश पत्र डाउनलोड करने की प्रक्रिया",
        schemes: "आवेदन और लाभ प्राप्त करने की प्रक्रिया",
        exams: "परीक्षा / सुधार संबंधी प्रक्रिया",
        notifications: "कार्रवाई और जानकारी प्राप्त करने की प्रक्रिया",
      }
    : {
        jobs: "Application Process — How to Apply",
        results: "How to Check Result & Download Scorecard",
        "admit-cards": "How to Download Admit Card",
        schemes: "How to Apply & Avail Scheme Benefits",
        exams: "Exam & Correction Procedure",
        notifications: "Procedure & Action Steps",
      };

  const officialFallbackUrl = item.noticeUrl || item.sourceUrl || item.applyUrl;
  const bodyParagraphsIsCrossLang = content.officialBodyParagraphs.length > 0 && (hi ? !item.officialBodyHi?.length : !item.officialBodyEn?.length);
  const hasOfficialExcerpts = Boolean((excerpt && !item.isGuide) || content.overviewExtra.length > 0);
  const pdfDateLines = (item.pdfFacts?.dates || []).slice(0, 5);

  const tocItems = [
    { href: "#overview", label: hi ? "विवरण" : "Overview" },
    ...(hasOfficialExcerpts ? [{ href: "#official-excerpts", label: hi ? "मूल अंश" : "Excerpts" }] : []),
    { href: "#eligibility", label: hi ? "पात्रता" : "Eligibility" },
    { href: "#documents", label: hi ? "दस्तावेज़" : "Documents" },
    { href: "#process", label: hi ? "प्रक्रिया" : "Process" },
    { href: "#dates-fee", label: hi ? "तिथियां व शुल्क" : "Dates & Fee" },
    { href: "#stages", label: hi ? "चरण" : "Stages" },
    { href: "#faq", label: hi ? "सवाल-जवाब" : "FAQ" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 pb-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
      {jobLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jobLd).replace(/</g, "\\u003c") }} />
      )}

      <Breadcrumbs
        lang={lang}
        items={[
          { label: catName(cat, lang), href: `/${lang}/${cat.slug}` },
          { label: cleanWordTruncate(title, 110, false), href: primaryCatUrl },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_330px] gap-8 items-start">
        <div className="min-w-0 space-y-6">
          <article className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className={`h-1.5 bg-gradient-to-r ${cat.accentBg}`} />
            <div className="p-5 sm:p-8">
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Link
                  href={`/${lang}/${item.category}`}
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ring-1 ring-inset inline-flex items-center gap-1.5 ${cat.badgeClass}`}
                >
                  <CategoryIcon name={cat.icon} className="w-3.5 h-3.5" />
                  {catShort(cat, lang)}
                </Link>
                <StatusBadge item={item} lang={lang} />
                {item.isGuide && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-full">
                    <BookOpenCheck className="w-3.5 h-3.5" />
                    {hi ? "शोध-आधारित योजना गाइड" : "Researched Scheme Guide"}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full">
                  <Database className="w-3.5 h-3.5" />
                  {t.sourceLabel}: {isSrItem ? "Sarkari Result" : hostOf(item.sourceUrl)}
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl lg:text-[28px] font-extrabold text-slate-900 leading-snug tracking-tight">
                {title}
              </h1>

              {/* Meta strip */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 border border-slate-100 rounded-2xl p-4">
                <div className="flex items-start gap-2">
                  <Building2 className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-slate-500">{t.sourceLabel}</div>
                    <div className="font-semibold text-slate-800 mt-0.5">{item.organization}</div>
                  </div>
                </div>
                {item.publishedAt && (
                  <div className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-slate-500">{t.publishedOn}</div>
                      <div className="font-semibold text-slate-800 mt-0.5">{formatDate(item.publishedAt, lang)}</div>
                    </div>
                  </div>
                )}
                {item.lastDate && (
                  <div className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-slate-500">{t.lastDate}</div>
                      <div className="font-bold text-amber-700 mt-0.5">{item.lastDate}</div>
                    </div>
                  </div>
                )}
                {item.examDate && item.examDate !== "NA" && (
                  <div className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-slate-500">{t.examDate}</div>
                      <div className="font-semibold text-slate-800 mt-0.5">{item.examDate}</div>
                    </div>
                  </div>
                )}
                {(item.sourceUrl || syncTime) && (
                  <div className="flex items-start gap-2 sm:col-span-2 pt-2 border-t border-slate-200/70 text-[11px] text-slate-500">
                    <Database className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <span>
                      {item.sourceUrl && (
                        <>
                          {hi ? "मूल स्रोत लिंक:" : "Source link:"}{" "}
                          <a
                            href={item.sourceUrl}
                            target="_blank"
                            rel="nofollow noopener noreferrer"
                            className="font-semibold text-blue-700 underline break-all"
                          >
                            {item.sourceUrl}
                          </a>
                          {syncTime ? " • " : ""}
                        </>
                      )}
                      {syncTime && (
                        <>
                          {hi ? "अंतिम सिंक" : "Last sync"}: {formatDateTime(syncTime, lang)}
                        </>
                      )}
                    </span>
                  </div>
                )}
              </div>

              {/* Important Links — prominent, clearly labelled with exact target domains */}
              {links.length > 0 && (
                <section className="mt-6 rounded-2xl border-2 border-emerald-200 bg-emerald-50/40 p-5">
                  <h2 className="text-sm font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-2 mb-4">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    {t.importantLinks}
                  </h2>
                  <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
                    {links.map((l) => (
                      <a
                        key={l.url}
                        href={l.url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className={`flex-1 min-w-[220px] rounded-xl px-4 py-3.5 font-semibold text-sm shadow-sm transition flex items-center justify-between gap-3 ${
                          l.kind === "apply"
                            ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                            : l.kind === "pdf"
                              ? "bg-blue-700 hover:bg-blue-800 text-white"
                              : "bg-white hover:bg-slate-50 text-slate-900 border border-slate-200"
                        }`}
                      >
                        <span className="min-w-0">
                          <span className="block">{l.label}</span>
                          <span className={`block text-[11px] font-mono font-normal mt-0.5 break-all ${l.kind === "site" ? "text-slate-500" : "text-white/85"}`}>
                            {hostOf(l.url)}
                          </span>
                        </span>
                        {l.kind === "pdf" ? (
                          <FileDown className="w-5 h-5 shrink-0" />
                        ) : (
                          <ExternalLink className="w-4 h-4 shrink-0" />
                        )}
                      </a>
                    ))}
                  </div>
                  <p className="mt-3 text-[11px] text-emerald-800/80 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 shrink-0" />
                    {t.officialLinkSafe}
                  </p>
                </section>
              )}

              {/* SarkariResult.com reference listing link (shown separately from apply/download links) */}
              {item.referenceUrl && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-600">
                    {hi ? "संदर्भ सूची (Reference Listing):" : "Reference listing:"}{" "}
                    <strong className="text-slate-900">{item.referenceName || "SarkariResult.com"}</strong>
                  </span>
                  <a
                    href={item.referenceUrl}
                    target="_blank"
                    rel="nofollow noopener noreferrer"
                    className="font-semibold text-blue-700 hover:underline inline-flex items-center gap-1.5"
                  >
                    {hi ? "Sarkari Result स्रोत पेज खोलें" : "Open SarkariResult.com listing"}
                    <span className="font-mono font-normal text-[11px] text-slate-500">({hostOf(item.referenceUrl)})</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}

              {/* Additional source links & documents */}
              {extraResources.length > 0 && (
                <section className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-blue-600" />
                    {hi ? "अतिरिक्त स्रोत लिंक और दस्तावेज़" : "Additional Source Links & Documents"}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {extraResources.map((r) => (
                      <a
                        key={r.url}
                        href={r.url}
                        target="_blank"
                        rel="nofollow noopener noreferrer"
                        className="group rounded-xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-sm p-3 transition flex items-start justify-between gap-2"
                      >
                        <span className="min-w-0">
                          <span className="block text-xs font-bold text-slate-800 group-hover:text-blue-700 leading-snug">
                            {isSrItem ? r.labelEn : hi ? r.labelHi : r.labelEn}
                          </span>
                          <span className="block text-[10px] font-mono text-slate-500 mt-1 break-all">{hostOf(r.url)}</span>
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0 mt-0.5" />
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {/* Original title box when different from displayed heading */}
              {item.originalTitle !== title && (
                <div className="mt-5 rounded-xl bg-slate-50 border border-slate-200 px-4 py-3">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1">
                    {t.showOriginal}
                  </div>
                  <p className="text-sm font-medium text-slate-800 leading-snug">{item.originalTitle}</p>
                </div>
              )}

              {/* Quick Facts */}
              {item.importantInfo && item.importantInfo.length > 0 && (
                <section className="mt-6">
                  <h2 className="text-base font-bold text-slate-900 mb-3">{t.importantInfo}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {item.importantInfo.map((kv, idx) => (
                      <div key={idx} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                        <div className="text-xs text-slate-500 font-medium">{hi ? kv.labelHi : kv.labelEn}</div>
                        <div className="text-sm font-bold text-slate-900 mt-1 break-words">{kv.value}</div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* In-page jump chips for connected sections */}
              <nav aria-label={hi ? "इस पेज के अनुभाग" : "Sections on this page"} className="mt-7 pt-5 border-t border-slate-200/80 flex flex-wrap gap-1.5">
                {tocItems.map((tc) => (
                  <a
                    key={tc.href}
                    href={tc.href}
                    className="text-[11px] font-semibold bg-slate-50 hover:bg-blue-50 hover:text-blue-700 text-slate-600 border border-slate-200 hover:border-blue-200 px-2.5 py-1 rounded-lg transition"
                  >
                    {tc.label}
                  </a>
                ))}
              </nav>

              {/* 01 — Overview */}
              <section className="mt-8 pt-2">
                <SectionHeader
                  num="01"
                  id="overview"
                  title={hi ? "पूरा विवरण और सारांश (Overview)" : "Complete Overview & Summary"}
                  icon={<FileText className="w-4 h-4 text-slate-400" />}
                />
                <div className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                  {summary && <p className="font-medium text-slate-800">{summary}</p>}
                </div>
                {stageTable && (
                  <div className="my-5 rounded-xl border border-slate-200 bg-white overflow-hidden">
                    <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        {hi ? stageTable.titleHi : stageTable.titleEn}
                      </h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[660px]">
                        <thead>
                          <tr className="bg-slate-100/80 text-slate-800">
                            {(hi ? stageTable.headersHi : stageTable.headersEn).map((h, i) => (
                              <th
                                key={i}
                                scope="col"
                                className={`px-3 py-2.5 font-bold border-b border-slate-200 ${
                                  i >= 3 ? "text-right whitespace-nowrap" : ""
                                }`}
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {(hi ? stageTable.rowsHi : stageTable.rowsEn).map((row, ri) => (
                            <tr key={ri} className={ri % 2 === 1 ? "bg-slate-50/60" : "bg-white"}>
                              {row.map((cell, ci) => (
                                <td
                                  key={ci}
                                  className={`px-3 py-2.5 align-top border-b border-slate-100 ${
                                    ci === 0
                                      ? "font-semibold text-slate-900 whitespace-nowrap"
                                      : ci >= 3
                                        ? `${ci === 3 ? "font-bold text-emerald-800" : "text-slate-500"} text-right whitespace-nowrap tabular-nums`
                                        : "text-slate-700"
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                        {(hi ? stageTable.footerHi : stageTable.footerEn) && (
                          <tfoot>
                            <tr className="bg-emerald-50/80">
                              <td
                                colSpan={stageTable.headersHi.length}
                                className="px-3 py-2.5 text-xs sm:text-sm font-bold text-emerald-900 border-t border-emerald-200"
                              >
                                {hi ? stageTable.footerHi : stageTable.footerEn}
                              </td>
                            </tr>
                          </tfoot>
                        )}
                      </table>
                    </div>
                    {(hi ? stageTable.noteHi : stageTable.noteEn) && (
                      <p className="px-4 py-2.5 text-[11px] sm:text-xs text-slate-500 leading-relaxed bg-white border-t border-slate-100">
                        {hi ? stageTable.noteHi : stageTable.noteEn}
                      </p>
                    )}
                  </div>
                )}
                <div className="space-y-3 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                  {body && body.map((p, idx) => <p key={`b-${idx}`}>{p}</p>)}
                  <p className="text-slate-600">{content.overviewContext}</p>
                </div>

                {content.officialBodyParagraphs.length > 0 && (
                  <div className="mt-5 rounded-2xl bg-blue-50/40 border border-blue-100 p-4 sm:p-5">
                    {content.officialBodyNote && (
                      <div className="text-xs font-semibold text-blue-900 mb-3 flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                        {content.officialBodyNote}
                      </div>
                    )}
                    <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
                      {content.officialBodyParagraphs.map((p, idx) => (
                        <p key={`ob-${idx}`}>{p}</p>
                      ))}
                    </div>
                    {bodyParagraphsIsCrossLang && (
                      <p className="mt-3 text-xs text-slate-500">{t.crossLangNoteHi}</p>
                    )}
                    {item.sourceUrl && (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                      >
                        {hi ? `मूल स्रोत पढ़ें (${hostOf(item.sourceUrl)})` : `Read original source (${hostOf(item.sourceUrl)})`} <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </section>

              {/* 02 — Official excerpts / PDF verbatim overview lines */}
              {hasOfficialExcerpts && (
                <section className="mt-8 pt-6 border-t border-slate-100">
                  <SectionHeader
                    num="02"
                    id="official-excerpts"
                    title={hi ? "मूल सूचना के अंश (Excerpts)" : "Source Notice Excerpts"}
                    subtitle={hi ? "ये पंक्तियाँ स्रोत विज्ञप्ति/PDF या सूचना तालिका से ली गई हैं — भाषा-रूप मूल स्रोत जैसा है।" : "Taken directly from the source release, PDF or information table in its original language."}
                  />
                  <div className="space-y-4">
                    {excerpt && !item.isGuide && (
                      <div>
                        <blockquote className="rounded-2xl bg-slate-50 border-l-4 border-blue-600 p-4 sm:p-5 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                          {excerpt}
                        </blockquote>
                        {!excerptLangIsHindi && hi && <p className="mt-2 text-xs text-slate-500">{t.crossLangNoteHi}</p>}
                      </div>
                    )}
                    {content.overviewExtra.length > 0 && (
                      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                        <div className="text-xs font-bold text-slate-700 mb-2.5">
                          {item.pdfFacts?.overview?.length
                            ? hi
                              ? "PDF से निकाली गई मुख्य पंक्तियाँ (मूल भाषा में)"
                              : "Key Lines Extracted from PDF (verbatim)"
                            : hi
                              ? "स्रोत सूचना से निकाली गई मुख्य पंक्तियाँ"
                              : "Key Lines from Source Listing (verbatim)"}
                        </div>
                        <ul className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
                          {content.overviewExtra.map((line, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{line}</span>
                            </li>
                          ))}
                        </ul>
                        {hi && <p className="mt-2 text-[11px] text-slate-500">{t.crossLangNoteHi}</p>}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* 03 — Eligibility */}
              <section className="mt-8 pt-6 border-t border-slate-100">
                <SectionHeader
                  num={hasOfficialExcerpts ? "03" : "02"}
                  id="eligibility"
                  title={hi ? "पात्रता और योग्यता (Eligibility Criteria)" : "Eligibility Criteria"}
                  icon={<Users className="w-4 h-4 text-slate-400" />}
                />
                <div className="space-y-4">
                  {/* Official facts */}
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/35 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-bold text-emerald-900 uppercase tracking-wide flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        {hi ? "आधिकारिक / PDF आधारित तथ्य" : "Official / PDF-Based Facts"}
                      </span>
                      <span className="text-[11px] font-medium text-emerald-700">✓ {content.eligibilityOfficialSource}</span>
                    </div>
                    {content.eligibilityOfficial.length > 0 ? (
                      <ul className="space-y-2.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
                        {content.eligibilityOfficial.map((line, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        <p>
                          {hi
                            ? "इस नोटिस की सटीक शैक्षणिक योग्यता, आयु सीमा, आयु छूट और श्रेणी नियम मूल आधिकारिक विज्ञप्ति / PDF में निर्धारित हैं। कृपया आवेदन से पहले मूल PDF अवश्य पढ़ें — हम बिना PDF पुष्टि के कोई अंक या आयु सीमा नहीं बताते।"
                            : "Exact educational qualification, age limits, age relaxation and category rules for this specific notice are defined in the original official notification / PDF. Please read the source PDF before applying — we never guess cut-offs or age limits."}
                        </p>
                        {officialFallbackUrl && (
                          <a
                            href={officialFallbackUrl}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
                          >
                            <FileDown className="w-3.5 h-3.5" />
                            {hi ? `मूल नोटिस/PDF खोलें (${hostOf(officialFallbackUrl)})` : `Open Original Notice/PDF (${hostOf(officialFallbackUrl)})`}
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* General guidance — clearly separated */}
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 text-slate-500" />
                        {hi ? "सामान्य मार्गदर्शन (General Guidance)" : "General Guidance (How Eligibility Works)"}
                      </span>
                      <span className="text-[10px] font-semibold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                        {hi ? "आधिकारिक शर्त का स्थान नहीं लेता" : "Not a substitute for official rules"}
                      </span>
                    </div>
                    <ul className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {content.eligibilityGeneral.map((line, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-2 shrink-0" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-[11px] text-slate-500 leading-relaxed">{content.eligibilityGeneralNote}</p>
                  </div>
                </div>
              </section>

              {/* 04 — Documents */}
              <section className="mt-8 pt-6 border-t border-slate-100">
                <SectionHeader
                  num={hasOfficialExcerpts ? "04" : "03"}
                  id="documents"
                  title={hi ? "आवश्यक दस्तावेज़ (Documents Needed)" : "Documents Needed"}
                  icon={<FileText className="w-4 h-4 text-slate-400" />}
                />
                <div className="space-y-4">
                  {content.documentsOfficial.length > 0 && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/35 p-4 sm:p-5">
                      <div className="text-xs font-bold text-emerald-900 uppercase tracking-wide flex items-center gap-1.5 mb-3">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        {hi
                          ? item.isGuide
                            ? "आधिकारिक पोर्टल / नियमों के अनुसार दस्तावेज़ व जानकारी"
                            : "आधिकारिक PDF में उल्लिखित दस्तावेज़ (मूल पंक्तियाँ)"
                          : item.isGuide
                            ? "Documents Listed for Official Portal / Rules"
                            : "Documents Mentioned in the Official PDF (verbatim)"}
                      </div>
                      <ul className="space-y-2.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
                        {content.documentsOfficial.map((line, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                      {content.documentsOfficialNote && (
                        <p className="mt-3 text-[11px] text-slate-500">{content.documentsOfficialNote}</p>
                      )}
                    </div>
                  )}

                  <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                        <ListChecks className="w-3.5 h-3.5 text-blue-600" />
                        {hi ? "सामान्य दस्तावेज़ चेकलिस्ट" : "General Preparation Checklist"}
                      </span>
                      <span className="text-[10px] font-semibold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                        {hi ? "सामान्य मार्गदर्शन" : "General Guidance"}
                      </span>
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {content.documentsGeneral.map((line, i) => (
                        <li key={i} className="flex items-start gap-2 rounded-xl bg-white border border-slate-100 p-3">
                          <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-[11px] text-slate-500 leading-relaxed">{content.documentsGeneralNote}</p>
                  </div>
                </div>
              </section>

              {/* 05 — Process */}
              <section className="mt-8 pt-6 border-t border-slate-100">
                <SectionHeader
                  num={hasOfficialExcerpts ? "05" : "04"}
                  id="process"
                  title={processTitleMap[item.category] || (hi ? "प्रक्रिया" : "Process")}
                  subtitle={
                    content.processIsGeneral
                      ? hi
                        ? "नीचे सामान्य क्रम-वार प्रक्रिया दी गई है — सटीक बटन और शुल्क के लिए ऊपर दिए गए स्रोत लिंक और नोटिस खोलें।"
                        : "Steps below are standard general guidance — use the source links above and the notice for exact buttons and fees."
                      : hi
                        ? "ये चरण संबंधित पोर्टल या स्रोत पेज पर प्रकाशित प्रक्रिया के अनुसार हैं।"
                        : "These steps follow the workflow published on the concerned portal or source page."
                  }
                />

                <div className="space-y-4">
                  <div className="flex items-center justify-end">
                    {content.processIsGeneral ? (
                      <span className="text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full">
                        {hi ? "सामान्य मार्गदर्शन क्रम" : "General Step-by-Step Guidance"}
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full">
                        {hi ? "पोर्टल / नोटिस-आधारित क्रम" : "Portal / Notice-Based Steps"}
                      </span>
                    )}
                  </div>

                  <ol className="space-y-2.5">
                    {content.processSteps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-3 rounded-2xl bg-white border border-slate-200 p-3.5 sm:p-4 text-xs sm:text-sm text-slate-800 shadow-2xs">
                        <span className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed pt-0.5">{step}</span>
                      </li>
                    ))}
                  </ol>

                  {content.processNotes.length > 0 && (
                    <div className="rounded-2xl bg-amber-50/50 border border-amber-200/80 p-4 space-y-1.5 text-xs text-amber-900 leading-relaxed">
                      {content.processNotes.map((n, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <Info className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <span>{n}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {content.pdfProcessAndHelp.map((blk, idx) => (
                    <div key={idx} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                      <div className="text-xs font-bold text-slate-800 mb-3">{blk.title}</div>
                      <ul className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {blk.items.map((line, j) => (
                          <li key={j} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-1" />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                      {hi && <p className="mt-2.5 text-[11px] text-slate-500">{t.crossLangNoteHi}</p>}
                    </div>
                  ))}

                  {/* Plain text official domain references — clearly separate from ads */}
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-[11px] text-slate-500 space-y-1 break-all">
                    <div className="font-semibold text-slate-600 not-italic">
                      {hi ? "आधिकारिक डोमेन संदर्भ (Plain Text):" : "Official domain references (plain text):"}
                    </div>
                    {item.sourceUrl && (
                      <div>
                        <span>{hi ? "मूल स्रोत:" : "Primary source:"} </span>
                        <span className="font-mono text-slate-700">{item.sourceUrl}</span>
                      </div>
                    )}
                    {item.applyUrl && (
                      <div>
                        <span>{hi ? "आवेदन पोर्टल:" : "Application portal:"} </span>
                        <span className="font-mono text-slate-700">{item.applyUrl}</span>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* 06 — Dates & Fee */}
              <section className="mt-8 pt-6 border-t border-slate-100">
                <SectionHeader
                  num={hasOfficialExcerpts ? "06" : "05"}
                  id="dates-fee"
                  title={hi ? "महत्वपूर्ण तिथियां और आवेदन शुल्क" : "Important Dates & Application Fee"}
                  icon={<Calendar className="w-4 h-4 text-slate-400" />}
                />
                <div className="space-y-4">
                  {content.datesRows.length > 0 ? (
                    <div className="overflow-hidden rounded-2xl border border-slate-200">
                      <table className="w-full text-xs sm:text-sm text-left border-collapse">
                        <thead className="bg-slate-50 text-slate-600 text-[11px] uppercase tracking-wide">
                          <tr>
                            <th className="px-4 py-2.5 font-bold">{hi ? "तिथि का प्रकार" : "Event / Date Type"}</th>
                            <th className="px-4 py-2.5 font-bold">{hi ? "तिथि / समय" : "Date / Details"}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {content.datesRows.map((r, i) => (
                            <tr key={i} className={r.highlight === "red" ? "bg-red-50/40" : r.highlight === "amber" ? "bg-amber-50/40" : "bg-white"}>
                              <td className="px-4 py-3 font-semibold text-slate-700">{r.label}</td>
                              <td className="px-4 py-3">
                                <span
                                  className={`font-bold ${
                                    r.highlight === "red"
                                      ? "text-red-700"
                                      : r.highlight === "amber"
                                        ? "text-amber-700"
                                        : "text-slate-900"
                                  }`}
                                >
                                  {r.value}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs sm:text-sm text-slate-600">
                      {hi
                        ? "इस सूचना में कोई अलग से निर्धारित अंतिम तिथि प्रकाशित नहीं हुई है या यह जानकारी-सूचना है। मूल विज्ञप्ति में उल्लिखित तिथि ही मान्य है।"
                        : "No separate closing date has been published for this notice or it is an informational release. Dates stated in the original document are final."}
                    </div>
                  )}

                  {pdfDateLines.length > 0 && (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div className="text-xs font-bold text-slate-800 mb-2.5">
                        {hi ? "PDF में उल्लिखित तिथियों के मूल वाक्य" : "Schedule Sentences from Official PDF (verbatim)"}
                      </div>
                      <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                        {pdfDateLines.map((l, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                            <span>{l}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                    <div className="text-xs font-bold text-slate-800 uppercase tracking-wide mb-2.5 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      {hi ? "शुल्क (Application Fee / Charges)" : "Fee Details (Application Fee / Charges)"}
                    </div>
                    {content.feeLines.length > 0 ? (
                      <ul className="space-y-2 text-xs sm:text-sm text-slate-800 leading-relaxed">
                        {content.feeLines.map((f, i) => (
                          <li key={i} className="rounded-xl bg-emerald-50/50 border border-emerald-100 px-3.5 py-2.5 font-medium">
                            {f}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {hi
                          ? "इस सूचना के लिए शुल्क का सटीक विवरण (पद व श्रेणी अनुसार) ऊपर दिए मूल आधिकारिक नोटिस/PDF में दिया गया है। जब तक मूल नोटिस में पुष्टि न हो, किसी को शुल्क न भरें।"
                          : "Exact fee amounts by post/category are specified in the original official notice/PDF linked above. Never pay any fee unless it is confirmed on the official portal."}
                      </p>
                    )}
                  </div>

                  {syncTime && (
                    <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                      <Database className="w-3 h-3 text-slate-400 shrink-0" />
                      {hi
                        ? `नोट: ${formatDateTime(syncTime, lang)} स्रोत की अंतिम जांच (last sync check) का समय है — विज्ञप्ति की मूल जारी तिथि ऊपर Published Date में देखें।`
                        : `Note: ${formatDateTime(syncTime, lang)} is the last source sync-check time — see Published Date above for the notice release date.`}
                    </p>
                  )}
                </div>
              </section>

              {/* 07 — Stages flow */}
              <section className="mt-8 pt-6 border-t border-slate-100">
                <SectionHeader
                  num={hasOfficialExcerpts ? "07" : "06"}
                  id="stages"
                  title={hi ? "पूरी प्रक्रिया के चरण (Stages Flow)" : "Stages Overview"}
                  subtitle={hi ? "शुरुआत से अंत तक कैसे काम बढ़ता है — एक नज़र में" : "How the end-to-end workflow progresses at a glance"}
                />
                <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/40 border border-slate-200 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    {content.stagesFlow.map((st, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 shadow-2xs px-3 py-2 text-xs font-bold text-slate-800">
                          <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 text-[10px] flex items-center justify-center font-extrabold">{idx + 1}</span>
                          {st}
                        </span>
                        {idx < content.stagesFlow.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-[11px] text-slate-500 leading-relaxed">{content.stagesNote}</p>
                </div>
              </section>

              {/* Ad placement safely away from action buttons */}
              <div className="mt-10 pt-8 border-t border-slate-100">
                <AdSlot minHeight={100} />
              </div>

              {/* FAQ — rendered from the exact same `faqs` array used in FAQPage JSON-LD */}
              {faqs.length > 0 && (
                <section id="faq" className="mt-8 scroll-mt-36">
                  <h2 className="text-lg font-bold text-slate-900 mb-4">{t.faq}</h2>
                  <div className="space-y-2.5">
                    {faqs.map((f, idx) => (
                      <details key={idx} className="group rounded-2xl border border-slate-200 bg-white overflow-hidden">
                        <summary className="cursor-pointer list-none px-5 py-4 text-sm font-semibold text-slate-800 flex items-center justify-between gap-3 hover:bg-slate-50">
                          <span>{hi ? f.qHi : f.qEn}</span>
                          <span className="text-blue-600 text-lg leading-none group-open:rotate-45 transition-transform">+</span>
                        </summary>
                        <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                          {hi ? f.aHi : f.aEn}
                        </div>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              {/* Connected sections & related guides */}
              <section className="mt-8 rounded-3xl border border-indigo-100 bg-indigo-50/40 p-5 sm:p-6">
                <h2 className="text-sm sm:text-base font-extrabold text-indigo-950 mb-1 flex items-center gap-2">
                  <BookOpenCheck className="w-4 h-4 text-indigo-600" />
                  {hi ? "संबंधित अनुभाग और योजना गाइड (Connected Sections)" : "Connected Sections & Related Guides"}
                </h2>
                <p className="text-xs text-indigo-800/80 mb-4">
                  {hi
                    ? `यह पेज '${catName(getCategoryBySlug(item.category) || cat, lang)}' श्रेणी से जुड़ा है — आगे की जानकारी यहाँ देखें:`
                    : `This page belongs to '${catName(getCategoryBySlug(item.category) || cat, lang)}' — continue exploring:`}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-4">
                  {content.connectedGuides.map((g) => (
                    <Link
                      key={g.slug}
                      href={`/${lang}/${g.category}/${g.slug}`}
                      className="group rounded-2xl bg-white border border-indigo-100 hover:border-indigo-300 p-3.5 transition flex flex-col"
                    >
                      <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wide mb-1">
                        {hi ? "गाइड पढ़ें" : "Guide"}
                      </span>
                      <span className="text-xs font-bold text-slate-800 group-hover:text-indigo-700 leading-snug line-clamp-2">
                        {hi ? g.titleHi : g.titleEn}
                      </span>
                    </Link>
                  ))}
                </div>

                <div className="pt-3 border-t border-indigo-100 flex flex-wrap items-center gap-2 text-xs">
                  <Link
                    href={`/${lang}/${item.category}`}
                    className={`font-bold px-3 py-1.5 rounded-lg ring-1 ring-inset ${cat.badgeClass}`}
                  >
                    {catName(getCategoryBySlug(item.category) || cat, lang)} →
                  </Link>
                  {CATEGORIES.filter((c) => c.id !== item.category).map((c) => (
                    <Link
                      key={c.id}
                      href={`/${lang}/${c.slug}`}
                      className="font-medium bg-white border border-slate-200 hover:border-indigo-300 hover:text-indigo-700 text-slate-700 px-3 py-1.5 rounded-lg transition"
                    >
                      {catShort(c, lang)}
                    </Link>
                  ))}
                </div>
              </section>

              {/* Keyword Hubs & Tags — internal link graph for related topics */}
              <ItemTaxonomySection item={item} lang={lang} />
            </div>
          </article>

          {(prevItem || nextItem) && (
            <nav
              aria-label={lang === "hi" ? "संबंधित पिछला और अगला अपडेट" : "Previous and next update"}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {prevItem ? (
                <Link
                  href={`/${lang}/${prevItem.category}/${prevItem.slug}`}
                  rel="prev"
                  className="group rounded-2xl bg-white border border-slate-200 hover:border-blue-300 p-4 transition flex items-start gap-2.5"
                >
                  <ArrowLeft className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1">
                      {lang === "hi" ? "पिछला अपडेट" : "Previous update"}
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-blue-700 line-clamp-2 leading-snug">
                      {cleanItemTitle(prevItem, lang)}
                    </div>
                  </div>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}
              {nextItem && (
                <Link
                  href={`/${lang}/${nextItem.category}/${nextItem.slug}`}
                  rel="next"
                  className="group rounded-2xl bg-white border border-slate-200 hover:border-blue-300 p-4 transition flex items-start justify-end gap-2.5 text-right"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1">
                      {lang === "hi" ? "अगला अपडेट" : "Next update"}
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-blue-700 line-clamp-2 leading-snug">
                      {cleanItemTitle(nextItem, lang)}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                </Link>
              )}
            </nav>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-5 lg:sticky lg:top-32">
          <AdSlot minHeight={250} />
          {related.length > 0 && (
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-4 py-3.5 border-b border-slate-100 font-bold text-sm text-slate-900">
                {t.relatedUpdates}
              </div>
              <ul className="px-4 py-2 divide-y divide-slate-100">
                {related.slice(0, 6).map((r) => (
                  <CompactUpdateRow key={r.slug} item={r} lang={lang} />
                ))}
              </ul>
              <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100">
                <Link href={`/${lang}/${item.category}`} className="text-xs font-semibold text-blue-700 hover:underline">
                  {catName(getCategoryBySlug(item.category) || cat, lang)} →
                </Link>
              </div>
            </section>
          )}

          {/* Trending guides internal links */}
          <section className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3.5 border-b border-purple-50 font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <BookOpenCheck className="w-4 h-4 text-purple-600" />
              {hi ? "ट्रेंडिंग योजना गाइड" : "Trending Scheme Guides"}
            </div>
            <ul className="p-3 space-y-2">
              {[
                {
                  href: `/${lang}/schemes/cm-kamal-yojana-apply-status-guide`,
                  label: hi ? "CM कमल योजना: आवेदन, पात्रता और Status चेक" : "CM Kamal Yojana: Apply & Status Guide",
                },
                {
                  href: `/${lang}/schemes/ayushman-card-drive-vay-vandana-50-crore`,
                  label: hi ? "आयुष्मान कार्ड मुहिम और 70+ Vay Vandana कवर" : "Ayushman Drive & 70+ Vay Vandana Cover",
                },
                {
                  href: `/${lang}/schemes/ayushman-bharat-pmjay-card-guide`,
                  label: hi ? "आयुष्मान भारत PM-JAY कार्ड पूरी गाइड" : "Ayushman Bharat PM-JAY Complete Guide",
                },
              ].map((g) => (
                <li key={g.href}>
                  <Link
                    href={g.href}
                    className="block rounded-xl bg-purple-50/50 hover:bg-purple-100/60 border border-purple-100 px-3 py-2.5 text-xs font-semibold text-slate-800 hover:text-purple-800 leading-snug transition"
                  >
                    {g.label} →
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Other categories links */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-4 py-3.5 border-b border-slate-100 font-bold text-sm text-slate-900">
              {hi ? "अन्य श्रेणियाँ (Categories)" : "Browse Other Categories"}
            </div>
            <div className="p-3 grid grid-cols-2 gap-2">
              {CATEGORIES.map((c) => (
                <Link
                  key={c.id}
                  href={`/${lang}/${c.slug}`}
                  className={`text-xs font-semibold rounded-xl px-2.5 py-2.5 text-center ring-1 ring-inset hover:opacity-90 transition ${
                    c.id === item.category ? cat.badgeClass : "bg-slate-50 text-slate-700 ring-slate-200"
                  }`}
                >
                  {catShort(c, lang)}
                </Link>
              ))}
            </div>
          </section>

          <OfficialPortalsCard lang={lang} filterCategory={item.category} />
        </aside>
      </div>
    </div>
  );
}

function ItemTaxonomySection({ item, lang }: { item: UpdateItem; lang: Lang }) {
  const hi = lang === "hi";
  const hubs = getRelatedHubsForItem(item, ALL_ITEMS, 12);
  const tagIndex = getTagIndex(ALL_ITEMS);
  const tagMap = new Map<string, { slug: string; label: string }>();
  for (const label of getItemTags(item)) {
    const slug = slugifyTag(label);
    const entry = tagIndex.get(slug);
    if (entry && !tagMap.has(slug)) {
      tagMap.set(slug, { slug, label: entry.label });
    }
    if (tagMap.size >= 20) break;
  }
  const tags = Array.from(tagMap.values());

  if (hubs.length === 0 && tags.length === 0) return null;

  return (
    <section className="mt-8 rounded-3xl border border-slate-200 bg-slate-50/80 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
          {hi ? "संबंधित कीवर्ड हब और टैग" : "Related Keyword Hubs & Tags"}
        </h2>
        <Link href={`/${lang}/keywords`} className="text-xs font-semibold text-blue-700 hover:underline shrink-0">
          {hi ? "सभी हब देखें →" : "Browse all hubs →"}
        </Link>
      </div>
      {hubs.length > 0 && (
        <div className="mb-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            {hi ? "टॉपिक हब" : "Topic Hubs"}
          </div>
          <div className="flex flex-wrap gap-2">
            {hubs.map((h) => (
              <Link
                key={h.slug}
                href={`/${lang}/hub/${h.slug}`}
                className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white hover:bg-blue-600 hover:text-white text-blue-700 border border-blue-200 transition"
              >
                {hi ? h.shortHi : h.shortEn}
              </Link>
            ))}
          </div>
        </div>
      )}
      {tags.length > 0 && (
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            {hi ? "टैग" : "Tags"}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <Link
                key={t.slug}
                href={`/${lang}/tag/${t.slug}`}
                className="text-xs px-2.5 py-1 rounded-lg bg-white hover:bg-slate-900 hover:text-white text-slate-700 border border-slate-200 transition"
              >
                #{t.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
