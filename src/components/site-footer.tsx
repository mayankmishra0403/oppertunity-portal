import Link from "next/link";
import { ShieldCheck, Database, ExternalLink } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { INGEST_META } from "@/lib/data";
import { OFFICIAL_PORTAL_LINKS } from "@/lib/guides";
import { formatDateTime, ui } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import { Logo } from "./logo";

export function SiteFooter({ lang }: { lang: Lang }) {
  const t = ui(lang);

  return (
    <footer className="bg-slate-950 text-slate-300 mt-16">
      <div className="tricolor-line" />
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Logo lang={lang} light />
            <p className="text-xs leading-relaxed text-slate-400 mt-4">{t.disclaimerShort}</p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 text-xs text-emerald-300">
              <Database className="w-3.5 h-3.5 shrink-0" />
              <span>
                {lang === "hi" ? "अंतिम ऑटो-सिंक:" : "Last auto-sync:"} {formatDateTime(INGEST_META.lastRunAt, lang)}
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3 uppercase tracking-wider">
              {lang === "hi" ? "श्रेणियां" : "Categories"}
            </h3>
            <ul className="space-y-2 text-sm">
              {CATEGORIES.map((c) => (
                <li key={c.id}>
                  <Link href={`/${lang}/${c.slug}`} className="hover:text-white transition">
                    {lang === "hi" ? c.nameHi : c.nameEn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3 uppercase tracking-wider">
              {lang === "hi" ? "महत्वपूर्ण लिंक" : "Important Links"}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href={`/${lang}/about`} className="hover:text-white transition">{t.about}</Link>
              </li>
              <li>
                <Link href={`/${lang}/sources`} className="hover:text-white transition">{t.sourcesStatus}</Link>
              </li>
              <li>
                <Link href={`/${lang}/editorial-policy`} className="hover:text-white transition">{t.editorialPolicy}</Link>
              </li>
              <li>
                <Link href={`/${lang}/disclaimer`} className="hover:text-white transition">{t.disclaimer}</Link>
              </li>
              <li>
                <Link href={`/${lang}/privacy`} className="hover:text-white transition">{t.privacy}</Link>
              </li>
              <li>
                <Link href={`/${lang}/contact`} className="hover:text-white transition">{t.contact}</Link>
              </li>
              <li>
                <Link href={`/${lang}/schemes/cm-kamal-yojana-apply-status-guide`} className="hover:text-white transition">
                  {lang === "hi" ? "CM कमल योजना (स्वयं सहायता गाइड)" : "CM Kamal Yojana Guide"}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              {t.officialPortals}
            </h3>
            <ul className="space-y-1.5 text-xs">
              {OFFICIAL_PORTAL_LINKS.slice(0, 7).map((p) => (
                <li key={p.url}>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex items-center gap-1 text-slate-400 hover:text-emerald-300 transition"
                  >
                    {lang === "hi" ? p.nameHi : p.name}
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} oppertunity.xyz • {t.tagline}</p>
          <p className="text-center sm:text-right">
            {lang === "hi"
              ? "गैर-सरकारी स्वतंत्र पोर्टल • मूल सूचना हमेशा आधिकारिक स्रोत पर सत्यापित करें"
              : "Independent, non-government portal • Always verify on the original official notice"}
          </p>
        </div>
      </div>
    </footer>
  );
}
