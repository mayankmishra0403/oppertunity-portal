import Link from "next/link";
import { ALL_ITEMS } from "@/lib/data";
import { getCategoryById, catShort } from "@/lib/categories";
import { formatDate } from "@/lib/i18n";
import { cleanItemTitle } from "@/lib/seo";
import type { Lang, UpdateItem } from "@/lib/types";

interface TickerEntry {
  key: string;
  href: string;
  catLabel: string;
  title: string;
  tagLabel: string;
  dateText: string;
  urgentLevel: "today" | "soon" | "normal";
}

const MONTH_SHORT: Record<string, string> = {
  jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
  jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
};

/** Parse strict, explicit dates only (YYYY-MM-DD, DD/MM/YYYY, DD-Mon-YYYY, DD Mon YYYY) — never guess. */
function parseExplicitIso(raw?: string): string | null {
  if (!raw) return null;
  const s = raw.trim();
  const iso = s.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const dmy = s.match(/\b(\d{1,2})[./-](\d{1,2})[./-](20\d{2})\b/);
  if (dmy) {
    const dd = Number(dmy[1]);
    const mm = Number(dmy[2]);
    if (dd >= 1 && dd <= 31 && mm >= 1 && mm <= 12) {
      return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
    }
  }
  const dMon = s.match(/\b(\d{1,2})\s*[-/\s]\s*([A-Za-z]{3})[a-z]*\s*[-/\s]\s*(20\d{2})\b/);
  if (dMon) {
    const mm = MONTH_SHORT[dMon[2].slice(0, 3).toLowerCase()];
    if (mm) return `${dMon[3]}-${mm}-${dMon[1].padStart(2, "0")}`;
  }
  return null;
}

function daysBetween(fromIso: string, toIso: string): number {
  const a = Date.parse(`${fromIso}T00:00:00Z`);
  const b = Date.parse(`${toIso}T00:00:00Z`);
  return Math.round((b - a) / 86400000);
}

function buildHalf(entries: TickerEntry[]) {
  if (entries.length === 0) return [];
  const repeats = Math.max(1, Math.ceil(8 / entries.length));
  const out: { entry: TickerEntry; cloneOfEntry: boolean; key: string }[] = [];
  for (let r = 0; r < repeats; r++) {
    for (let i = 0; i < entries.length; i++) {
      out.push({ entry: entries[i], cloneOfEntry: r > 0, key: `${entries[i].key}-${r}-${i}` });
    }
  }
  return out;
}

function renderHalf(
  half: { entry: TickerEntry; cloneOfEntry: boolean; key: string }[],
  idPrefix: string,
  hidden: boolean
) {
  return (
    <div className="ticker-half" aria-hidden={hidden ? "true" : undefined}>
      {half.map(({ entry, cloneOfEntry, key }) => (
        <Link
          key={`${idPrefix}-${hidden ? "b" : "a"}-${key}`}
          href={entry.href}
          tabIndex={cloneOfEntry || hidden ? -1 : undefined}
          className="inline-flex h-11 items-center gap-2.5 border-r border-[#E3DFD5] px-4 text-xs hover:bg-[#F2EFE8] transition whitespace-nowrap"
        >
          <span className="text-[11px] font-semibold text-[#12315B]">[{entry.catLabel}]</span>
          <span className="max-w-[200px] sm:max-w-[320px] truncate font-medium text-[#17191C]">
            {entry.title}
          </span>
          {entry.tagLabel && (
            <span className="hidden md:inline text-[11px] text-[#6B665D]">{entry.tagLabel}</span>
          )}
          <span
            className={`text-[11px] tabular-nums ${
              entry.urgentLevel === "today"
                ? "font-bold text-[#B4341B]"
                : entry.urgentLevel === "soon"
                  ? "font-semibold text-[#B4341B]"
                  : "text-[#57534A]"
            }`}
          >
            {entry.dateText}
          </span>
        </Link>
      ))}
    </div>
  );
}

function renderTrack(
  half: { entry: TickerEntry; cloneOfEntry: boolean; key: string }[],
  idPrefix: string
) {
  return (
    <div className="ticker-track">
      {renderHalf(half, idPrefix, false)}
      {renderHalf(half, idPrefix, true)}
    </div>
  );
}

export function RunningTickers({ lang }: { lang: Lang }) {
  const hi = lang === "hi";
  // IST calendar date — stable & deterministic for the current IST day
  const istToday = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const live = ALL_ITEMS.filter((i) => !i.isGuide);

  const byNewest = [...live].sort((a, b) => {
    const ta = Date.parse(a.publishedAt || a.fetchedAt || "") || 0;
    const tb = Date.parse(b.publishedAt || b.fetchedAt || "") || 0;
    return tb - ta;
  });

  const combined: TickerEntry[] = [];
  const seen = new Set<string>();

  // First a handful of genuinely closing-soon items (strictly parsed dates only), then latest published
  interface ClosingCandidate {
    item: UpdateItem;
    iso: string;
    daysLeft: number;
    kind: "last" | "urgent" | "exam";
    customLabelEn?: string;
    customLabelHi?: string;
  }
  const closingCandidates: ClosingCandidate[] = [];

  for (const item of live) {
    let picked: Omit<ClosingCandidate, "item"> | null = null;
    const lastIso = item.deadlineIso || parseExplicitIso(item.lastDate);
    if (lastIso && lastIso >= istToday) {
      picked = { iso: lastIso, daysLeft: daysBetween(istToday, lastIso), kind: "last" };
    }
    if (!picked && item.urgentDate?.iso && item.urgentDate.iso >= istToday) {
      picked = {
        iso: item.urgentDate.iso,
        daysLeft: daysBetween(istToday, item.urgentDate.iso),
        kind: "urgent",
        customLabelEn: item.urgentDate.labelEn,
        customLabelHi: item.urgentDate.labelHi,
      };
    }
    if (!picked) {
      const examIso = parseExplicitIso(item.examDate);
      if (examIso && examIso >= istToday) {
        picked = { iso: examIso, daysLeft: daysBetween(istToday, examIso), kind: "exam" };
      }
    }
    if (!picked || seen.has(item.slug)) continue;
    seen.add(item.slug);
    closingCandidates.push({ item, ...picked });
  }

  closingCandidates.sort((a, b) => a.daysLeft - b.daysLeft || a.iso.localeCompare(b.iso));

  for (const c of closingCandidates.slice(0, 5)) {
    const cat = getCategoryById(c.item.category);
    const tagLabel =
      c.kind === "exam"
        ? hi
          ? "परीक्षा"
          : "Exam"
        : c.kind === "urgent"
          ? hi
            ? c.customLabelHi || "समय सीमा"
            : c.customLabelEn || "Window closes"
          : hi
            ? "अंतिम तिथि"
            : "Last date";
    const dateText =
      c.daysLeft === 0
        ? hi
          ? "आज अंतिम दिन"
          : "Closes today"
        : hi
          ? `${formatDate(c.iso, lang)} (${c.daysLeft} दिन)`
          : `${formatDate(c.iso, lang)} (${c.daysLeft}d)`;
    combined.push({
      key: `c-${c.item.slug}`,
      href: `/${lang}/${c.item.category}/${c.item.slug}`,
      catLabel: catShort(cat, lang),
      title: cleanItemTitle(c.item, lang),
      tagLabel,
      dateText,
      urgentLevel: c.daysLeft <= 2 ? "today" : "soon",
    });
  }

  for (const item of byNewest) {
    if (combined.length >= 16) break;
    if (seen.has(item.slug)) continue;
    seen.add(item.slug);
    const cat = getCategoryById(item.category);
    combined.push({
      key: `l-${item.slug}`,
      href: `/${lang}/${item.category}/${item.slug}`,
      catLabel: catShort(cat, lang),
      title: cleanItemTitle(item, lang),
      tagLabel: "",
      dateText: item.publishedAt ? formatDate(item.publishedAt, lang) : hi ? "नया" : "New",
      urgentLevel: "normal",
    });
  }

  const half = buildHalf(combined);
  if (half.length === 0) return null;

  return (
    <div className="flex items-stretch h-11 rounded-[3px] bg-white border border-[#C9C3B8] overflow-hidden">
      <div className="shrink-0 flex items-center bg-[#12315B] text-white px-3 sm:px-4 z-10">
        <span className="text-xs font-semibold whitespace-nowrap">
          {hi ? "ताज़ा सूची" : "Live Feed"}
        </span>
      </div>
      <section
        aria-label={hi ? "नवीनतम सरकारी अपडेट सूची" : "Latest official updates feed"}
        className="ticker-viewport !h-11 bg-white"
      >
        {renderTrack(half, "desk")}
      </section>
    </div>
  );
}
