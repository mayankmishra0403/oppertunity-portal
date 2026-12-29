import Link from "next/link";
import { BellRing, AlarmClock, ArrowUpRight } from "lucide-react";
import { ALL_ITEMS } from "@/lib/data";
import { getCategoryById, catShort } from "@/lib/categories";
import { formatDate } from "@/lib/i18n";
import { cleanItemTitle } from "@/lib/seo";
import type { Lang, UpdateItem } from "@/lib/types";

interface TickerEntry {
  key: string;
  href: string;
  catBadge: string;
  badgeClass: string;
  title: string;
  tagLabel: string;
  pillText: string;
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

function renderTrack(half: { entry: TickerEntry; cloneOfEntry: boolean; key: string }[], idPrefix: string) {
  return (
    <div className="ticker-track">
      <div className="ticker-half">
        {half.map(({ entry, cloneOfEntry, key }) => (
          <Link
            key={`${idPrefix}-a-${key}`}
            href={entry.href}
            tabIndex={cloneOfEntry ? -1 : undefined}
            className="mx-1.5 inline-flex h-8 items-center gap-2 rounded-full border border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50/70 px-3 text-xs shadow-2xs transition whitespace-nowrap"
          >
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ring-1 ring-inset ${entry.badgeClass}`}>
              {entry.catBadge}
            </span>
            <span className="max-w-[220px] sm:max-w-[320px] truncate font-medium text-slate-800">{entry.title}</span>
            {entry.tagLabel && (
              <span className="hidden md:inline text-[10px] font-medium text-slate-500">{entry.tagLabel}</span>
            )}
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                entry.urgentLevel === "today"
                  ? "bg-red-100 text-red-700"
                  : entry.urgentLevel === "soon"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-blue-50 text-blue-700"
              }`}
            >
              {entry.pillText}
            </span>
          </Link>
        ))}
      </div>
      <div className="ticker-half" aria-hidden="true">
        {half.map(({ entry, key }) => (
          <Link
            key={`${idPrefix}-b-${key}`}
            href={entry.href}
            tabIndex={-1}
            className="mx-1.5 inline-flex h-8 items-center gap-2 rounded-full border border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50/70 px-3 text-xs shadow-2xs transition whitespace-nowrap"
          >
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ring-1 ring-inset ${entry.badgeClass}`}>
              {entry.catBadge}
            </span>
            <span className="max-w-[220px] sm:max-w-[320px] truncate font-medium text-slate-800">{entry.title}</span>
            {entry.tagLabel && (
              <span className="hidden md:inline text-[10px] font-medium text-slate-500">{entry.tagLabel}</span>
            )}
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                entry.urgentLevel === "today"
                  ? "bg-red-100 text-red-700"
                  : entry.urgentLevel === "soon"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-blue-50 text-blue-700"
              }`}
            >
              {entry.pillText}
            </span>
          </Link>
        ))}
      </div>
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

  // 1) Latest published items
  const byNewest = [...live].sort((a, b) => {
    const ta = Date.parse(a.publishedAt || a.fetchedAt || "") || 0;
    const tb = Date.parse(b.publishedAt || b.fetchedAt || "") || 0;
    return tb - ta;
  });

  const latestEntries: TickerEntry[] = [];
  const seenLatest = new Set<string>();
  for (const item of byNewest) {
    if (latestEntries.length >= 14) break;
    if (seenLatest.has(item.slug)) continue;
    seenLatest.add(item.slug);
    const cat = getCategoryById(item.category);
    latestEntries.push({
      key: `l-${item.slug}`,
      href: `/${lang}/${item.category}/${item.slug}`,
      catBadge: catShort(cat, lang),
      badgeClass: cat.badgeClass,
      title: cleanItemTitle(item, lang),
      tagLabel: "",
      pillText: item.publishedAt ? formatDate(item.publishedAt, lang) : hi ? "नया अपडेट" : "New update",
      urgentLevel: "normal",
    });
  }

  // 2) Closing-soon (last date / urgent correction window) + upcoming exam dates
  interface ClosingCandidate {
    item: UpdateItem;
    iso: string;
    daysLeft: number;
    kind: "last" | "urgent" | "exam";
    customLabelEn?: string;
    customLabelHi?: string;
  }
  const closingCandidates: ClosingCandidate[] = [];
  const seenClosing = new Set<string>();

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

    if (!picked || seenClosing.has(item.slug)) continue;
    seenClosing.add(item.slug);
    closingCandidates.push({ item, ...picked });
  }

  closingCandidates.sort((a, b) => a.daysLeft - b.daysLeft || a.iso.localeCompare(b.iso));

  const closingEntries: TickerEntry[] = closingCandidates.slice(0, 14).map((c) => {
    const cat = getCategoryById(c.item.category);
    let tagLabel = "";
    let pillText = "";
    let urgentLevel: TickerEntry["urgentLevel"] = "normal";

    if (c.kind === "exam") {
      tagLabel = hi ? "परीक्षा:" : "Exam:";
      pillText = `${formatDate(c.iso, lang)} • ${
        hi ? `${c.daysLeft} दिन` : `${c.daysLeft}d`
      }`;
      urgentLevel = c.daysLeft <= 5 ? "soon" : "normal";
    } else {
      tagLabel =
        c.kind === "urgent"
          ? hi
            ? c.customLabelHi || "सुधार अंतिम तिथि:"
            : c.customLabelEn || "Window closes:"
          : hi
            ? "अंतिम तिथि:"
            : "Last date:";
      if (c.daysLeft === 0) {
        pillText = hi ? "आज अंतिम दिन" : "Closes Today";
        urgentLevel = "today";
      } else if (c.daysLeft === 1) {
        pillText = hi ? "कल अंतिम दिन" : "1 Day Left";
        urgentLevel = "today";
      } else {
        pillText = hi
          ? `${formatDate(c.iso, lang)} • ${c.daysLeft} दिन बाकी`
          : `${formatDate(c.iso, lang)} • ${c.daysLeft} days left`;
        urgentLevel = c.daysLeft <= 7 ? "soon" : "normal";
      }
    }

    return {
      key: `c-${c.item.slug}-${c.iso}`,
      href: `/${lang}/${c.item.category}/${c.item.slug}`,
      catBadge: catShort(cat, lang),
      badgeClass: cat.badgeClass,
      title: cleanItemTitle(c.item, lang),
      tagLabel,
      pillText,
      urgentLevel,
    };
  });

  const latestHalf = buildHalf(latestEntries);
  const closingHalf = buildHalf(closingEntries);

  return (
    <div className="space-y-3">
      {/* Banner 1: Latest updates — moves left */}
      {latestHalf.length > 0 && (
        <div className="flex items-stretch h-12 rounded-2xl bg-white border border-blue-200 shadow-sm overflow-hidden">
          <div className="shrink-0 flex items-center gap-2 bg-gradient-to-r from-[#0c1f4a] to-blue-700 text-white px-3 sm:px-4 z-10">
            <BellRing className="w-4 h-4 text-amber-300 shrink-0" />
            <div className="leading-tight">
              <div className="text-xs font-bold whitespace-nowrap">
                {hi ? "नवीनतम अपडेट" : "Latest Updates"}
              </div>
              <div className="hidden sm:block text-[9px] text-blue-100/80 whitespace-nowrap">
                {hi ? "रुकने के लिए होवर करें" : "Hover to pause"}
              </div>
            </div>
          </div>
          <section aria-label={hi ? "नवीनतम सरकारी अपडेट रनिंग बैनर" : "Latest official updates running banner"} className="ticker-viewport bg-gradient-to-r from-blue-50/40 to-white">
            {renderTrack(latestHalf, "latest")}
          </section>
        </div>
      )}

      {/* Banner 2: Last date / exam soon — moves right */}
      {closingHalf.length > 0 && (
        <div className="flex items-stretch h-12 rounded-2xl bg-white border border-amber-200 shadow-sm overflow-hidden">
          <div className="shrink-0 flex items-center gap-2 bg-gradient-to-r from-red-600 to-amber-600 text-white px-3 sm:px-4 z-10">
            <AlarmClock className="w-4 h-4 text-white shrink-0" />
            <div className="leading-tight">
              <div className="text-xs font-bold whitespace-nowrap">
                {hi ? "अंतिम तिथि पास है" : "Closing Soon"}
              </div>
              <div className="hidden sm:block text-[9px] text-amber-50/90 whitespace-nowrap">
                {hi ? "आवेदन / परीक्षा समय सीमा" : "Last date & exam dates"}
              </div>
            </div>
          </div>
          <section aria-label={hi ? "अंतिम तिथि पास अपडेट रनिंग बैनर" : "Closing soon deadlines running banner"} className="ticker-viewport ticker-reverse bg-gradient-to-r from-amber-50/50 to-white">
            {renderTrack(closingHalf, "closing")}
          </section>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 px-1">
        <span>
          {hi
            ? "पट्टी को रोकने के लिए उस पर माउस रखें या टैप/फोकस करें • सभी लिंक सीधे पूरी जानकारी वाले पेज पर जाते हैं"
            : "Hover, focus or touch a banner to pause • Every link opens the full detail page"}
        </span>
        <span className="inline-flex items-center gap-2">
          <Link href={`/${lang}/jobs`} className="inline-flex items-center gap-0.5 text-blue-700 hover:underline font-medium">
            {hi ? "भर्ती" : "Jobs"} <ArrowUpRight className="w-3 h-3" />
          </Link>
          <span>•</span>
          <Link href={`/${lang}/admit-cards`} className="inline-flex items-center gap-0.5 text-blue-700 hover:underline font-medium">
            {hi ? "प्रवेश पत्र" : "Admit Cards"} <ArrowUpRight className="w-3 h-3" />
          </Link>
        </span>
      </div>
    </div>
  );
}
