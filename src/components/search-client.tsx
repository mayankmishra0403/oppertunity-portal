"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, ExternalLink } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { searchItems, getCategoryCount } from "@/lib/data";
import { ui } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { UpdateCard } from "@/components/update-row";
import { AdSlot } from "@/components/ad-slot";
import { OfficialPortalsCard } from "@/components/sidebar-widgets";

function readState(params: URLSearchParams | Readonly<URLSearchParams>) {
  const rawQ = (params.get("q") || "").slice(0, 160);
  const rawCat = params.get("category") || "all";
  const category = rawCat === "all" || CATEGORIES.some((c) => c.slug === rawCat) ? rawCat : "all";
  return { key: params.toString(), input: rawQ, q: rawQ, category };
}

export function SearchClient({ lang }: { lang: Lang }) {
  const params = useSearchParams();
  const [state, setState] = useState(() => readState(params));

  // Sync with URL changes (back/forward, history API, links) without effects
  if (state.key !== params.toString()) {
    setState(readState(params));
  }

  const t = ui(lang);
  const results = useMemo(() => searchItems(state.q, { category: state.category }), [state.q, state.category]);

  function pushQuery(nextQ: string, nextCat: string) {
    const sp = new URLSearchParams();
    if (nextQ.trim()) sp.set("q", nextQ.trim());
    if (nextCat !== "all") sp.set("category", nextCat);
    const qs = sp.toString();
    const url = `/${lang}/search${qs ? `?${qs}` : ""}`;
    window.history.pushState(null, "", url);
    setState({ key: new URLSearchParams(qs).toString(), input: nextQ, q: nextQ, category: nextCat });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 pb-8">
      <Breadcrumbs lang={lang} items={[{ label: lang === "hi" ? "खोज" : "Search" }]} />

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          {lang === "hi" ? "सरकारी अपडेट खोजें" : "Search Sarkari Updates"}
        </h1>
        <p className="text-sm text-slate-500 mt-1.5">
          {lang === "hi"
            ? "सभी आधिकारिक श्रेणियों में एक साथ खोजें — जॉब्स, रिजल्ट, प्रवेश पत्र और योजनाएं।"
            : "Search across all official categories — jobs, results, admit cards and schemes."}
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            pushQuery(state.input, state.category);
          }}
          className="mt-5 flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              name="q"
              value={state.input}
              onChange={(e) => {
                const value = e.target.value;
                setState({ ...state, input: value, q: value });
              }}
              placeholder={t.searchPlaceholder}
              className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm text-slate-900"
            />
          </div>
          <button
            type="submit"
            className="px-7 py-3.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm shadow-sm transition"
          >
            {t.searchBtn}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => pushQuery(state.q, "all")}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition ${
              state.category === "all"
                ? "bg-blue-700 text-white border-blue-700"
                : "bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300"
            }`}
          >
            {lang === "hi" ? "सभी श्रेणियां" : "All Categories"}
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => pushQuery(state.q, c.slug)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition ${
                state.category === c.slug
                  ? "bg-blue-700 text-white border-blue-700"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300"
              }`}
            >
              {lang === "hi" ? c.shortHi : c.shortEn} ({getCategoryCount(c.id)})
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <p className="text-slate-600">
              {state.q.trim() ? (
                <>
                  <strong className="text-slate-900">{results.length}</strong>{" "}
                  {lang === "hi" ? "परिणाम मिले:" : "results for"}{" "}
                  <span className="font-semibold text-blue-700">&ldquo;{state.q}&rdquo;</span>
                </>
              ) : (
                <span>{lang === "hi" ? "नवीनतम आधिकारिक अपडेट" : "Showing latest official updates"}</span>
              )}
            </p>
          </div>

          {results.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
              <p className="text-lg font-bold text-slate-800">{t.noResults}</p>
              <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">{t.noResultsHint}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {CATEGORIES.map((c) => (
                  <Link
                    key={c.id}
                    href={`/${lang}/${c.slug}`}
                    className="px-4 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition"
                  >
                    {lang === "hi" ? c.nameHi : c.nameEn}
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <>
              {results.slice(0, 40).map((item, idx) => (
                <div key={item.slug} className="space-y-4">
                  <UpdateCard item={item} lang={lang} />
                  {idx === 5 && <AdSlot minHeight={90} />}
                </div>
              ))}
            </>
          )}
        </div>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-5">
            <h2 className="text-sm font-bold text-blue-950 mb-2 flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-blue-700" />
              {lang === "hi" ? "सीधे आधिकारिक पोर्टल पर भी जांचें" : "Also check official portals directly"}
            </h2>
            <p className="text-xs text-blue-900/75 leading-relaxed">
              {lang === "hi"
                ? "हर सरकारी संगठन (जैसे SSC या Railway) की वेबसाइट हमारे स्वचालित फ़ीड में नहीं होती। वास्तविक समय की सूचना के लिए आधिकारिक वेबसाइट भी देखें।"
                : "Not every recruiting body's website allows automated fetching. For real-time notices from SSC or Railways, open their official portals directly."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href="https://ssc.gov.in/"
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white border border-blue-200 text-blue-800 hover:bg-blue-100"
              >
                SSC ↗
              </a>
              <a
                href="https://www.rrbapply.gov.in/"
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white border border-blue-200 text-blue-800 hover:bg-blue-100"
              >
                Railway RRB ↗
              </a>
              <a
                href="https://www.pib.gov.in/"
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white border border-blue-200 text-blue-800 hover:bg-blue-100"
              >
                PIB ↗
              </a>
            </div>
          </div>
          <OfficialPortalsCard lang={lang} />
        </aside>
      </div>
    </div>
  );
}
