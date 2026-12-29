"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import type { Lang, UpdateItem } from "@/lib/types";
import { ui } from "@/lib/i18n";
import { UpdateCard } from "./update-row";
import { AdSlot } from "./ad-slot";

export function CategoryBrowser({
  lang,
  items,
  guides,
  sources,
}: {
  lang: Lang;
  items: UpdateItem[];
  guides: UpdateItem[];
  sources: string[];
}) {
  const [q, setQ] = useState("");
  const [source, setSource] = useState("all");
  const [sort, setSort] = useState<"newest" | "deadline">("newest");
  const [visibleCount, setVisibleCount] = useState(24);
  const t = ui(lang);

  const filtered = useMemo(() => {
    const query = q.normalize("NFC").trim().toLowerCase();
    const tokens = query.split(/\s+/).filter(Boolean);

    let list = items.filter((item) => {
      if (source !== "all") {
        const s = (item.organization + " " + item.sourceName).toLowerCase();
        if (!s.includes(source.toLowerCase())) return false;
      }
      if (!query) return true;
      const hay = (
        item.titleEn +
        " " +
        item.titleHi +
        " " +
        item.originalTitle +
        " " +
        item.organization +
        " " +
        item.summaryEn +
        " " +
        item.summaryHi
      )
        .normalize("NFC")
        .toLowerCase();
      return tokens.some((tok) => hay.includes(tok));
    });

    if (sort === "deadline") {
      // Pure reference timestamp derived from the last ingestion sync time (no Date.now() during render)
      const refNow = items.reduce((max, i) => {
        const t = i.fetchedAt ? Date.parse(i.fetchedAt) : 0;
        return Number.isFinite(t) && t > max ? t : max;
      }, 0);
      const now = refNow - 86400000;
      list = [...list].sort((a, b) => {
        const ta = a.deadlineIso ? Date.parse(a.deadlineIso) : NaN;
        const tb = b.deadlineIso ? Date.parse(b.deadlineIso) : NaN;
        const da = Number.isFinite(ta) ? ta : Number.MAX_SAFE_INTEGER;
        const db = Number.isFinite(tb) ? tb : Number.MAX_SAFE_INTEGER;
        const aOpen = da >= now ? 0 : 1;
        const bOpen = db >= now ? 0 : 1;
        if (aOpen !== bOpen) return aOpen - bOpen;
        return da - db;
      });
    }

    return list;
  }, [items, q, source, sort]);

  return (
    <div className="space-y-6">
      {/* Filter toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setVisibleCount(24);
              }}
              placeholder={lang === "hi" ? "इस श्रेणी में खोजें (जैसे NTA, SBI, UPSC)…" : "Filter this category (e.g. NTA, SBI, UPSC)…"}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none text-sm text-slate-900"
            />
          </div>
          <div className="flex flex-wrap gap-2.5">
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              aria-label="Filter by source"
              className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 outline-none focus:border-blue-400"
            >
              <option value="all">{t.filterAll}</option>
              {sources.map((s) => (
                <option key={s} value={s}>
                  {s.length > 32 ? s.slice(0, 32) + "…" : s}
                </option>
              ))}
            </select>
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 mx-2" />
              <button
                type="button"
                onClick={() => setSort("newest")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  sort === "newest" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t.sortNewest}
              </button>
              <button
                type="button"
                onClick={() => setSort("deadline")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  sort === "deadline" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t.sortDeadline}
              </button>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
          <span>
            {filtered.length} {lang === "hi" ? "आधिकारिक अपडेट मिले" : "official updates found"}
          </span>
          <span>{lang === "hi" ? "नोट: तारीख व स्टेटस की पुष्टि आधिकारिक सूचना से करें।" : "Always verify dates on the official notice."}</span>
        </div>
      </div>

      {/* Results list */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <p className="text-base font-semibold text-slate-800">{t.noResults}</p>
          <p className="text-sm text-slate-500 mt-2">{t.noResultsHint}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.slice(0, visibleCount).map((item, idx) => (
            <div key={item.slug} className="space-y-3">
              <UpdateCard item={item} lang={lang} />
              {idx === 5 && <AdSlot className="my-2" minHeight={90} />}
            </div>
          ))}
        </div>
      )}

      {visibleCount < filtered.length && (
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 24)}
            className="px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm shadow-sm transition"
          >
            {t.loadMore} ({filtered.length - visibleCount} {lang === "hi" ? "बाकी" : "more"})
          </button>
        </div>
      )}

      {/* Evergreen official guides */}
      {guides.length > 0 && (
        <section className="pt-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">{t.guidesSection}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{t.guidesSub}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {guides.map((g) => (
              <UpdateCard key={g.slug} item={g} lang={lang} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
