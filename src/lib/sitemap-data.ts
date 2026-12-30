import { ALL_ITEMS, INGEST_META } from "./data";
import { CATEGORIES } from "./categories";
import { getTagIndex, getValidHubs } from "./keywords";
import { SITE_URL } from "./i18n";

const ITEMS_PER_SITEMAP = 2500; // 2500 items x 2 locales = max 5,000 <url> nodes per sitemap

interface SitemapEntry {
  suffix: string; // path after /hi or /en, e.g. "" or "/jobs"
  lastModified: string; // YYYY-MM-DD
  changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priorityHi: string;
  priorityEn: string;
}

const syncDate = safeIsoDate(INGEST_META.lastRunAt);
const policyDate = "2026-12-30";

function safeIsoDate(value?: string): string {
  if (value) {
    const t = Date.parse(value);
    if (!Number.isNaN(t)) return new Date(t).toISOString().slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  }
  return "2026-12-30";
}

function xmlEscape(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getPagesEntries(): SitemapEntry[] {
  const out: SitemapEntry[] = [
    { suffix: "", lastModified: syncDate, changeFrequency: "hourly", priorityHi: "1.0", priorityEn: "0.9" },
  ];
  for (const c of CATEGORIES) {
    out.push({
      suffix: `/${c.slug}`,
      lastModified: syncDate,
      changeFrequency: "hourly",
      priorityHi: "0.9",
      priorityEn: "0.85",
    });
  }
  out.push({
    suffix: "/keywords",
    lastModified: syncDate,
    changeFrequency: "daily",
    priorityHi: "0.85",
    priorityEn: "0.8",
  });
  for (const p of ["about", "sources", "editorial-policy", "privacy", "contact"]) {
    out.push({
      suffix: `/${p}`,
      lastModified: policyDate,
      changeFrequency: "monthly",
      priorityHi: "0.4",
      priorityEn: "0.4",
    });
  }
  return out;
}

function getHubsEntries(): SitemapEntry[] {
  return getValidHubs(ALL_ITEMS).map((h) => ({
    suffix: `/hub/${h.slug}`,
    lastModified: syncDate,
    changeFrequency: "hourly",
    priorityHi: "0.85",
    priorityEn: "0.8",
  }));
}

function getTagsEntries(): SitemapEntry[] {
  return Array.from(getTagIndex(ALL_ITEMS).values()).map((t) => ({
    suffix: `/tag/${t.slug}`,
    lastModified: syncDate,
    changeFrequency: "daily",
    priorityHi: "0.72",
    priorityEn: "0.68",
  }));
}

function getItemChunks(): SitemapEntry[][] {
  const chunks: SitemapEntry[][] = [];
  // Primary-category URLs only — item.category is the sole detail path segment
  const allItemEntries: SitemapEntry[] = ALL_ITEMS.map((item) => {
    const pubMs = item.publishedAt ? Date.parse(item.publishedAt) : NaN;
    const lastMod = !Number.isNaN(pubMs)
      ? new Date(pubMs).toISOString().slice(0, 10)
      : safeIsoDate(item.fetchedAt || INGEST_META.lastRunAt);
    return {
      suffix: `/${item.category}/${item.slug}`,
      lastModified: lastMod,
      changeFrequency: item.isGuide ? "weekly" : "daily",
      priorityHi: item.isGuide ? "0.75" : "0.8",
      priorityEn: item.isGuide ? "0.7" : "0.75",
    };
  });
  for (let i = 0; i < allItemEntries.length; i += ITEMS_PER_SITEMAP) {
    chunks.push(allItemEntries.slice(i, i + ITEMS_PER_SITEMAP));
  }
  if (chunks.length === 0) chunks.push([]);
  return chunks;
}

let cachedNames: string[] | null = null;
const cachedXml = new Map<string, string>();

export function getSitemapNames(): string[] {
  if (!cachedNames) {
    const itemFiles = getItemChunks().map((_, idx) => `items-${idx}.xml`);
    cachedNames = ["pages.xml", "hubs.xml", "tags.xml", ...itemFiles];
  }
  return cachedNames;
}

function buildUrlsetXml(entries: SitemapEntry[]): string {
  const parts: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ];
  for (const e of entries) {
    const hiUrl = `${SITE_URL}/hi${e.suffix}`;
    const enUrl = `${SITE_URL}/en${e.suffix}`;
    const alternates = [
      `    <xhtml:link rel="alternate" hreflang="hi" href="${xmlEscape(hiUrl)}" />`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${xmlEscape(enUrl)}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(hiUrl)}" />`,
    ].join("\n");

    for (const [loc, prio] of [
      [hiUrl, e.priorityHi],
      [enUrl, e.priorityEn],
    ] as const) {
      parts.push("  <url>");
      parts.push(`    <loc>${xmlEscape(loc)}</loc>`);
      parts.push(alternates);
      parts.push(`    <lastmod>${e.lastModified}</lastmod>`);
      parts.push(`    <changefreq>${e.changeFrequency}</changefreq>`);
      parts.push(`    <priority>${prio}</priority>`);
      parts.push("  </url>");
    }
  }
  parts.push("</urlset>");
  return parts.join("\n") + "\n";
}

export function getSitemapXml(name: string): string | null {
  if (cachedXml.has(name)) return cachedXml.get(name)!;
  if (!getSitemapNames().includes(name)) return null;

  let entries: SitemapEntry[] | null = null;
  if (name === "pages.xml") entries = getPagesEntries();
  else if (name === "hubs.xml") entries = getHubsEntries();
  else if (name === "tags.xml") entries = getTagsEntries();
  else {
    const m = name.match(/^items-(\d+)\.xml$/);
    if (m) {
      const chunks = getItemChunks();
      const idx = Number(m[1]);
      if (idx >= 0 && idx < chunks.length) entries = chunks[idx];
    }
  }
  if (!entries) return null;

  const xml = buildUrlsetXml(entries);
  cachedXml.set(name, xml);
  return xml;
}

export function getSitemapIndexXml(): string {
  const parts: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];
  for (const name of getSitemapNames()) {
    parts.push("  <sitemap>");
    parts.push(`    <loc>${xmlEscape(`${SITE_URL}/sitemaps/${name}`)}</loc>`);
    parts.push(`    <lastmod>${syncDate}</lastmod>`);
    parts.push("  </sitemap>");
  }
  parts.push("</sitemapindex>");
  return parts.join("\n") + "\n";
}
