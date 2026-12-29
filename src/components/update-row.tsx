import Link from "next/link";
import { ExternalLink, ArrowRight, Calendar, Clock } from "lucide-react";
import type { Lang, UpdateItem } from "@/lib/types";
import { getCategoryById, catShort } from "@/lib/categories";
import { formatDate, ui } from "@/lib/i18n";
import { getStatus } from "@/lib/data";
import { CategoryIcon } from "./category-icon";

export function StatusBadge({ item, lang }: { item: UpdateItem; lang: Lang }) {
  const st = getStatus(item);
  if (st.type === "new") {
    return (
      <span className="badge-pulse inline-flex items-center shrink-0 text-[9px] font-bold uppercase tracking-wider bg-orange-100 text-orange-700 border border-orange-200 px-1.5 py-0.5 rounded">
        {lang === "hi" ? st.labelHi : st.labelEn}
      </span>
    );
  }
  if (st.type === "guide") {
    return (
      <span className="inline-flex items-center shrink-0 text-[9px] font-semibold bg-purple-50 text-purple-700 border border-purple-200 px-1.5 py-0.5 rounded">
        {lang === "hi" ? st.labelHi : "Guide"}
      </span>
    );
  }
  if (st.type === "closed") {
    return (
      <span className="inline-flex items-center shrink-0 text-[9px] font-medium bg-slate-100 text-slate-500 border border-slate-200 px-1.5 py-0.5 rounded">
        {lang === "hi" ? st.labelHi : "Closed"}
      </span>
    );
  }
  return null;
}

export function CompactUpdateRow({ item, lang }: { item: UpdateItem; lang: Lang }) {
  const href = `/${lang}/${item.category}/${item.slug}`;
  const title = lang === "hi" ? item.titleHi || item.originalTitle : item.originalTitle || item.titleEn;
  const dateText = item.publishedAt
    ? formatDate(item.publishedAt, lang)
    : item.lastDate
      ? `${lang === "hi" ? "अंतिम:" : "Last:"} ${item.lastDate}`
      : "";

  return (
    <li className="group py-2.5 border-b border-slate-100 last:border-b-0">
      <div className="flex items-start justify-between gap-2">
        <Link href={href} className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 group-hover:scale-125 transition-transform" />
            <span className="text-[13px] font-medium text-slate-800 group-hover:text-blue-700 leading-snug line-clamp-2 transition-colors">
              {title}
            </span>
          </div>
          <div className="flex items-center flex-wrap gap-1.5 mt-1 pl-3.5 text-[11px] text-slate-500">
            <StatusBadge item={item} lang={lang} />
            <span className="truncate max-w-[180px]">{item.organization.replace(/^PIB • /, "")}</span>
            {dateText && (
              <>
                <span className="text-slate-300">•</span>
                <span className="text-slate-600 font-medium whitespace-nowrap">{dateText}</span>
              </>
            )}
          </div>
        </Link>
        <a
          href={item.applyUrl || item.sourceUrl}
          target="_blank"
          rel="noopener noreferrer nofollow"
          title={lang === "hi" ? "सीधे आधिकारिक लिंक खोलें" : "Open official link directly"}
          className="mt-1 p-1.5 rounded-lg text-slate-400 hover:text-blue-700 hover:bg-blue-50 shrink-0 transition"
          aria-label="Official link"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </li>
  );
}

export function UpdateCard({ item, lang }: { item: UpdateItem; lang: Lang }) {
  const cat = getCategoryById(item.category);
  const href = `/${lang}/${item.category}/${item.slug}`;
  const title = lang === "hi" ? item.titleHi || item.originalTitle : item.originalTitle || item.titleEn;
  const summary = lang === "hi" ? item.summaryHi || item.summaryEn : item.summaryEn || item.summaryHi;
  const t = ui(lang);

  return (
    <article className="relative group bg-white rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-500/5 transition-all p-4 sm:p-5 flex gap-4">
      <Link href={href} className={`w-11 h-11 rounded-xl ${cat.iconBg} text-white flex items-center justify-center shrink-0 shadow-sm`}>
        <CategoryIcon name={cat.icon} className="w-5 h-5" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ring-1 ring-inset ${cat.badgeClass}`}>
            {catShort(cat, lang)}
          </span>
          <StatusBadge item={item} lang={lang} />
          <span className="text-xs text-slate-500 font-medium truncate">{item.organization}</span>
        </div>
        <h3 className="text-[15px] sm:text-base font-semibold text-slate-900 group-hover:text-blue-700 leading-snug">
          <Link href={href} className="after:absolute after:inset-0">
            <span className="relative z-10">{title}</span>
          </Link>
        </h3>
        <p className="mt-1.5 text-xs sm:text-[13px] text-slate-600 line-clamp-2 leading-relaxed">{summary}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {item.publishedAt
              ? `${t.publishedOn}: ${formatDate(item.publishedAt, lang)}`
              : `${t.lastChecked}: ${formatDate(item.fetchedAt || undefined, lang)}`}
          </span>
          {item.lastDate && (
            <span className="inline-flex items-center gap-1.5 text-amber-700 font-medium bg-amber-50 px-2 py-0.5 rounded-md">
              <Clock className="w-3.5 h-3.5" />
              {t.lastDate}: {item.lastDate}
            </span>
          )}
        </div>
      </div>
      <div className="hidden sm:flex flex-col items-end justify-between shrink-0 relative z-20">
        <a
          href={item.applyUrl || item.sourceUrl}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1.5 rounded-lg transition"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          {lang === "hi" ? "Official" : "Official"}
        </a>
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 group-hover:translate-x-0.5 transition-transform"
        >
          {lang === "hi" ? "विवरण" : "Details"} <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
}
