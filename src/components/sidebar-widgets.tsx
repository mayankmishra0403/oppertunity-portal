import Link from "next/link";
import { TrendingUp, ExternalLink, ShieldCheck, ArrowUpRight } from "lucide-react";
import { TRENDS } from "@/lib/data";
import { OFFICIAL_PORTAL_LINKS } from "@/lib/guides";
import { ui } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export function TrendingCard({ lang, compact = false }: { lang: Lang; compact?: boolean }) {
  const t = ui(lang);
  const trends = TRENDS.slice(0, compact ? 8 : 10);

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-4 py-3.5 border-b border-slate-100 bg-gradient-to-r from-orange-50 to-white flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-orange-500 text-white flex items-center justify-center">
          <TrendingUp className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-900">{t.trendingIndia}</h2>
          <p className="text-[10px] text-slate-500">Google Trends • India</p>
        </div>
      </div>
      <ul className="p-2">
        {trends.map((tr, idx) => (
          <li key={`${tr.title}-${idx}`}>
            <Link
              href={`/${lang}/search?q=${encodeURIComponent(tr.title)}`}
              className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-orange-50/70 group transition"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-[11px] font-bold text-slate-400 w-4 shrink-0">#{idx + 1}</span>
                <span className="text-[13px] font-medium text-slate-800 group-hover:text-orange-700 capitalize truncate">
                  {tr.title}
                </span>
              </div>
              {tr.traffic && (
                <span className="text-[10px] font-semibold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded shrink-0">
                  {tr.traffic}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
      <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
        <span>{lang === "hi" ? "क्लिक कर आधिकारिक अपडेट खोजें" : "Tap to find official updates"}</span>
        <a
          href="https://trends.google.com/trending?geo=IN"
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-flex items-center gap-1 text-blue-600 hover:underline"
        >
          Trends <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </section>
  );
}

export function OfficialPortalsCard({
  lang,
  filterCategory,
}: {
  lang: Lang;
  filterCategory?: string;
}) {
  const t = ui(lang);
  let links = OFFICIAL_PORTAL_LINKS;

  if (filterCategory) {
    const pref: Record<string, string[]> = {
      jobs: ["ibps.in", "upsc.gov.in", "ssc.gov.in", "ncs.gov.in", "sbi.co.in", "rrbapply.gov.in"],
      results: ["upsc.gov.in", "nta.ac.in", "ibps.in", "ssc.gov.in"],
      "admit-cards": ["nta.ac.in", "upsc.gov.in", "ibps.in", "ssc.gov.in"],
      schemes: ["myscheme.gov.in", "scholarships.gov.in", "pib.gov.in"],
      exams: ["nta.ac.in", "upsc.gov.in", "ssc.gov.in", "ibps.in"],
      notifications: ["pib.gov.in", "myscheme.gov.in", "india.gov.in"],
    };
    const domains = pref[filterCategory];
    if (domains) {
      const matched = links.filter((l) => domains.includes(l.domain));
      const rest = links.filter((l) => !domains.includes(l.domain));
      links = [...matched, ...rest];
    }
  }

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-4 py-3.5 border-b border-slate-100 flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-600" />
        <h2 className="text-sm font-bold text-slate-900">{t.officialPortals}</h2>
      </div>
      <ul className="p-2 space-y-0.5">
        {links.slice(0, 8).map((p) => (
          <li key={p.url}>
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-emerald-50 group transition"
            >
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-slate-800 group-hover:text-emerald-700 truncate">
                  {lang === "hi" ? p.nameHi : p.name}
                </div>
                <div className="text-[11px] text-slate-400 font-mono">{p.domain}</div>
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 shrink-0" />
            </a>
          </li>
        ))}
      </ul>
      <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 text-[10px] text-slate-500">
        {t.officialLinkSafe}
      </div>
    </section>
  );
}

export function TrustCard({ lang }: { lang: Lang }) {
  const t = ui(lang);
  return (
    <section className="bg-gradient-to-br from-slate-900 to-blue-950 text-white rounded-2xl p-5 shadow-sm">
      <h3 className="text-sm font-bold flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-400" />
        {t.trustTitle}
      </h3>
      <ul className="mt-3.5 space-y-3 text-xs text-blue-100/90 leading-relaxed">
        <li className="flex gap-2.5">
          <span className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
          <div>
            <strong className="text-white block">{t.trust1Title}</strong>
            <span className="text-blue-100/75">{t.trust1Body}</span>
          </div>
        </li>
        <li className="flex gap-2.5">
          <span className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
          <div>
            <strong className="text-white block">{t.trust2Title}</strong>
            <span className="text-blue-100/75">{t.trust2Body}</span>
          </div>
        </li>
        <li className="flex gap-2.5">
          <span className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
          <div>
            <strong className="text-white block">{t.trust3Title}</strong>
            <span className="text-blue-100/75">{t.trust3Body}</span>
          </div>
        </li>
      </ul>
    </section>
  );
}
