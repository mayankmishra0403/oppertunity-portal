"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ArrowRight } from "lucide-react";
import type { Lang } from "@/lib/types";
import { getCategoryById, catShort } from "@/lib/categories";
import { searchItems } from "@/lib/data";

export function HeroSearch({ lang }: { lang: Lang }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const trimmed = query.trim();

  const visibleResults = useMemo(
    () => (trimmed.length >= 2 ? searchItems(trimmed).slice(0, 6) : []),
    [trimmed]
  );

  function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    setOpen(false);
    router.push(`/${lang}/search?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <div className="relative w-full max-w-2xl">
      <form
        onSubmit={handleSubmit}
        className="flex items-center bg-white rounded-2xl shadow-xl shadow-slate-950/20 p-1.5 ring-1 ring-white/20 focus-within:ring-4 focus-within:ring-blue-400/40 transition"
      >
        <div className="pl-3.5 pr-2 text-blue-600">
          <Search className="w-5 h-5" />
        </div>
        <input
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder={lang === "hi" ? "SSC, NTA, UPSC, बैंक भर्ती, रिजल्ट, योजना खोजें…" : "Search SSC, NTA, UPSC, Bank Jobs, Result, Yojana…"}
          aria-label={lang === "hi" ? "सरकारी अपडेट खोजें" : "Search sarkari updates"}
          className="flex-1 bg-transparent outline-none text-slate-900 placeholder:text-slate-400 text-[15px] py-2.5 min-w-0"
        />
        <button
          type="submit"
          className="shrink-0 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm px-5 py-3 transition shadow-sm"
        >
          {lang === "hi" ? "खोजें" : "Search"}
        </button>
      </form>

      {open && trimmed.length >= 2 && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 text-left">
          {visibleResults.length > 0 ? (
            <div className="py-2 max-h-80 overflow-y-auto">
              {visibleResults.map((item) => {
                const cat = getCategoryById(item.category);
                return (
                  <Link
                    key={item.slug}
                    href={`/${lang}/${item.category}/${item.slug}`}
                    className="block px-4 py-2.5 hover:bg-blue-50 transition border-b border-slate-50 last:border-0"
                  >
                    <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full ring-1 ring-inset ${cat.badgeClass} mr-2`}>
                      {catShort(cat, lang)}
                    </span>
                    <span className="text-sm text-slate-800 font-medium line-clamp-1 inline">
                      {lang === "hi" ? item.titleHi || item.originalTitle : item.originalTitle || item.titleEn}
                    </span>
                  </Link>
                );
              })}
              <button
                type="button"
                onMouseDown={() => handleSubmit()}
                className="w-full text-left px-4 py-2.5 bg-slate-50 text-xs font-semibold text-blue-700 hover:bg-blue-50 flex items-center justify-between"
              >
                <span>{lang === "hi" ? "सभी परिणाम देखें" : "See all search results"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="px-4 py-4 text-sm text-slate-500">
              {lang === "hi" ? "कोई परिणाम नहीं मिला — Enter दबाकर सभी श्रेणियां देखें।" : "No instant match — press Enter to search all pages."}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
