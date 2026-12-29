import type { MetadataRoute } from "next";
import { ALL_ITEMS, INGEST_META } from "@/lib/data";
import { CATEGORIES } from "@/lib/categories";
import { SITE_URL } from "@/lib/i18n";
import { languageAlternates } from "@/lib/seo";

export const dynamic = "force-static";

const STATIC_PATHS = ["about", "disclaimer", "privacy", "contact", "editorial-policy", "sources"];

function langs(suffix: string): Record<string, string> {
  const rel = languageAlternates(suffix);
  return {
    hi: `${SITE_URL}${rel.hi}`,
    en: `${SITE_URL}${rel.en}`,
    "x-default": `${SITE_URL}${rel["x-default"]}`,
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const syncTime = INGEST_META.lastRunAt || "2026-12-29T00:00:00.000Z";
  const policyMod = "2026-12-29T00:00:00+05:30";
  const entries: MetadataRoute.Sitemap = [];
  const seenUrls = new Set<string>();

  const push = (entry: MetadataRoute.Sitemap[number]) => {
    if (seenUrls.has(entry.url)) return;
    seenUrls.add(entry.url);
    entries.push(entry);
  };

  for (const lang of ["hi", "en"] as const) {
    push({
      url: `${SITE_URL}/${lang}`,
      lastModified: syncTime,
      changeFrequency: "hourly",
      priority: lang === "hi" ? 1 : 0.9,
      alternates: { languages: langs("") },
    });

    for (const cat of CATEGORIES) {
      push({
        url: `${SITE_URL}/${lang}/${cat.slug}`,
        lastModified: syncTime,
        changeFrequency: "hourly",
        priority: lang === "hi" ? 0.9 : 0.85,
        alternates: { languages: langs(`/${cat.slug}`) },
      });
    }

    for (const p of STATIC_PATHS) {
      push({
        url: `${SITE_URL}/${lang}/${p}`,
        lastModified: policyMod,
        changeFrequency: "monthly",
        priority: 0.4,
        alternates: { languages: langs(`/${p}`) },
      });
    }
  }

  for (const item of ALL_ITEMS) {
    const suffix = `/${item.category}/${item.slug}`;
    for (const lang of ["hi", "en"] as const) {
      const lastMod = item.publishedAt || item.fetchedAt;
      push({
        url: `${SITE_URL}/${lang}${suffix}`,
        ...(lastMod ? { lastModified: lastMod } : {}),
        changeFrequency: item.isGuide ? "weekly" : "daily",
        priority: item.isGuide ? (lang === "hi" ? 0.75 : 0.7) : lang === "hi" ? 0.8 : 0.75,
        alternates: { languages: langs(suffix) },
      });
    }
  }

  return entries;
}
