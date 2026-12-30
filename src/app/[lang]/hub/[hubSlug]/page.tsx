import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Layers, Tag } from "lucide-react";
import { getCategoryBySlug, catShort } from "@/lib/categories";
import { ALL_ITEMS, INGEST_META } from "@/lib/data";
import { SITE_NAME, SITE_URL, formatDate, ui } from "@/lib/i18n";
import { getItemTags, getHubFaqs, getHubItems, getTagIndex, getValidHubs, hubGroupLabel, slugifyTag } from "@/lib/keywords";
import { buildPageMetadata, cleanItemTitle, cleanWordTruncate } from "@/lib/seo";
import type { Lang, UpdateItem } from "@/lib/types";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { UpdateCard } from "@/components/update-row";
import { AdSlot } from "@/components/ad-slot";
import { TrustCard } from "@/components/sidebar-widgets";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams(): { lang: Lang; hubSlug: string }[] {
  const hubs = getValidHubs(ALL_ITEMS);
  return (["hi", "en"] as const).flatMap((lang) => hubs.map((h) => ({ lang, hubSlug: h.slug })));
}

function findValidHub(slug: string) {
  return getValidHubs(ALL_ITEMS).find((h) => h.slug === slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; hubSlug: string }>;
}): Promise<Metadata> {
  const { lang: raw, hubSlug } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";
  const hub = findValidHub(hubSlug);
  if (!hub) return {};

  const items = getHubItems(hub.slug, ALL_ITEMS);
  const rawTitle = lang === "hi" ? hub.titleHi : hub.titleEn;
  const title = cleanWordTruncate(rawTitle, 54, false).replace(/[\s—–\-|:,&/]+$/u, "").trim();
  const rawDesc =
    (lang === "hi" ? hub.descHi : hub.descEn).replace(/\s+/g, " ").trim() +
    ` (${items.length} updates)`;
  const description = cleanWordTruncate(rawDesc, 158, true);
  const keywords = Array.from(
    new Set([
      ...hub.keywords,
      lang === "hi" ? hub.nameHi : hub.nameEn,
      "sarkari result 2026",
      "sarkari jobs 2026",
      "sarkari admit card",
      "sarkari answer key",
    ])
  ).slice(0, 50);

  return buildPageMetadata({
    lang,
    suffix: `/hub/${hub.slug}`,
    title,
    description,
    keywords,
    modifiedTime: INGEST_META.lastRunAt,
  });
}

export default async function HubPage({
  params,
}: {
  params: Promise<{ lang: string; hubSlug: string }>;
}) {
  const { lang: raw, hubSlug } = await params;
  if (raw !== "hi" && raw !== "en") notFound();
  const lang: Lang = raw;
  const hub = findValidHub(hubSlug);
  if (!hub) notFound();

  const hi = lang === "hi";
  const t = ui(lang);
  const items = getHubItems(hub.slug, ALL_ITEMS);
  const featuredItems = items.slice(0, 40);
  const compactItems = items.slice(40, 240);
  const year = new Date().getFullYear();
  const pageUrl = `${SITE_URL}/${lang}/hub/${hub.slug}`;
  const hubTitle = lang === "hi" ? hub.titleHi : hub.titleEn;
  const faqs = getHubFaqs(hub, items, lang);

  // Related hubs: same group first (valid only), then top other hubs — never self
  const validHubs = getValidHubs(ALL_ITEMS).filter((h) => h.slug !== hub.slug);
  const sameGroup = validHubs.filter((h) => h.group === hub.group);
  const otherGroups = validHubs.filter((h) => h.group !== hub.group);
  const relatedHubs = [...sameGroup, ...otherGroups].slice(0, 24);

  // Related tags: co-occurring tags on top items of this hub, restricted to valid tag index
  const tagIndex = getTagIndex(ALL_ITEMS);
  const tagFreq = new Map<string, { slug: string; label: string; score: number }>();
  for (const it of featuredItems) {
    for (const label of getItemTags(it)) {
      const slug = slugifyTag(label);
      const entry = tagIndex.get(slug);
      if (!entry) continue;
      const cur = tagFreq.get(slug);
      if (cur) cur.score += 1;
      else tagFreq.set(slug, { slug, label: entry.label, score: 1 });
    }
  }
  const relatedTags = Array.from(tagFreq.values())
    .sort((a, b) => b.score - a.score || a.label.localeCompare(b.label))
    .slice(0, 24);

  // Category quick-filter links relevant to items on this hub
  const catIds = Array.from(new Set(items.map((i) => i.category))).slice(0, 6);

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${pageUrl}#collection`,
    url: pageUrl,
    name: hubTitle,
    description: cleanWordTruncate(lang === "hi" ? hub.descHi : hub.descEn, 158, true),
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: Math.min(items.length, 30),
      itemListElement: items.slice(0, 30).map((it: UpdateItem, idx: number) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${SITE_URL}/${lang}/${it.category}/${it.slug}`,
        name: cleanItemTitle(it, lang),
      })),
    },
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />

      <Breadcrumbs
        lang={lang}
        items={[
          { label: hi ? "कीवर्ड हब" : "Keyword Hubs", href: `/${lang}/keywords` },
          { label: hi ? hub.shortHi : hub.shortEn, href: `/${lang}/hub/${hub.slug}` },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">
        <div className="min-w-0 space-y-8">
          <header className="bg-white rounded-3xl border border-slate-200 border-t-4 border-t-blue-700 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold mb-3">
              <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full">
                {hubGroupLabel(hub.group, lang)}
              </span>
              <span className="bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full tabular-nums">
                {items.length} {hi ? "अपडेट उपलब्ध" : "live updates"}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
              {hubTitle}
            </h1>
            <p className="mt-4 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
              {hi ? hub.introHi : hub.introEn}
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
              {hi
                ? `${hi ? hub.shortHi : hub.shortEn} — नवीनतम अपडेट ${year}`
                : `Latest ${hub.shortEn} Updates & Notifications ${year}`}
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
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 mb-1">
                {hi ? `और ${hi ? hub.shortHi : hub.shortEn} अपडेट (पूरी सूची)` : `More ${hub.shortEn} Updates (Complete Index)`}
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                {hi ? "किसी भी शीर्षक पर क्लिक करके तारीख, योग्यता, शुल्क और सीधा लिंक देखें।" : "Click any title to open dates, eligibility, fees and direct links."}
              </p>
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
              {items.length > 240 && (
                <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                  {hi
                    ? `और भी ${items.length - 240} अपडेट हैं — ऊपर दी गई संबंधित श्रेणियों या टैग पेजों पर देखें।`
                    : `Plus ${items.length - 240} more matching updates — browse the categories or related tags above and below.`}
                </p>
              )}
            </section>
          )}

          {/* FAQs */}
          <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">{t.faq}</h2>
            <div className="space-y-2.5">
              {faqs.map((f, idx) => (
                <details key={idx} className="group rounded-2xl border border-slate-200 bg-white overflow-hidden">
                  <summary className="cursor-pointer list-none px-5 py-4 text-sm font-semibold text-slate-800 flex items-center justify-between gap-3 hover:bg-slate-50">
                    <span>{f.q}</span>
                    <span className="text-blue-600 text-lg leading-none group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {f.a}
                  </div>
                </details>
              ))}
            </div>
          </section>

          {/* Related Hubs & Tags */}
          <section className="bg-slate-50 rounded-3xl border border-slate-200 p-5 sm:p-7 space-y-5">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 mb-3 flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                {hi ? "संबंधित सरकारी हब" : "Related Sarkari Hubs"}
              </h2>
              <div className="flex flex-wrap gap-2">
                {relatedHubs.map((h) => (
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
            {relatedTags.length > 0 && (
              <div className="pt-4 border-t border-slate-200">
                <h2 className="text-base font-extrabold text-slate-900 mb-3 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-blue-600" />
                  {hi ? "इस हब से जुड़े टैग" : "Tags Related to This Hub"}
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
            <div className="pt-3 border-t border-slate-200">
              <Link href={`/${lang}/keywords`} className="text-xs font-bold text-blue-700 hover:underline">
                {hi ? "← सभी कीवर्ड हब और टैग डायरेक्टरी" : "← Full Keyword Hubs & Tags Directory"}
              </Link>
            </div>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-32">
          <TrustCard lang={lang} />
          <AdSlot minHeight={250} />
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              {hi ? "त्वरित हब लिंक" : "Quick Hub Links"}
            </h2>
            <ul className="space-y-1.5">
              {sameGroup.slice(0, 10).map((h) => (
                <li key={h.slug}>
                  <Link href={`/${lang}/hub/${h.slug}`} className="text-xs font-medium text-slate-700 hover:text-blue-700 hover:underline line-clamp-1">
                    {hi ? h.shortHi : h.shortEn}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
