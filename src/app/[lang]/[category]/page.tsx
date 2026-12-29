import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { CATEGORIES, getCategoryBySlug, catDesc, catName, catSeoTitle, catSeoDesc } from "@/lib/categories";
import { INGEST_META, getItemsByCategory } from "@/lib/data";
import { SITE_URL, formatDateTime } from "@/lib/i18n";
import { buildPageMetadata, cleanItemTitle } from "@/lib/seo";
import type { Lang } from "@/lib/types";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CategoryIcon } from "@/components/category-icon";
import { CategoryBrowser } from "@/components/category-browser";
import { AdSlot } from "@/components/ad-slot";
import { TrendingCard, OfficialPortalsCard, TrustCard } from "@/components/sidebar-widgets";

export function generateStaticParams(): { category: string }[] {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; category: string }>;
}): Promise<Metadata> {
  const { lang: raw, category } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";
  const cat = getCategoryBySlug(category);
  if (!cat) return {};

  return buildPageMetadata({
    lang,
    suffix: `/${cat.slug}`,
    title: catSeoTitle(cat, lang),
    description: catSeoDesc(cat, lang),
    ogType: "website",
  });
}

const SOURCE_CANDIDATES = ["NTA", "UPSC", "IBPS", "SBI", "PIB", "Canara", "PFRDA"];

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ lang: string; category: string }>;
}) {
  const { lang: raw, category } = await params;
  if (raw !== "en" && raw !== "hi") notFound();
  const lang: Lang = raw;
  const cat = getCategoryBySlug(category);
  if (!cat) notFound();

  const allForCat = getItemsByCategory(cat.id, { includeGuides: true });
  const liveItems = allForCat.filter((i) => !i.isGuide);
  const guides = allForCat.filter((i) => i.isGuide);

  const sources = SOURCE_CANDIDATES.filter(
    (cand) =>
      liveItems.filter((i) =>
        (i.organization + " " + i.sourceName).toLowerCase().includes(cand.toLowerCase())
      ).length >= 2
  );

  const otherCats = CATEGORIES.filter((c) => c.id !== cat.id);
  const catUrl = `${SITE_URL}/${lang}/${cat.slug}`;

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${catUrl}#webpage`,
    name: catSeoTitle(cat, lang),
    description: catSeoDesc(cat, lang),
    url: catUrl,
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: liveItems.length,
      itemListElement: liveItems.slice(0, 25).map((it, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${SITE_URL}/${lang}/${it.category}/${it.slug}`,
        name: cleanItemTitle(it, lang),
      })),
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 pb-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd).replace(/</g, "\\u003c") }}
      />
      <Breadcrumbs
        lang={lang}
        items={[{ label: catName(cat, lang), href: `/${lang}/${cat.slug}` }]}
      />

      <header className="relative overflow-hidden rounded-3xl bg-white border border-slate-200 shadow-sm mb-6">
        <div className={`h-1.5 bg-gradient-to-r ${cat.accentBg}`} />
        <div className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${cat.accentBg} text-white flex items-center justify-center shadow-md shrink-0`}>
              <CategoryIcon name={cat.icon} className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ring-1 ring-inset ${cat.badgeClass}`}>
                  {liveItems.length} {lang === "hi" ? "लाइव अपडेट" : "live updates"}
                </span>
                <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                  <RefreshCw className="w-3 h-3" />
                  {formatDateTime(INGEST_META.lastRunAt, lang)}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{catName(cat, lang)}</h1>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-3xl">{catDesc(cat, lang)}</p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
            {otherCats.map((c) => (
              <Link
                key={c.id}
                href={`/${lang}/${c.slug}`}
                className="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-700 border border-slate-200/80 transition"
              >
                {lang === "hi" ? c.shortHi : c.shortEn}
              </Link>
            ))}
          </div>
        </div>
      </header>

      <div className="mb-6">
        <AdSlot minHeight={90} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">
        <CategoryBrowser lang={lang} items={liveItems} guides={guides} sources={sources} />
        <aside className="space-y-5 lg:sticky lg:top-32">
          <OfficialPortalsCard lang={lang} filterCategory={cat.id} />
          <AdSlot minHeight={250} />
          <TrendingCard lang={lang} compact />
          <TrustCard lang={lang} />
        </aside>
      </div>
    </div>
  );
}
