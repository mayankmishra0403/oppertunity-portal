export type Lang = "en" | "hi";

export type CategoryId =
  | "jobs"
  | "results"
  | "admit-cards"
  | "schemes"
  | "exams"
  | "notifications";

export interface KeyValueInfo {
  labelEn: string;
  labelHi: string;
  value: string;
}

export interface UpdateItem {
  id: string;
  slug: string;
  category: CategoryId;
  extraCategories?: CategoryId[];
  titleEn: string;
  titleHi: string;
  originalTitle: string;
  sourceLanguage: "en" | "hi";
  summaryEn: string;
  summaryHi: string;
  excerptEn?: string;
  excerptHi?: string;
  organization: string;
  sourceName: string;
  sourceUrl: string;
  applyUrl?: string;
  noticeUrl?: string;
  publishedAt?: string;
  lastDate?: string;
  deadlineIso?: string;
  examDate?: string;
  importantInfo: KeyValueInfo[];
  isPdf?: boolean;
  fetchedAt: string;
  categoryLabel?: string;
  // Present on curated evergreen official guides
  isGuide?: boolean;
  bodyEn?: string[];
  bodyHi?: string[];
  stepsEn?: string[];
  stepsHi?: string[];
  tags?: string[];
  lastVerifiedLabel?: string;
}

export interface TrendItem {
  title: string;
  link: string;
  traffic: string;
  pubDate: string;
}

export interface SourceMeta {
  id: string;
  name: string;
  url: string;
  domain: string;
  categoryHint: string;
  official: boolean;
  status: "ok" | "error" | "empty" | "cached";
  itemsCount: number;
  durationMs: number;
  fetchedAt: string;
  error: string | null;
}

export interface IngestMeta {
  lastRunAt: string;
  durationMs: number;
  totalItems: number;
  categoryCounts: Record<string, number>;
  sources: SourceMeta[];
}
