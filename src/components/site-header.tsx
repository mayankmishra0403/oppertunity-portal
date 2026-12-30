"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Menu, X } from "lucide-react";
import { INGEST_META } from "@/lib/data";
import { formatDateTime } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import { Logo } from "./logo";
import { useSearchDialog } from "./search-dialog";

export function SiteHeader({ lang }: { lang: Lang }) {
  const pathname = usePathname() || `/${lang}`;
  const [mobileOpen, setMobileOpen] = useState(false);
  const { open } = useSearchDialog();
  const hi = lang === "hi";
  const otherLang: Lang = lang === "en" ? "hi" : "en";
  const altPath = pathname.replace(/^\/(en|hi)/, `/${otherLang}`);

  const navItems = [
    { href: `/${lang}`, label: hi ? "होम" : "Home", exact: true },
    { href: `/${lang}/jobs`, label: hi ? "नौकरी भर्ती" : "Jobs", exact: false },
    { href: `/${lang}/results`, label: hi ? "रिजल्ट" : "Results", exact: false },
    { href: `/${lang}/admit-cards`, label: hi ? "एडमिट कार्ड" : "Admit Cards", exact: false },
    { href: `/${lang}/schemes`, label: hi ? "योजनाएँ" : "Schemes", exact: false },
    { href: `/${lang}/exams`, label: hi ? "परीक्षा तिथि" : "Exams", exact: false },
    { href: `/${lang}/notifications`, label: hi ? "सूचनाएँ" : "Notices", exact: false },
    { href: `/${lang}/keywords`, label: hi ? "कीवर्ड हब" : "Hubs", exact: false },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#F7F5F0] border-b-2 border-[#17191C]">
      <div className="h-[3px] bg-[#12315B]" />
      {/* Utility strip */}
      <div className="bg-[#EFECE5] border-b border-[#DDD8CE] text-[#3F3B34] text-[11px] sm:text-xs">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-between gap-3">
          <p className="min-w-0 truncate">
            <span className="inline-block w-1.5 h-1.5 bg-[#B4341B] mr-2 align-middle" aria-hidden="true" />
            <Link href={`/${lang}/keywords`} className="font-semibold text-[#12315B] hover:underline">
              {hi ? "Sarkari Result • नौकरी भर्ती • एडमिट कार्ड • उत्तर कुंजी" : "Sarkari Result • Govt Jobs • Admit Card • Answer Key"}
            </Link>
            <span className="hidden md:inline text-[#57534A]">
              {hi ? " • हर 30 मिनट ऑटो-अपडेट (सरकारी पोर्टल + Sarkari Result)" : " • Auto-updated every 30 min (Govt portals + Sarkari Result)"}
            </span>
          </p>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href={`/${lang}/sources`}
              className="hidden sm:inline text-[#57534A] hover:text-[#12315B] tabular-nums"
            >
              {hi ? "अंतिम सिंक: " : "Last sync: "}
              {formatDateTime(INGEST_META.lastRunAt, lang)}
            </Link>
            <Link
              href={altPath}
              hrefLang={otherLang}
              lang={otherLang}
              onClick={() => {
                try {
                  document.cookie = `opp_lang=${otherLang};path=/;max-age=31536000;SameSite=Lax`;
                } catch {
                  // ignore cookie errors in restricted contexts
                }
              }}
              className="inline-flex items-center px-2.5 py-0.5 rounded-[3px] bg-white border border-[#12315B]/40 text-[#12315B] font-semibold text-xs hover:bg-[#12315B] hover:text-white transition"
            >
              {otherLang === "hi" ? "हिन्दी" : "English"}
            </Link>
          </div>
        </div>
      </div>

      {/* Masthead + nav */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between min-h-[76px] py-2 gap-4">
          <Logo lang={lang} />

          <nav className="hidden lg:flex items-stretch self-stretch gap-0.5" aria-label={hi ? "मुख्य श्रेणियाँ" : "Main categories"}>
            {navItems.map((item) => {
              const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center px-3 text-[14px] font-semibold border-b-[3px] transition ${
                    active
                      ? "border-[#12315B] text-[#12315B]"
                      : "border-transparent text-[#17191C] hover:text-[#12315B] hover:border-[#12315B]/40"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => open()}
              className="flex items-center gap-2 px-3 py-2 rounded-[3px] bg-white hover:bg-[#EFECE5] border border-[#C9C3B8] text-[#17191C] text-sm font-medium transition"
              aria-label={hi ? "खोज खोलें" : "Open search"}
            >
              <Search className="w-4 h-4 text-[#12315B]" />
              <span className="hidden sm:inline">{hi ? "खोजें" : "Search"}</span>
              <kbd className="hidden xl:inline-block text-[10px] px-1.5 py-0.5 rounded-[2px] bg-[#F7F5F0] border border-[#DCD7CC] text-[#57534A] font-mono">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-[3px] border border-[#C9C3B8] bg-white text-[#17191C] hover:bg-[#EFECE5]"
              aria-label={hi ? "मेन्यू खोलें या बंद करें" : "Toggle menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#DCD7CC] bg-[#F7F5F0]">
          <nav className="max-w-7xl mx-auto px-4 py-2 grid grid-cols-2 gap-0" aria-label="Mobile categories">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-3 text-sm font-semibold text-[#17191C] border-b border-[#E7E2D8] hover:text-[#12315B]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="max-w-7xl mx-auto px-4 pb-3 pt-1 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#57534A]">
            <Link href={`/${lang}/sources`} onClick={() => setMobileOpen(false)} className="underline">
              {hi ? "स्रोतों की स्थिति" : "Source status"}
            </Link>
            <Link href={`/${lang}/about`} onClick={() => setMobileOpen(false)} className="underline">
              {hi ? "हमारे बारे में" : "About us"}
            </Link>
            <Link href={`/${lang}/keywords`} onClick={() => setMobileOpen(false)} className="underline font-semibold text-[#12315B]">
              {hi ? "सभी कीवर्ड हब" : "All Keyword Hubs"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
