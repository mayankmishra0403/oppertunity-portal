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
    <div className="relative w-full max-w-3xl">
      <form
        onSubmit={handleSubmit}
        className="flex items-stretch bg-white rounded-[3px] border-2 border-[#17191C] p-1.5 focus-within:border-[#12315B] transition"
      >
        <div className="pl-3 pr-2 flex items-center text-[#12315B]">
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
          placeholder={
            lang === "hi"
              ? "योजना या भर्ती लिखें — जैसे कन्या सुमंगला, SSC, रिजल्ट…"
              : "Type a scheme or exam — e.g. Kanya Sumangala, SSC, result…"
          }
          aria-label={lang === "hi" ? "सरकारी जानकारी खोजें" : "Search government information"}
          className="flex-1 bg-transparent outline-none text-[#17191C] placeholder:text-[#7A756B] text-sm sm:text-base py-2.5 min-w-0"
        />
        <button
          type="submit"
          className="shrink-0 rounded-[2px] bg-[#12315B] hover:bg-[#0C2342] text-white font-semibold text-sm px-5 sm:px-7 py-3 transition"
        >
          {lang === "hi" ? "खोजें" : "Search"}
        </button>
      </form>

      {open && trimmed.length >= 2 && (
        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-[3px] border-2 border-[#17191C] overflow-hidden z-50 text-left">
          {visibleResults.length > 0 ? (
            <div className="py-1 max-h-80 overflow-y-auto">
              {visibleResults.map((item) => {
                const cat = getCategoryById(item.category);
                return (
                  <Link
                    key={item.slug}
                    href={`/${lang}/${item.category}/${item.slug}`}
                    className="block px-4 py-2.5 hover:bg-[#F2EFE8] border-b border-[#ECE8DF] last:border-0"
                  >
                    <span className="text-[11px] font-semibold text-[#12315B] mr-2">
                      [{catShort(cat, lang)}]
                    </span>
                    <span className="text-sm text-[#17191C] font-medium line-clamp-1 inline">
                      {lang === "hi" ? item.titleHi || item.originalTitle : item.originalTitle || item.titleEn}
                    </span>
                  </Link>
                );
              })}
              <button
                type="button"
                onMouseDown={() => handleSubmit()}
                className="w-full text-left px-4 py-2.5 bg-[#F7F5F0] text-xs font-semibold text-[#12315B] hover:bg-[#EFECE5] flex items-center justify-between border-t border-[#DCD7CC]"
              >
                <span>{lang === "hi" ? "सभी खोज परिणाम देखें" : "See all search results"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="px-4 py-4 text-sm text-[#57534A]">
              {lang === "hi" ? "कोई परिणाम नहीं मिला — Enter दबाकर सभी श्रेणियाँ देखें।" : "No instant match — press Enter to search all pages."}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
