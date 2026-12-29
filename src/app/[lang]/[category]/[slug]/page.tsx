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
  AlertTriangle,
  Database,
  CheckCircle2,
  Info,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { getCategoryBySlug, catName, catShort } from "@/lib/categories";
import { ALL_ITEMS, buildFaqs, getItemBySlug, getItemsByCategory, getRelatedItems } from "@/lib/data";
import { SITE_NAME, SITE_URL, formatDate, formatDateTime, ui } from "@/lib/i18n";
import {
  LOGO_PNG_URL,
  buildPageMetadata,
  cleanItemTitle,
  cleanWordTruncate,
  itemMetaDescription,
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

  return buildPageMetadata({
    lang,
    suffix: `/${item.category}/${item.slug}`,
    title,
    description,
    ogType: "article",
    publishedTime: toIsoWithTz(item.publishedAt),
    modifiedTime: toIsoWithTz(item.fetchedAt) || toIsoWithTz(item.publishedAt),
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
  const cat = getCategoryBySlug(category);
  if (!cat) notFound();

  const item = getItemBySlug(category, slug);
  if (!item) notFound();

  const t = ui(lang);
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

  const related = getRelatedItems(item, 8);
  const faqs = buildFaqs(item, hostOf(item.sourceUrl) || "official portal");
  const canonicalUrl = `${SITE_URL}${primaryCatUrl}`;

  // Adjacent items in the same primary category for internal link graph & user flow
  const siblings = getItemsByCategory(item.category, { includeGuides: true });
  const siblingIdx = siblings.findIndex((s) => s.slug === item.slug && s.category === item.category);
  const prevItem = siblingIdx > 0 ? siblings[siblingIdx - 1] : undefined;
  const nextItem = siblingIdx >= 0 && siblingIdx < siblings.length - 1 ? siblings[siblingIdx + 1] : undefined;

  const datePublished = toIsoWithTz(item.publishedAt);
  const dateModified = toIsoWithTz(item.fetchedAt) || datePublished;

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

  const steps = lang === "hi" ? item.stepsHi : item.stepsEn;
  const body = lang === "hi" ? item.bodyHi : item.bodyEn;

  return (
    <div className="max-w-7xl mx-auto px-4 pb-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />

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
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {t.officialSource}: {hostOf(item.sourceUrl)}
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
                {item.fetchedAt && (
                  <div className="flex items-start gap-2 sm:col-span-2 pt-2 border-t border-slate-200/70 text-[11px] text-slate-500">
                    <Database className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <span>
                      {t.fetchedFrom} <strong>{item.sourceName}</strong> • {t.lastChecked}: {formatDateTime(item.fetchedAt, lang)}
                    </span>
                  </div>
                )}
              </div>

              {/* Important Official Links — prominent, clearly labelled with exact domains */}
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
                        <span>
                          <span className="block">{l.label}</span>
                          <span className={`block text-[11px] font-mono font-normal mt-0.5 ${l.kind === "site" ? "text-slate-500" : "text-white/85"}`}>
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
                        <div className="text-xs text-slate-500 font-medium">{lang === "hi" ? kv.labelHi : kv.labelEn}</div>
                        <div className="text-sm font-bold text-slate-900 mt-1 break-words">{kv.value}</div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Overview / Summary */}
              <section className="mt-7">
                <h2 className="text-base font-bold text-slate-900 mb-2.5">{t.overview}</h2>
                <div className="space-y-3 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                  <p>{summary}</p>
                  {body && body.map((p, idx) => <p key={idx}>{p}</p>)}
                </div>
              </section>

              {/* How to apply / check steps for guides */}
              {steps && steps.length > 0 && (
                <section className="mt-7">
                  <h2 className="text-base font-bold text-slate-900 mb-3">{t.howToApply}</h2>
                  <ol className="space-y-2.5">
                    {steps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-3 rounded-xl bg-blue-50/50 border border-blue-100 p-3.5 text-sm text-slate-800">
                        <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {/* Official excerpt */}
              {excerpt && !item.isGuide && (
                <section className="mt-7">
                  <h2 className="text-base font-bold text-slate-900 mb-3">{t.officialHighlights}</h2>
                  <blockquote className="rounded-2xl bg-slate-50 border-l-4 border-blue-600 p-4 sm:p-5 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {excerpt}
                  </blockquote>
                  {!excerptLangIsHindi && lang === "hi" && (
                    <p className="mt-2 text-xs text-slate-500">{t.crossLangNoteHi}</p>
                  )}
                </section>
              )}

              {/* Non-guide generic verification checklist */}
              {!item.isGuide && (
                <section className="mt-7 rounded-2xl border border-slate-200 p-5">
                  <h2 className="text-sm font-bold text-slate-900 mb-3">
                    {lang === "hi" ? "आवेदन / डाउनलोड से पहले ध्यान दें" : "Important points before you apply or download"}
                  </h2>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
                    {[
                      lang === "hi"
                        ? "उपर दिए गए आधिकारिक PDF / नोटिस में पात्रता, शुल्क और आयु सीमा जरूर पढ़ें।"
                        : "Read eligibility, application fee, and age limits in the official PDF/notice above.",
                      lang === "hi"
                        ? "आवेदन केवल ऊपर दिए गए आधिकारिक डोमेन लिंक पर ही करें।"
                        : "Submit applications only on the official domain links shown above.",
                      lang === "hi"
                        ? "नवीनतम शुद्धिपत्र (Corrigendum) या समय-विस्तार के लिए संबंधित संगठन की वेबसाइट भी देखें।"
                        : "Check the recruiting body's website for corrigenda, admit card links or date extensions.",
                    ].map((line, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Ad placement safely away from action buttons */}
              <div className="mt-8 pt-6 border-t border-slate-100">
                <AdSlot minHeight={100} />
              </div>

              {/* FAQ */}
              {faqs.length > 0 && (
                <section className="mt-8">
                  <h2 className="text-lg font-bold text-slate-900 mb-4">{t.faq}</h2>
                  <div className="space-y-2.5">
                    {faqs.map((f, idx) => (
                      <details key={idx} className="group rounded-2xl border border-slate-200 bg-white overflow-hidden">
                        <summary className="cursor-pointer list-none px-5 py-4 text-sm font-semibold text-slate-800 flex items-center justify-between gap-3 hover:bg-slate-50">
                          <span>{lang === "hi" ? f.qHi : f.qEn}</span>
                          <span className="text-blue-600 text-lg leading-none group-open:rotate-45 transition-transform">+</span>
                        </summary>
                        <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                          {lang === "hi" ? f.aHi : f.aEn}
                        </div>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              {/* Disclaimer */}
              <div className="mt-8 rounded-2xl bg-amber-50/80 border border-amber-200 p-4 flex gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed text-amber-900">
                  <strong className="block mb-1">{t.notGovt}</strong>
                  {t.disclaimerShort}
                </div>
              </div>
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
          <OfficialPortalsCard lang={lang} filterCategory={item.category} />
        </aside>
      </div>
    </div>
  );
}
