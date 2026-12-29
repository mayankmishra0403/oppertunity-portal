"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Menu, X, ShieldCheck, Languages, Database } from "lucide-react";
import { CATEGORIES, catShort } from "@/lib/categories";
import { INGEST_META } from "@/lib/data";
import { formatDateTime, ui } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import { Logo } from "./logo";
import { useSearchDialog } from "./search-dialog";

export function SiteHeader({ lang }: { lang: Lang }) {
  const pathname = usePathname() || `/${lang}`;
  const [mobileOpen, setMobileOpen] = useState(false);
  const { open } = useSearchDialog();
  const t = ui(lang);
  const otherLang: Lang = lang === "en" ? "hi" : "en";
  const altPath = pathname.replace(/^\/(en|hi)/, `/${otherLang}`);

  const navItems = [
    { href: `/${lang}`, label: t.home, exact: true },
    ...CATEGORIES.slice(0, 5).map((c) => ({
      href: `/${lang}/${c.slug}`,
      label: catShort(c, lang),
      exact: false,
    })),
    {
      href: `/${lang}/notifications`,
      label: lang === "hi" ? "सूचनाएं" : "Notifications",
      exact: false,
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-sm">
      <div className="tricolor-line" />
      {/* Utility bar */}
      <div className="bg-slate-950 text-slate-200 text-[11px] sm:text-xs">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 text-amber-300 font-medium shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" />
              {t.notGovt}
            </span>
            <span className="hidden md:inline text-slate-400 truncate">
              • {lang === "hi" ? "जानकारी केवल आधिकारिक स्रोतों से" : "Data sourced directly from official portals only"}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href={`/${lang}/sources`}
              className="hidden sm:inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 transition"
            >
              <Database className="w-3.5 h-3.5" />
              <span>{t.checkAgain}</span>
              <span>{formatDateTime(INGEST_META.lastRunAt, lang)}</span>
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
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white font-semibold transition"
            >
              <Languages className="w-3.5 h-3.5" />
              {otherLang === "hi" ? "हिन्दी" : "English"}
            </Link>
          </div>
        </div>
      </div>

      {/* Main nav */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-4">
          <Logo lang={lang} />

          <nav className="hidden lg:flex items-center gap-1" aria-label="Main categories">
            {navItems.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold transition ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-700 hover:bg-slate-100 hover:text-blue-700"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => open()}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition"
              aria-label={lang === "hi" ? "खोज खोलें" : "Open search"}
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">{lang === "hi" ? "खोजें" : "Search"}</span>
              <kbd className="hidden xl:inline-block text-[10px] px-1.5 py-0.5 rounded bg-white border border-slate-300 text-slate-500 font-mono">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 shadow-lg">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-blue-50 hover:text-blue-700"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2 text-xs text-slate-600">
            <Link href={`/${lang}/notifications`} onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-50">
              {lang === "hi" ? "सरकारी सूचनाएं" : "Govt Notifications"}
            </Link>
            <Link href={`/${lang}/sources`} onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-50">
              {t.sourcesStatus}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
