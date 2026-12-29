import type { Metadata } from "next";
import type { Lang, UpdateItem } from "./types";
import { getCategoryBySlug, catShort } from "./categories";
import { SITE_NAME, SITE_URL } from "./i18n";

export const LOGO_PNG_URL = `${SITE_URL}/logo-512.png`;
export const DEFAULT_LOCALE: Lang = "hi";

/**
 * Reciprocal hreflang map. Hindi is the default language (`x-default` -> /hi...),
 * while /en... remains fully indexable and linked for English users/searchers.
 */
export function languageAlternates(suffix: string): Record<string, string> {
  return {
    hi: `/hi${suffix}`,
    en: `/en${suffix}`,
    "x-default": `/hi${suffix}`,
  };
}

export function buildAlternates(lang: Lang, suffix: string): Metadata["alternates"] {
  return {
    canonical: `/${lang}${suffix}`,
    languages: languageAlternates(suffix),
    types: {
      "application/rss+xml": `${SITE_URL}/feed.xml`,
    },
  };
}

export function fullRobots(): NonNullable<Metadata["robots"]> {
  return {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  };
}

export function ogImages(lang: Lang): NonNullable<NonNullable<Metadata["openGraph"]>["images"]> {
  const alt =
    lang === "hi"
      ? "Opportunity — सरकारी नौकरी, रिजल्ट, प्रवेश पत्र और योजनाएं"
      : "Opportunity — Sarkari Jobs, Results, Admit Cards & Schemes";
  return [
    { url: "/og-image.png", width: 1200, height: 630, alt },
    { url: "/og-image-4x3.png", width: 1200, height: 900, alt },
    { url: "/og-image-1x1.png", width: 1080, height: 1080, alt },
  ];
}

interface PageMetaOptions {
  lang: Lang;
  suffix: string; // path after language prefix, e.g. "" or "/jobs" or "/jobs/my-slug"
  title: string | { absolute: string };
  description: string;
  ogType?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  index?: boolean;
}

/**
 * Returns a COMPLETE Metadata object. Next.js shallowly merges metadata across
 * segments (overwriting nested `openGraph` / `robots` objects entirely), so every
 * page that sets openGraph or robots must include all fields explicitly.
 */
export function buildPageMetadata(opts: PageMetaOptions): Metadata {
  const {
    lang,
    suffix,
    title,
    description,
    ogType = "website",
    publishedTime,
    modifiedTime,
    section,
    index = true,
  } = opts;

  const ogTitle = typeof title === "string" ? `${title} | ${SITE_NAME}` : title.absolute;

  return {
    title,
    description,
    alternates: buildAlternates(lang, suffix),
    openGraph: {
      type: ogType,
      siteName: SITE_NAME,
      locale: lang === "hi" ? "hi_IN" : "en_IN",
      alternateLocale: lang === "hi" ? ["en_IN"] : ["hi_IN"],
      title: ogTitle,
      description,
      url: `/${lang}${suffix}`,
      images: ogImages(lang),
      ...(ogType === "article"
        ? {
            ...(publishedTime ? { publishedTime } : {}),
            ...(modifiedTime ? { modifiedTime } : {}),
            ...(section ? { section } : {}),
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: ["/og-image.png"],
    },
    robots: index
      ? fullRobots()
      : { index: false, follow: true },
  };
}

/** Truncate on a word boundary (never mid-word or mid-surrogate) to fit search snippets. */
export function cleanWordTruncate(text: string, maxLen: number, ellipsis = false): string {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;

  let end = maxLen;
  // Avoid splitting UTF-16 surrogate pair (e.g. emoji)
  const code = clean.charCodeAt(maxLen);
  if (code >= 0xd800 && code <= 0xdbff) end = maxLen - 1;

  const rough = clean.slice(0, end);
  const lastSpace = rough.lastIndexOf(" ");
  let out = lastSpace >= Math.floor(maxLen * 0.55) ? rough.slice(0, lastSpace) : rough;
  out = out.replace(/[\s,;:–—\-\/(|"'“”‘’]+$/u, "").trim();
  return ellipsis ? `${out}…` : out;
}

/** Convert YYYY-MM-DD to ISO-8601 datetime with IST offset for schema.org / OG. */
export function toIsoWithTz(value?: string): string | undefined {
  if (!value) return undefined;
  const v = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return `${v}T00:00:00+05:30`;
  if (Number.isNaN(Date.parse(v))) return undefined;
  return v;
}

/** Clean, faithful display title for an item in a given language UI. */
export function cleanItemTitle(item: UpdateItem, lang: Lang): string {
  const raw =
    lang === "hi"
      ? item.titleHi || item.originalTitle
      : item.sourceLanguage === "hi"
        ? item.titleHi || item.originalTitle
        : item.titleEn || item.originalTitle;
  return (raw || item.originalTitle)
    .replace(/\s*—\s*सरकारी अपडेट$/u, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Middle-ellipsis truncate so distinguishing tail tokens (Advt No., exam code, year) survive. */
export function truncateMiddle(text: string, maxLen: number): string {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const budget = Math.max(20, maxLen - 1);
  const headLen = Math.ceil(budget * 0.56);
  const tailLen = budget - headLen;

  let head = clean.slice(0, headLen);
  const spHead = head.lastIndexOf(" ");
  if (spHead > headLen * 0.6) head = head.slice(0, spHead);
  head = head.replace(/[\s,;:–—\-(/]+$/u, "");

  let tail = clean.slice(clean.length - tailLen);
  const spTail = tail.indexOf(" ");
  if (spTail !== -1 && spTail < tailLen * 0.45) tail = tail.slice(spTail + 1);
  tail = tail.replace(/^[\s,;:–—\-)/]+/u, "");

  return `${head}…${tail}`;
}

/** High-CTR, unique meta description preserving title tail (Advt No/post), last date and official domain. */
export function itemMetaDescription(item: UpdateItem, lang: Lang): string {
  const summary =
    (lang === "hi"
      ? item.summaryHi || item.summaryEn || item.originalTitle
      : item.summaryEn || item.summaryHi || item.originalTitle) || item.originalTitle;

  if (item.isGuide) return cleanWordTruncate(summary, 158, true);

  let host = "";
  try {
    host = new URL(item.sourceUrl).hostname.replace(/^www\./, "");
  } catch {
    host = item.sourceName || "official portal";
  }

  const cat = getCategoryBySlug(item.category);
  const catLabel = cat ? catShort(cat, lang) : lang === "hi" ? "सरकारी" : "Official";
  const lastDate = item.lastDate && item.lastDate !== "NA" ? item.lastDate : undefined;
  const pubShort = item.publishedAt ? item.publishedAt.slice(0, 10) : undefined;
  const titleClean = cleanItemTitle(item, lang) || item.originalTitle;

  const datePart =
    lastDate
      ? lang === "hi"
        ? `, अंतिम तिथि ${lastDate}`
        : `, last date ${lastDate}`
      : pubShort
        ? lang === "hi"
          ? `, तिथि ${pubShort}`
          : `, dated ${pubShort}`
        : "";

  if (lang === "hi") {
    const tail = ` | ${catLabel} सूचना${datePart} — आधिकारिक PDF: ${host}`;
    const budget = Math.max(50, 158 - tail.length);
    return truncateMiddle(titleClean, budget) + tail;
  }
  const tail = ` | Official ${catLabel} notice${datePart} — PDF: ${host}`;
  const budget = Math.max(50, 158 - tail.length);
  return truncateMiddle(titleClean, budget) + tail;
}

/** Shared Organization / publisher JSON-LD reference with valid logo dimensions. */
export function organizationLd() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: LOGO_PNG_URL,
      width: 512,
      height: 512,
    },
  };
}
