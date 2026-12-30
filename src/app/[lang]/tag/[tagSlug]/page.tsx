import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Layers, Tag } from "lucide-react";
import { getCategoryBySlug, catShort } from "@/lib/categories";
import { ALL_ITEMS, INGEST_META } from "@/lib/data";
import { SITE_NAME, SITE_URL, formatDate, ui } from "@/lib/i18n";
import { getItemTags, getRelatedHubsForItem, getTagIndex, slugifyTag } from "@/lib/keywords";
import { buildPageMetadata, cleanItemTitle, cleanWordTruncate } from "@/lib/seo";
import type { Lang } from "@/lib/types";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { UpdateCard } from "@/components/update-row";
import { AdSlot } from "@/components/ad-slot";
import { TrustCard } from "@/components/sidebar-widgets";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams(): { lang: Lang; tagSlug: string }[] {
  const slugs = Array.from(getTagIndex(ALL_ITEMS).keys());
  return (["hi", "en"] as const).flatMap((lang) => slugs.map((tagSlug) => ({ lang, tagSlug })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; tagSlug: string }>;
}): Promise<Metadata> {
  const { lang: raw, tagSlug } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";
  const entry = getTagIndex(ALL_ITEMS).get(tagSlug);
  if (!entry) return {};
  const hi = lang === "hi";
  const year = new Date().getFullYear();

  const rawTitle = hi
    ? `${entry.label} सरकारी अपडेट ${year}`
    : `${entry.label} Sarkari Result & Jobs ${year}`;
  const title = cleanWordTruncate(rawTitle, 52, false).replace(/[\s—–\-|:,&/]+$/u, "").trim();
  const description = cleanWordTruncate(
    hi
      ? `${entry.label} से जुड़े ताज़ा सरकारी अपडेट ${year}: नौकरी भर्ती (${entry.count} आइटम में से), सरकारी रिजल्ट, प्रवेश पत्र, उत्तर कुंजी, तिथियां और सीधे लिंक हिन्दी में देखें।`
      : `Latest ${entry.label} sarkari updates ${year}: recruitment notifications, exam results, admit cards, answer keys, last dates & direct links — refreshed every 30 minutes.`,
    158,
    true
  );

  const keywords = Array.from(
    new Set([
      ...entry.keywords,
      `${entry.label} 2026`,
      `${entry.label} notification`,
      `${entry.label} exam date`,
      `${entry.label} answer key`,
    ])
  ).slice(0, 40);

  return buildPageMetadata({
    lang,
    suffix: `/tag/${entry.slug}`,
    title,
    description,
    keywords,
    modifiedTime: INGEST_META.lastRunAt,
  });
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ lang: string; tagSlug: string }>;
}) {
  const { lang: raw, tagSlug } = await params;
  if (raw !== "hi" && raw !== "en") notFound();
  const lang: Lang = raw;
  const hi = lang === "hi";
  const tagIndex = getTagIndex(ALL_ITEMS);
  const entry = tagIndex.get(tagSlug);
  if (!entry) notFound();

  const t = ui(lang);
  const items = entry.items;
  const featuredItems = items.slice(0, 40);
  const compactItems = items.slice(40, 240);
  const year = new Date().getFullYear();
  const pageUrl = `${SITE_URL}/${lang}/tag/${entry.slug}`;

  // Related tags from co-occurrence on this tag's items (only valid exported tag slugs)
  const freq = new Map<string, { slug: string; label: string; score: number }>();
  for (const it of featuredItems) {
    for (const label of getItemTags(it)) {
      const s = slugifyTag(label);
      if (s === entry.slug) continue;
      const e = tagIndex.get(s);
      if (!e) continue;
      const cur = freq.get(s);
      if (cur) cur.score += 1;
      else freq.set(s, { slug: s, label: e.label, score: 1 });
    }
  }
  const relatedTags = Array.from(freq.values())
    .sort((a, b) => b.score - a.score || a.label.localeCompare(b.label))
    .slice(0, 28);

  // Related hubs from the top items of this tag (deduped, valid only)
  const hubMap = new Map<string, { slug: string; label: string }>();
  for (const it of items.slice(0, 8)) {
    for (const h of getRelatedHubsForItem(it, ALL_ITEMS, 8)) {
      if (!hubMap.has(h.slug)) hubMap.set(h.slug, { slug: h.slug, label: hi ? h.shortHi : h.shortEn });
      if (hubMap.size >= 16) break;
    }
    if (hubMap.size >= 16) break;
  }
  const relatedHubs = Array.from(hubMap.values());
  const catIds = Array.from(new Set(items.map((i) => i.category))).slice(0, 6);

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${pageUrl}#collection`,
    url: pageUrl,
    name: `#${entry.label} — Sarkari Updates`,
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: Math.min(items.length, 30),
      itemListElement: items.slice(0, 30).map((it, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${SITE_URL}/${lang}/${it.category}/${it.slug}`,
        name: cleanItemTitle(it, lang),
      })),
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd).replace(/</g, "\\u003c") }} />

      <Breadcrumbs
        lang={lang}
        items={[
          { label: hi ? "कीवर्ड टैग" : "Tags", href: `/${lang}/keywords` },
          { label: `#${entry.label}`, href: `/${lang}/tag/${entry.slug}` },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">
        <div className="min-w-0 space-y-8">
          <header className="bg-white rounded-3xl border border-slate-200 border-t-4 border-t-indigo-600 p-6 sm:p-8 shadow-sm">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full mb-3">
              <Tag className="w-3.5 h-3.5" />
              {hi ? `${entry.count} संबंधित अपडेट` : `${entry.count} tagged updates`}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
              {hi
                ? `#${entry.label} — सरकारी नौकरी, रिजल्ट और अपडेट ${year}`
                : `#${entry.label} — Sarkari Jobs, Results & Updates ${year}`}
            </h1>
            <p className="mt-4 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
              {hi
                ? `${entry.label} टैग से जुड़े सभी नए भर्ती विज्ञापन, रिजल्ट घोषणाएं, प्रवेश पत्र, उत्तर कुंजी और परीक्षा सूचनाएं इस पेज पर नवीनतम पहले क्रम में रखी गई हैं। सूची सरकारी पोर्टल और Sarkari Result फ़ीड से हर 30 मिनट में अपडेट होती है।`
                : `Browse every job recruitment, result declaration, admit card release, answer key and exam notice tagged with ${entry.label}, newest first. Updated automatically every 30 minutes from government portals and the Sarkari Result feed.`}
            </p>
            <p className="mt-2.5 text-xs text-slate-500">
              {hi ? "अंतिम ऑटो-सिंक:" : "Last auto-sync:"} {formatDate(INGEST_META.lastRunAt, lang)}
            </p>
            {catIds.length > 0 && (
              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 mr-1">{t.browseByCategory}:</span>
                {catIds.map((cid) => {
                  const c = getCategoryBySlug(cid);
                  if (!c) return null;
                  return (
                    <Link
                      key={cid}
                      href={`/${lang}/${c.slug}`}
                      className={`text-xs font-semibold px-3 py-1 rounded-full ring-1 ring-inset ${c.badgeClass}`}
                    >
                      {catShort(c, lang)}
                    </Link>
                  );
                })}
              </div>
            )}
          </header>

          <section>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 mb-4">
              {hi ? `${entry.label} से जुड़ी ताज़ा पोस्ट` : `Latest ${entry.label} Updates`}
            </h2>
            <div className="space-y-3.5">
              {featuredItems.map((item, idx) => (
                <div key={`${item.category}-${item.slug}`} className="space-y-3.5">
                  <UpdateCard item={item} lang={lang} />
                  {idx === 5 && <AdSlot minHeight={90} />}
                </div>
              ))}
            </div>
          </section>

          {compactItems.length > 0 && (
            <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 mb-3">
                {hi ? `और ${entry.label} अपडेट` : `More ${entry.label} Updates`}
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                {compactItems.map((it) => (
                  <li key={`c-${it.category}-${it.slug}`} className="text-xs leading-snug border-b border-slate-50 pb-2">
                    <Link
                      href={`/${lang}/${it.category}/${it.slug}`}
                      className="text-slate-700 hover:text-blue-700 hover:underline line-clamp-2"
                    >
                      {cleanItemTitle(it, lang)}
                    </Link>
                    {it.lastDate && (
                      <span className="block text-[10px] text-amber-700 mt-0.5">
                        {hi ? "अंतिम तिथि:" : "Last date:"} {it.lastDate}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Related tags & hubs */}
          <section className="bg-slate-50 rounded-3xl border border-slate-200 p-5 sm:p-7 space-y-5">
            {relatedHubs.length > 0 && (
              <div>
                <h2 className="text-base font-extrabold text-slate-900 mb-3 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-blue-600" />
                  {hi ? `संबंधित हब (${entry.label})` : `Related Hubs for ${entry.label}`}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {relatedHubs.map((h) => (
                    <Link
                      key={h.slug}
                      href={`/${lang}/hub/${h.slug}`}
                      className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white hover:bg-blue-600 hover:text-white text-blue-700 border border-blue-200 transition"
                    >
                      {h.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {relatedTags.length > 0 && (
              <div className="pt-4 border-t border-slate-200">
                <h2 className="text-base font-extrabold text-slate-900 mb-3 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-indigo-600" />
                  {hi ? "संबंधित टैग" : "Related Tags"}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {relatedTags.map((tg) => (
                    <Link
                      key={tg.slug}
                      href={`/${lang}/tag/${tg.slug}`}
                      className="text-xs px-2.5 py-1 rounded-lg bg-white hover:bg-slate-900 hover:text-white text-slate-700 border border-slate-200 transition"
                    >
                      #{tg.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <div className="pt-3 border-t border-slate-200 flex flex-wrap gap-5">
              <Link href={`/${lang}/keywords`} className="text-xs font-bold text-blue-700 hover:underline">
                {hi ? "← सभी टैग और हब डायरेक्टरी" : "← All Tags & Keyword Hubs"}
              </Link>
            </div>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-32">
          <TrustCard lang={lang} />
          <AdSlot minHeight={250} />
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              {hi ? "लोकप्रिय टैग" : "Popular Tags"}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {Array.from(tagIndex.values()).slice(0, 18).map((tg) => (
                <Link
                  key={tg.slug}
                  href={`/${lang}/tag/${tg.slug}`}
                  className={`text-[11px] px-2 py-1 rounded ${tg.slug === entry.slug ? "bg-indigo-600 text-white" : "bg-slate-50 text-slate-700 hover:text-blue-700"}`}
                >
                  #{tg.label}
                </Link>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
