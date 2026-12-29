import type { MetadataRoute } from "next";
import { ALL_ITEMS } from "@/lib/data";
import { CATEGORIES } from "@/lib/categories";
import { SITE_URL } from "@/lib/i18n";

export const dynamic = "force-static";

const STATIC_PATHS = ["about", "disclaimer", "privacy", "contact", "editorial-policy", "sources"];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const lang of ["en", "hi"] as const) {
    entries.push({
      url: `${SITE_URL}/${lang}`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 1,
      alternates: {
        languages: {
          en: `${SITE_URL}/en`,
          hi: `${SITE_URL}/hi`,
        },
      },
    });

    for (const cat of CATEGORIES) {
      entries.push({
        url: `${SITE_URL}/${lang}/${cat.slug}`,
        lastModified: now,
        changeFrequency: "hourly",
        priority: 0.9,
        alternates: {
          languages: {
            en: `${SITE_URL}/en/${cat.slug}`,
            hi: `${SITE_URL}/hi/${cat.slug}`,
          },
        },
      });
    }

    for (const p of STATIC_PATHS) {
      entries.push({
        url: `${SITE_URL}/${lang}/${p}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.4,
      });
    }

    for (const item of ALL_ITEMS) {
      const lastMod = item.publishedAt || item.fetchedAt;
      entries.push({
        url: `${SITE_URL}/${lang}/${item.category}/${item.slug}`,
        ...(lastMod ? { lastModified: lastMod } : {}),
        changeFrequency: item.isGuide ? "monthly" : "weekly",
        priority: item.isGuide ? 0.65 : 0.8,
        alternates: {
          languages: {
            en: `${SITE_URL}/en/${item.category}/${item.slug}`,
            hi: `${SITE_URL}/hi/${item.category}/${item.slug}`,
          },
        },
      });
    }
  }

  return entries;
}
