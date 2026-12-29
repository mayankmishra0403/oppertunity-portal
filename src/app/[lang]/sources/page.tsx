import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2, AlertCircle, Clock, ExternalLink, Database, RefreshCw, ShieldCheck } from "lucide-react";
import { INGEST_META, getCategoryCount } from "@/lib/data";
import { CATEGORIES } from "@/lib/categories";
import { formatDateTime, ui } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import type { Lang } from "@/lib/types";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { OFFICIAL_PORTAL_LINKS } from "@/lib/guides";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: raw } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";
  return buildPageMetadata({
    lang,
    suffix: "/sources",
    title: lang === "hi" ? "आधिकारिक स्रोत और लाइव अपडेट स्थिति" : "Official Sources & Live Fetch Status",
    description:
      lang === "hi"
        ? "Opportunity द्वारा लाइव फ़ेच किए जाने वाले प्रत्येक आधिकारिक स्रोत की स्थिति — UPSC, NTA, IBPS, SBI और PIB का लाइव सिंक स्टेटस और डोमेन विवरण।"
        : "Live status of every official source automatically fetched by Opportunity (oppertunity.xyz), including UPSC, NTA, IBPS, SBI and PIB.",
  });
}

export default async function SourcesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  if (raw !== "en" && raw !== "hi") notFound();
  const lang: Lang = raw;
  const t = ui(lang);
  const okCount = INGEST_META.sources.filter((s) => s.status === "ok").length;

  return (
    <div className="max-w-6xl mx-auto px-4 pb-8">
      <Breadcrumbs lang={lang} items={[{ label: t.sourcesStatus, href: `/${lang}/sources` }]} />

      <header className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm mb-6 border-t-4 border-t-emerald-600">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{t.sourcesStatus}</h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
          {lang === "hi"
            ? "पारदर्शिता हमारी सबसे बड़ी प्राथमिकता है। Opportunity पर प्रकाशित प्रत्येक लाइव अपडेट नीचे दिए गए आधिकारिक स्रोतों से स्वचालित रूप से लाया जाता है — किसी अन्य जॉब पोर्टल से कॉपी नहीं किया जाता।"
            : "Transparency is our top priority. Every live update on Opportunity is fetched automatically from the official sources listed below — never copied from other job portals."}
        </p>

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4">
            <div className="text-2xl font-extrabold text-emerald-700">
              {okCount}/{INGEST_META.sources.length}
            </div>
            <div className="text-xs text-emerald-900/80 font-medium mt-1">{lang === "hi" ? "स्रोत सक्रिय" : "Sources online"}</div>
          </div>
          <div className="rounded-2xl bg-blue-50 border border-blue-100 p-4">
            <div className="text-2xl font-extrabold text-blue-700">{INGEST_META.totalItems}</div>
            <div className="text-xs text-blue-900/80 font-medium mt-1">{lang === "hi" ? "कुल लाइव आइटम" : "Live items synced"}</div>
          </div>
          <div className="rounded-2xl bg-purple-50 border border-purple-100 p-4">
            <div className="text-2xl font-extrabold text-purple-700">{(INGEST_META.durationMs / 1000).toFixed(1)}s</div>
            <div className="text-xs text-purple-900/80 font-medium mt-1">{lang === "hi" ? "अंतिम सिंक समय" : "Last fetch duration"}</div>
          </div>
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
            <div className="text-sm font-bold text-slate-800 pt-1">{formatDateTime(INGEST_META.lastRunAt, lang)}</div>
            <div className="text-xs text-slate-500 font-medium mt-1">{t.checkAgain}</div>
          </div>
        </div>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
        {INGEST_META.sources.map((s) => {
          const ok = s.status === "ok";
          return (
            <div key={s.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-slate-900 text-sm sm:text-base">{s.name}</h2>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">{s.domain || s.url}</p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                      ok ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-red-50 text-red-700 border border-red-200"
                    }`}
                  >
                    {ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                    {ok ? (lang === "hi" ? "लाइव ठीक" : "Live OK") : lang === "hi" ? "त्रुटि (कैश सुरक्षित)" : "Error (cache kept)"}
                  </span>
                </div>
                {s.error && (
                  <p className="mt-2 text-[11px] text-red-600 bg-red-50 rounded-lg px-2.5 py-1.5 break-words">{s.error}</p>
                )}
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-slate-400" />
                  {s.itemsCount} {lang === "hi" ? "आइटम" : "items"} • {s.durationMs}ms
                </span>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
                >
                  {lang === "hi" ? "आधिकारिक स्रोत खोलें" : "Open official page"} <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          );
        })}
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm mb-8">
        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <RefreshCw className="w-5 h-5 text-blue-600" />
          {lang === "hi" ? "ऑटो-अपडेट कैसे काम करता है?" : "How automated updates work"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <strong className="block text-slate-900 mb-1.5">1. {lang === "hi" ? "निर्धारित समय पर स्क्रैप" : "Scheduled fetch"}</strong>
            {lang === "hi"
              ? "हर 30 मिनट में स्वचालित जॉब (GitHub Actions) आधिकारिक पेजों से नई सूचनाएं पढ़ती है।"
              : "Every 30 minutes, a scheduled job (GitHub Actions) checks official pages for new notices."}
          </div>
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <strong className="block text-slate-900 mb-1.5">2. {lang === "hi" ? "श्रेणीकरण व सारांश" : "Categorization"}</strong>
            {lang === "hi"
              ? "नियम-आधारित फिल्टर आइटम को नौकरी, रिजल्ट, प्रवेश पत्र, योजना, परीक्षा या सूचना में बाँटते हैं।"
              : "Rule-based filters sort items into Jobs, Results, Admit Cards, Schemes, Exams or Notifications."}
          </div>
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <strong className="block text-slate-900 mb-1.5">3. {lang === "hi" ? "त्रुटि-सुरक्षा" : "Outage protection"}</strong>
            {lang === "hi"
              ? "यदि कोई स्रोत अस्थायी रूप से डाउन हो, तो उसके पिछले सही आइटम सुरक्षित रखे जाते हैं।"
              : "If a source is temporarily down, its previous verified items are preserved rather than wiped."}
          </div>
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <strong className="block text-slate-900 mb-1.5">4. {lang === "hi" ? "सीधे आधिकारिक लिंक" : "Direct links"}</strong>
            {lang === "hi"
              ? "हर आइटम पर मूल शीर्षक, स्रोत लिंक और समय स्पष्ट रूप से दर्ज होता है।"
              : "Every item carries its verbatim official title, source URL and fetch timestamp."}
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            {lang === "hi" ? "श्रेणी वार लाइव गिनती" : "Live category counts"}
          </h3>
          <div className="flex flex-wrap gap-2.5">
            {CATEGORIES.map((c) => (
              <a
                key={c.id}
                href={`/${lang}/${c.slug}`}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full ring-1 ring-inset ${c.badgeClass}`}
              >
                {catLabel(c, lang)}: {getCategoryCount(c.id)}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-blue-600" />
            {t.officialPortals}
          </h3>
          <div className="flex flex-wrap gap-2">
            {OFFICIAL_PORTAL_LINKS.map((p) => (
              <a
                key={p.url}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex items-center gap-1 text-xs font-medium bg-slate-50 border border-slate-200 hover:border-blue-300 text-slate-700 px-3 py-1.5 rounded-lg"
              >
                {lang === "hi" ? p.nameHi : p.name} <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function catLabel(c: (typeof CATEGORIES)[number], lang: Lang) {
  return lang === "hi" ? c.shortHi : c.shortEn;
}
