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

/** Verbatim lines/sentences extracted from the official PDF notice — never paraphrased or invented. */
export interface PdfFacts {
  overview?: string[];
  eligibility?: string[];
  dates?: string[];
  fee?: string[];
  documents?: string[];
  process?: string[];
  contacts?: string[];
}

export interface ResourceLink {
  labelEn: string;
  labelHi: string;
  url: string;
}

export interface VideoItem {
  videoId: string;
  title: string;
  url: string;
  publishedAt: string;
  thumbnail: string;
  description: string;
}

export interface UpdateItem {
  id: string;
  slug: string;
  category: CategoryId;
  extraCategories?: CategoryId[];
  feedId?: string;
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
  /** Aggregator listing URL (e.g. SarkariResult.com post page) shown as a reference link */
  referenceUrl?: string;
  referenceName?: string;
  publishedAt?: string;
  lastDate?: string;
  deadlineIso?: string;
  examDate?: string;
  importantInfo: KeyValueInfo[];
  isPdf?: boolean;
  totalPosts?: number;
  payScale?: string;
  salaryText?: string;
  ageLimit?: string;
  qualifications?: string[];
  fetchedAt: string;
  categoryLabel?: string;
  // Present on curated evergreen official guides
  isGuide?: boolean;
  bodyEn?: string[];
  bodyHi?: string[];
  stepsEn?: string[];
  stepsHi?: string[];
  officialBodyEn?: string[];
  officialBodyHi?: string[];
  pdfFacts?: PdfFacts;
  /** Internal ingestion marker so scanned/empty PDFs are not re-downloaded every run */
  pdfFactsChecked?: boolean;
  resourceLinks?: ResourceLink[];
  /** Verified closing window from official PDF (e.g. correction window closing date) when distinct from lastDate */
  urgentDate?: { iso: string; labelEn: string; labelHi: string };
  tags?: string[];
  lastVerifiedLabel?: string;
  /** Curated item-specific FAQs used for both visible FAQ list and FAQPage JSON-LD (guides only) */
  customFaqs?: { qEn: string; qHi: string; aEn: string; aHi: string }[];
  /** Optional verified structured table (e.g. stage-wise scheme amounts & age limits) shown on detail page */
  stageTable?: {
    titleHi: string;
    titleEn: string;
    noteHi?: string;
    noteEn?: string;
    headersHi: string[];
    headersEn: string[];
    rowsHi: string[][];
    rowsEn: string[][];
    footerHi?: string;
    footerEn?: string;
  };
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
