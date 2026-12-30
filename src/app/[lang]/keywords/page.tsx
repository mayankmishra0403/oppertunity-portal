import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Layers, Tag } from "lucide-react";
import { CATEGORIES, catShort } from "@/lib/categories";
import { ALL_ITEMS, INGEST_META } from "@/lib/data";
import { SITE_NAME, SITE_URL, formatDate, ui } from "@/lib/i18n";
import { buildPageMetadata, cleanWordTruncate } from "@/lib/seo";
import {
  type HubGroup,
  getHubItems,
  getTagIndex,
  getValidHubs,
  hubGroupLabel,
} from "@/lib/keywords";
import type { Lang } from "@/lib/types";
import { Breadcrumbs } from "@/components/breadcrumbs";

const GROUP_ORDER: HubGroup[] = ["board", "qualification", "state", "topic", "scheme"];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: raw } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";
  const hi = lang === "hi";
  return buildPageMetadata({
    lang,
    suffix: "/keywords",
    title: hi
      ? "Sarkari कीवर्ड हब और टैग — सभी विषय"
      : "Sarkari Keyword Hubs & Tags — A to Z Topics",
    description: hi
      ? "सभी सरकारी नौकरी, रिजल्ट, एडमिट कार्ड, उत्तर कुंजी और योजना कीवर्ड हब — SSC, UPSC, Railway, 10th/12th पास, राज्यवार भर्ती और ट्रेंडिंग टैग एक जगह।"
      : "Browse every Sarkari keyword hub and tag — SSC, UPSC, Railway, 10th/12th pass jobs, state-wise bharti, results, admit cards, answer keys and yojana.",
    keywords: [
      "sarkari keywords", "sarkari result topics", "sarkari hub list", "sarkari tags",
      "SSC UPSC Railway hubs", "10th 12th pass jobs hub", "state wise sarkari bharti",
      "सरकारी नौकरी विषय सूची", "सरकारी रिजल्ट कीवर्ड",
    ],
  });
}

export default async function KeywordsDirectoryPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: raw } = await params;
  if (raw !== "hi" && raw !== "en") notFound();
  const lang: Lang = raw;
  const hi = lang === "hi";
  const t = ui(lang);
  const validHubs = getValidHubs(ALL_ITEMS);
  const tags = Array.from(getTagIndex(ALL_ITEMS).values());
  const year = new Date().getFullYear();
  const pageUrl = `${SITE_URL}/${lang}/keywords`;

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${pageUrl}#collection`,
    url: pageUrl,
    name: hi ? "Sarkari कीवर्ड हब और टैग डायरेक्टरी" : "Sarkari Keyword Hubs & Tags Directory",
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: Math.min(validHubs.length, 30),
      itemListElement: validHubs.slice(0, 30).map((h, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE_URL}/${lang}/hub/${h.slug}`,
        name: hi ? h.nameHi : h.nameEn,
      })),
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd).replace(/</g, "\\u003c") }} />
      <Breadcrumbs
        lang={lang}
        items={[{ label: hi ? "कीवर्ड हब" : "Keyword Hubs", href: `/${lang}/keywords` }]}
      />

      <header className="bg-gradient-to-br from-[#12315B] to-[#1E4B8F] text-white rounded-3xl p-6 sm:p-9 shadow-sm">
        <div className="inline-flex items-center gap-2 text-xs font-semibold bg-white/10 px-3 py-1 rounded-full mb-4">
          <Layers className="w-3.5 h-3.5" />
          {hi ? `${validHubs.length} विषय हब • ${tags.length} टैग` : `${validHubs.length} Topic Hubs • ${tags.length} Tags`}
        </div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
          {hi
            ? `सरकारी नौकरी और रिजल्ट कीवर्ड हब ${year} — विषय अनुसार खोजें`
            : `Sarkari Result & Job Keyword Hubs ${year} — Browse by Topic`}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-blue-100 max-w-3xl leading-relaxed">
          {hi
            ? "SSC, UPSC, Railway, बैंक, शिक्षक भर्ती, राज्यवार रिजल्ट, योग्यता अनुसार नौकरी, उत्तर कुंजी और योजनाओं के सभी प्रमुख विषयों के अपडेट एक क्लिक में खोलें। सभी सूचियां हर 30 मिनट में ऑटो-अपडेट होती हैं।"
            : "Jump straight to SSC, UPSC, Railway, banking, teaching, state-wise results, qualification-wise jobs, answer keys and scheme updates. Every hub refreshes automatically every 30 minutes."}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              href={`/${lang}/${c.slug}`}
              className="text-xs font-semibold bg-white text-[#12315B] hover:bg-[#EFECE5] px-3 py-1.5 rounded-full transition"
            >
              {catShort(c, lang)}
            </Link>
          ))}
        </div>
      </header>

      {GROUP_ORDER.map((group) => {
        const groupHubs = validHubs.filter((h) => h.group === group);
        if (groupHubs.length === 0) return null;
        return (
          <section key={group} className="mt-10">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <span className="w-1.5 h-6 bg-blue-600 rounded-full inline-block" aria-hidden="true" />
                {hubGroupLabel(group, lang)}
              </h2>
              <span className="text-xs font-semibold text-slate-500">
                {groupHubs.length} {hi ? "हब" : "hubs"}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {groupHubs.map((h) => {
                const count = getHubItems(h.slug, ALL_ITEMS).length;
                return (
                  <Link
                    key={h.slug}
                    href={`/${lang}/hub/${h.slug}`}
                    className="group bg-white rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-md p-4 transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900 group-hover:text-blue-700 leading-snug">
                          {hi ? h.nameHi : h.nameEn}
                        </span>
                        <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 shrink-0 mt-0.5" />
                      </div>
                      <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {cleanWordTruncate(hi ? h.descHi : h.descEn, 110, true)}
                      </p>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-blue-700">{count} {t.itemsLive}</span>
                      <span className="text-slate-400 font-mono">/hub/{h.slug}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      <section className="mt-12 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <Tag className="w-5 h-5 text-blue-600" />
            {hi ? `सभी सरकारी टैग (${tags.length})` : `All Sarkari Tags (${tags.length})`}
          </h2>
          <span className="text-xs text-slate-500">
            {hi ? "आख़िरी अपडेट:" : "Last updated:"} {formatDate(INGEST_META.lastRunAt, lang)}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 mb-5 leading-relaxed">
          {hi
            ? "हर टैग उन सभी नौकरी भर्ती, रिजल्ट, प्रवेश पत्र और परीक्षा अपडेट को जोड़ता है जिनमें वह संगठन, क्षेत्र या विषय शामिल है।"
            : "Each tag collects every recruitment, result, admit card and exam update mentioning that organization, qualification or topic."}
        </p>
        <div className="flex flex-wrap gap-2">
          {tags.map((tg) => (
            <Link
              key={tg.slug}
              href={`/${lang}/tag/${tg.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 hover:border-blue-200 transition"
            >
              <span>#{tg.label}</span>
              <span className="text-[10px] text-slate-400 tabular-nums">({tg.count})</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
