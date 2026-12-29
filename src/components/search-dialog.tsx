"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X, ArrowRight, ExternalLink, Sparkles } from "lucide-react";
import type { Lang } from "@/lib/types";
import { getCategoryById, catShort } from "@/lib/categories";
import { searchItems } from "@/lib/data";

interface SearchCtxValue {
  open: (initialQuery?: string) => void;
}

const SearchCtx = createContext<SearchCtxValue>({ open: () => {} });

export function useSearchDialog() {
  return useContext(SearchCtx);
}

const POPULAR_EN = ["NTA Admit Card", "UPSC Result", "SBI Recruitment", "IBPS PO", "Answer Key", "PM Kisan"];
const POPULAR_HI = ["प्रवेश पत्र (NTA)", "परिणाम (Result)", "SBI भर्ती", "IBPS", "उत्तर कुंजी", "PM Kisan"];

export function SearchProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const open = useCallback((initialQuery = "") => {
    setQuery(initialQuery);
    setIsOpen(true);
  }, []);

  useEffect(() => {
    try {
      document.cookie = `opp_lang=${lang};path=/;max-age=31536000;SameSite=Lax`;
    } catch {
      // ignore cookie errors
    }
  }, [lang]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === "Escape") setIsOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Local in-browser search over verified official items (works 100% on static hosting)
  const visibleResults = useMemo(() => (isOpen ? searchItems(query).slice(0, 12) : []), [isOpen, query]);

  function submitSearch(e?: React.FormEvent) {
    e?.preventDefault();
    setIsOpen(false);
    router.push(`/${lang}/search?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <SearchCtx.Provider value={{ open }}>
      {children}
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-16 sm:pt-24">
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <form onSubmit={submitSearch} className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200">
              <Search className="w-5 h-5 text-blue-600 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === "hi" ? "नौकरी, रिजल्ट, प्रवेश पत्र, योजना खोजें…" : "Search jobs, results, admit cards, schemes…"}
                className="flex-1 bg-transparent outline-none text-base text-slate-900 placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </form>

            <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
              <div className="px-4 pt-3 pb-2 flex flex-wrap items-center gap-2 border-b border-slate-100 bg-slate-50/60">
                <span className="text-xs text-slate-500 font-medium mr-1 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  {lang === "hi" ? "लोकप्रिय:" : "Popular:"}
                </span>
                {(lang === "hi" ? POPULAR_HI : POPULAR_EN).map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setQuery(chip.replace(/\s*\(.*?\)\s*/g, " ").trim())}
                    className="text-xs px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-700 transition"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              <div className="p-2">
                {visibleResults.length === 0 ? (
                  <div className="py-10 text-center text-sm text-slate-500">
                    {lang === "hi" ? "कोई परिणाम नहीं मिला। दूसरे शब्द से खोजें।" : "No matching updates found. Try a broader keyword."}
                  </div>
                ) : (
                  visibleResults.map((item) => {
                    const cat = getCategoryById(item.category);
                    return (
                      <Link
                        key={item.slug}
                        href={`/${lang}/${item.category}/${item.slug}`}
                        onClick={() => setIsOpen(false)}
                        className="flex items-start justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-blue-50/70 group transition"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ring-1 ring-inset ${cat.badgeClass}`}>
                              {catShort(cat, lang)}
                            </span>
                            <span className="text-[11px] text-slate-500 truncate">{item.organization}</span>
                          </div>
                          <p className="text-sm font-medium text-slate-800 group-hover:text-blue-700 line-clamp-2 leading-snug">
                            {lang === "hi" ? item.titleHi || item.originalTitle : item.originalTitle || item.titleEn}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 shrink-0 mt-1" />
                      </Link>
                    );
                  })
                )}
              </div>
            </div>

            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
              <span>{lang === "hi" ? "सीधे आधिकारिक स्रोतों से" : "Verified official sources only"}</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => submitSearch()}
                  className="font-semibold text-blue-700 hover:underline flex items-center gap-1"
                >
                  {lang === "hi" ? "पूर्ण खोज देखें" : "View all results"} <ExternalLink className="w-3 h-3" />
                </button>
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-300 text-[10px] font-mono">ESC</kbd>
              </div>
            </div>
          </div>
        </div>
      )}
    </SearchCtx.Provider>
  );
}
