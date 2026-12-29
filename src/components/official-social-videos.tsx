import Link from "next/link";
import { Play, Tv, Radio, ExternalLink, ShieldCheck, FileText, ArrowRight } from "lucide-react";
import { ALL_ITEMS, VIDEOS } from "@/lib/data";
import { getCategoryById, catShort } from "@/lib/categories";
import { formatDate } from "@/lib/i18n";
import { cleanItemTitle, cleanWordTruncate } from "@/lib/seo";
import type { Lang, UpdateItem } from "@/lib/types";

function XIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function InstagramIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YouTubeIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

interface OfficialHandle {
  nameEn: string;
  nameHi: string;
  org: string;
  handleX?: string;
  urlX?: string;
  handleIg?: string;
  urlIg?: string;
  urlYt?: string;
  accent: string;
}

const OFFICIAL_HANDLES: OfficialHandle[] = [
  {
    nameEn: "PIB India (Press Information Bureau)",
    nameHi: "PIB India (प्रेस सूचना ब्यूरो)",
    org: "Government of India",
    handleX: "@PIB_India",
    urlX: "https://x.com/PIB_India",
    handleIg: "@pibindia",
    urlIg: "https://www.instagram.com/pibindia/",
    urlYt: "https://www.youtube.com/channel/UCGn6a5SI8SNlj7WylmPD6GQ",
    accent: "from-blue-600 to-indigo-600",
  },
  {
    nameEn: "PIB Fact Check",
    nameHi: "PIB फैक्ट चेक (सरकारी खबरों की पुष्टि)",
    org: "Government of India — Fact Check Unit",
    handleX: "@PIBFactCheck",
    urlX: "https://x.com/PIBFactCheck",
    accent: "from-emerald-600 to-teal-600",
  },
  {
    nameEn: "DD News (Prasar Bharati)",
    nameHi: "डीडी न्यूज़ (Prasar Bharati)",
    org: "Doordarshan • Prasar Bharati",
    handleX: "@DDNewsLive",
    urlX: "https://x.com/DDNewsLive",
    handleIg: "@ddnews_official",
    urlIg: "https://www.instagram.com/ddnews_official/",
    urlYt: "https://www.youtube.com/user/ddnewsofficial",
    accent: "from-orange-600 to-red-600",
  },
  {
    nameEn: "UP Government (उत्तर प्रदेश शासन)",
    nameHi: "उत्तर प्रदेश सरकार (UP Govt)",
    org: "Government of Uttar Pradesh",
    handleX: "@UPGovt",
    urlX: "https://x.com/UPGovt",
    handleIg: "@upgovt",
    urlIg: "https://www.instagram.com/upgovt/",
    urlYt: "https://www.youtube.com/c/UPGovtOfficial",
    accent: "from-purple-600 to-fuchsia-600",
  },
];

export function OfficialSocialVideos({ lang }: { lang: Lang }) {
  const hi = lang === "hi";
  const videos = VIDEOS.slice(0, 6);

  const noaItems = ALL_ITEMS.filter((i) => !i.isGuide && i.sourceName.includes("News On AIR")).slice(0, 5);
  const pibFill = ALL_ITEMS.filter((i) => !i.isGuide && i.sourceName.includes("PIB")).slice(0, 5);
  const newsDeskItems: { item: UpdateItem; sourceTag: string }[] = [];
  for (const it of [...noaItems, ...pibFill]) {
    if (newsDeskItems.length >= 5) break;
    if (newsDeskItems.some((n) => n.item.slug === it.slug)) continue;
    newsDeskItems.push({ item: it, sourceTag: it.sourceName.includes("News On AIR") ? "News On AIR" : "PIB" });
  }

  return (
    <div className="space-y-6">
      {/* Top row: Official News/Blog feed (internal pages) + Verified Social Handles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Official News & Blogs Desk */}
        <section className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 flex flex-col">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
                <Radio className="w-3 h-3" />
                {hi ? "आधिकारिक समाचार डेस्क" : "Official News & Blogs Desk"}
              </span>
              <h3 className="mt-2.5 text-base sm:text-lg font-extrabold text-slate-900">
                {hi ? "सरकारी समाचार व ब्लॉग — सीधे विवरण पेज पर" : "Govt News & Blogs — Read Full Details"}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {hi
                  ? "News On AIR (Prasar Bharati) और PIB के आधिकारिक प्रकाशन, पूरे विवरण के साथ"
                  : "Official releases from News On AIR (Prasar Bharati) & PIB with full detail pages"}
              </p>
            </div>
          </div>

          <ul className="divide-y divide-slate-100 flex-1">
            {newsDeskItems.map(({ item, sourceTag }) => {
              const cat = getCategoryById(item.category);
              return (
                <li key={item.slug} className="py-3 first:pt-0 last:pb-0">
                  <Link href={`/${lang}/${item.category}/${item.slug}`} className="group block">
                    <div className="flex items-center gap-2 text-[10px] font-semibold mb-1">
                      <span className={`px-2 py-0.5 rounded-full ${sourceTag === "News On AIR" ? "bg-red-50 text-red-700" : "bg-blue-50 text-blue-700"}`}>
                        {sourceTag}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full ring-1 ring-inset ${cat.badgeClass}`}>{catShort(cat, lang)}</span>
                      {item.publishedAt && <span className="text-slate-400 font-medium">{formatDate(item.publishedAt, lang)}</span>}
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-blue-700 line-clamp-2 leading-snug transition">
                      {cleanItemTitle(item, lang)}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <Link href={`/${lang}/notifications`} className="font-semibold text-blue-700 hover:underline inline-flex items-center gap-1">
              {hi ? "सभी सरकारी सूचनाएं देखें" : "Browse all notifications"} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href="https://newsonair.gov.in/"
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="text-slate-500 hover:text-blue-700 inline-flex items-center gap-1"
            >
              newsonair.gov.in <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </section>

        {/* Verified Official Social Handles */}
        <section className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full">
                <ShieldCheck className="w-3 h-3" />
                {hi ? "सत्यापित सरकारी सोशल हैंडल" : "Verified Official Handles"}
              </span>
              <h3 className="mt-2.5 text-base sm:text-lg font-extrabold text-slate-900">
                {hi ? "X (Twitter), Instagram और YouTube पर सीधे सरकारी अकाउंट" : "Official X, Instagram & YouTube Accounts"}
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {OFFICIAL_HANDLES.map((h) => (
              <div key={h.nameEn} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 hover:border-blue-200 transition">
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${h.accent} text-white flex items-center justify-center shrink-0`}>
                    <Tv className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 leading-tight">{hi ? h.nameHi : h.nameEn}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5 truncate">{h.org}</div>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {h.urlX && (
                    <a
                      href={h.urlX}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-white border border-slate-200 hover:border-slate-400 text-slate-800 px-2.5 py-1.5 rounded-lg transition"
                    >
                      <XIcon className="w-3 h-3" />
                      {h.handleX}
                    </a>
                  )}
                  {h.urlIg && (
                    <a
                      href={h.urlIg}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-white border border-slate-200 hover:border-pink-300 hover:text-pink-700 text-slate-800 px-2.5 py-1.5 rounded-lg transition"
                    >
                      <InstagramIcon className="w-3 h-3" />
                      {h.handleIg || "Instagram"}
                    </a>
                  )}
                  {h.urlYt && (
                    <a
                      href={h.urlYt}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-white border border-slate-200 hover:border-red-300 hover:text-red-600 text-slate-800 px-2.5 py-1.5 rounded-lg transition"
                    >
                      <YouTubeIcon className="w-3 h-3 text-red-600" />
                      YouTube
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 rounded-xl bg-blue-50/70 border border-blue-100 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-600">
            <FileText className="w-3.5 h-3.5 inline mr-1.5 text-blue-600 align-text-bottom" />
            {hi
              ? "X और Instagram के पोस्ट बिना लॉगिन सीधे स्क्रैप या एम्बेड नहीं किए जा सकते (लॉगिन वॉल और प्लेटफ़ॉर्म नियम)। इसलिए यहाँ सरकारी वेबसाइटों से सत्यापित आधिकारिक हैंडल दिए हैं — क्लिक करने पर सीधे उस सरकारी संस्था की आधिकारिक प्रोफ़ाइल खुलेगी। यहाँ कोई नकली पोस्ट नहीं दिखाया गया है।"
              : "X and Instagram posts cannot be scraped or embedded without login (login walls and platform rules). Instead, we link directly to official handles verified from government websites — clicking opens the authentic official profile. No fake posts are shown here."}
          </p>
        </section>
      </div>

      {/* Official PIB YouTube briefings */}
      {videos.length > 0 && (
        <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
                <Play className="w-3 h-3" />
                {hi ? "PIB आधिकारिक वीडियो ब्रीफ़िंग" : "Official PIB Video Briefings"}
              </span>
              <h3 className="mt-2 text-base sm:text-lg font-extrabold text-slate-900">
                {hi ? "मंत्रालयों के सीधे प्रेस ब्रीफ़िंग और योजना वीडियो (YouTube)" : "Direct Government Briefings & Scheme Videos (YouTube)"}
              </h3>
            </div>
            <a
              href="https://www.youtube.com/channel/UCGn6a5SI8SNlj7WylmPD6GQ"
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 shrink-0"
            >
              <YouTubeIcon className="w-4 h-4" />
              PIB YouTube Channel <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {videos.map((v) => (
              <a
                key={v.videoId}
                href={v.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="group rounded-2xl border border-slate-200 bg-white hover:border-red-300 hover:shadow-md transition overflow-hidden flex flex-col"
              >
                <div className="relative aspect-video w-full bg-gradient-to-br from-slate-800 via-slate-900 to-black overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="w-12 h-12 rounded-full bg-red-600/85 flex items-center justify-center text-white">
                      <Play className="w-5 h-5 ml-0.5" />
                    </span>
                  </div>
                  {v.thumbnail && (
                    // External official YouTube thumbnail — plain img avoids remote domain config & layout shift via fixed aspect-video
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={v.thumbnail}
                      alt={v.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                    />
                  )}
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-black/80 px-2 py-0.5 text-[10px] font-semibold text-white">
                    <Play className="w-3 h-3" /> YouTube
                  </span>
                </div>
                <div className="p-3.5 flex-1 flex flex-col">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-red-700 leading-snug line-clamp-2">
                    {cleanWordTruncate(v.title, 105, true)}
                  </h4>
                  <div className="mt-auto pt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{v.publishedAt ? formatDate(v.publishedAt, lang) : "PIB"}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-red-600">
                      {hi ? "वीडियो देखें" : "Watch on YouTube"} <ExternalLink className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
