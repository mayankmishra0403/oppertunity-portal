import { ALL_ITEMS, INGEST_META, getItemsByCategory } from "./data";
import { getItemTags } from "./keywords";
import { SITE_URL } from "./i18n";
import type { CategoryId, UpdateItem } from "./types";

export const PUBLIC_API_ENDPOINTS = [
  "latest",
  "all",
  "jobs",
  "results",
  "admit-cards",
  "schemes",
  "exams",
  "notifications",
] as const;

export type PublicApiEndpoint = (typeof PUBLIC_API_ENDPOINTS)[number];

export interface PublicApiItem {
  id: string;
  slug: string;
  url: string;
  urlHi: string;
  urlEn: string;
  category: CategoryId;
  extraCategories: CategoryId[];
  titleEn: string;
  titleHi: string;
  originalTitle: string;
  organization: string;
  publishedAt: string | null;
  lastDate: string | null;
  deadlineIso: string | null;
  examDate: string | null;
  totalPosts: number | null;
  payScale: string | null;
  ageLimit: string | null;
  qualifications: string[];
  summaryEn: string;
  summaryHi: string;
  applyUrl: string | null;
  noticeUrl: string | null;
  sourceUrl: string | null;
  sourceName: string | null;
  referenceUrl: string | null;
  referenceName: string | null;
  tags: string[];
  isGuide: boolean;
}

export function toPublicApiItem(item: UpdateItem): PublicApiItem {
  const primaryPath = `/${item.category}/${item.slug}`;
  return {
    id: item.id,
    slug: item.slug,
    url: `${SITE_URL}/hi${primaryPath}`,
    urlHi: `${SITE_URL}/hi${primaryPath}`,
    urlEn: `${SITE_URL}/en${primaryPath}`,
    category: item.category,
    extraCategories: item.extraCategories || [],
    titleEn: item.titleEn || item.originalTitle,
    titleHi: item.titleHi || item.originalTitle,
    originalTitle: item.originalTitle || item.titleEn,
    organization: item.organization,
    publishedAt: item.publishedAt || null,
    lastDate: item.lastDate || null,
    deadlineIso: item.deadlineIso || null,
    examDate: item.examDate && item.examDate !== "NA" ? item.examDate : null,
    totalPosts: typeof item.totalPosts === "number" ? item.totalPosts : null,
    payScale: item.payScale || item.salaryText || null,
    ageLimit: item.ageLimit || null,
    qualifications: item.qualifications || [],
    summaryEn: item.summaryEn || "",
    summaryHi: item.summaryHi || "",
    applyUrl: item.applyUrl || null,
    noticeUrl: item.noticeUrl || null,
    sourceUrl: item.sourceUrl || null,
    sourceName: item.sourceName || null,
    referenceUrl: item.referenceUrl || null,
    referenceName: item.referenceName || null,
    tags: getItemTags(item).slice(0, 20),
    isGuide: Boolean(item.isGuide),
  };
}

function sortByDateDesc(items: UpdateItem[]): UpdateItem[] {
  return [...items].sort((a, b) => {
    const ta = Date.parse(a.publishedAt || a.fetchedAt || "") || 0;
    const tb = Date.parse(b.publishedAt || b.fetchedAt || "") || 0;
    return tb - ta;
  });
}

export function getPublicApiItems(endpointKey: string): UpdateItem[] | null {
  if (endpointKey === "latest") {
    return sortByDateDesc(ALL_ITEMS.filter((i) => !i.isGuide)).slice(0, 100);
  }
  if (endpointKey === "all") {
    return sortByDateDesc(ALL_ITEMS);
  }
  if ((PUBLIC_API_ENDPOINTS as readonly string[]).includes(endpointKey)) {
    return getItemsByCategory(endpointKey as CategoryId, { includeGuides: false, sort: "newest" });
  }
  return null;
}

export function buildPublicApiPayload(endpointKey: string) {
  const items = getPublicApiItems(endpointKey);
  if (!items) return null;
  return {
    success: true as const,
    endpoint: endpointKey,
    count: items.length,
    updatedAt: INGEST_META.lastRunAt,
    source: "Opportunity (oppertunity.xyz)",
    sourceUrl: SITE_URL,
    data: items.map(toPublicApiItem),
  };
}
