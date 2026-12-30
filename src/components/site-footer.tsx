import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { INGEST_META } from "@/lib/data";
import { OFFICIAL_PORTAL_LINKS } from "@/lib/guides";
import { formatDateTime, ui } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import { Logo } from "./logo";

const FOOTER_CATEGORY_LINKS = [
  { slug: "jobs", hi: "सरकारी नौकरी भर्ती", en: "Government Jobs" },
  { slug: "results", hi: "सरकारी रिजल्ट", en: "Sarkari Results" },
  { slug: "admit-cards", hi: "प्रवेश पत्र (एडमिट कार्ड)", en: "Admit Cards" },
  { slug: "schemes", hi: "सरकारी योजनाएँ", en: "Government Schemes" },
  { slug: "exams", hi: "परीक्षा तिथि और उत्तर कुंजी", en: "Exam Dates & Answer Keys" },
  { slug: "notifications", hi: "सरकारी सूचनाएँ", en: "Latest Notifications" },
];

// All slugs below are verified to have >= MIN_HUB_ITEMS / >= MIN_TAG_ITEMS items at build time.
const FOOTER_POPULAR_HUBS: { slug: string; label: string }[] = [
  { slug: "answer-key", label: "Answer Key" },
  { slug: "exam-date", label: "Exam Date 2026" },
  { slug: "syllabus", label: "Syllabus" },
  { slug: "last-date", label: "Last Date Forms" },
  { slug: "ssc", label: "SSC Jobs & Result" },
  { slug: "upsc", label: "UPSC Result" },
  { slug: "railway-rrb", label: "Railway RRB" },
  { slug: "bank-jobs", label: "Bank Jobs" },
  { slug: "ibps", label: "IBPS" },
  { slug: "free-job-alert", label: "Free Job Alert" },
  { slug: "10th-pass", label: "10th Pass Jobs" },
  { slug: "12th-pass", label: "12th Pass Jobs" },
  { slug: "graduate-jobs", label: "Graduate Jobs" },
  { slug: "iti-pass", label: "ITI Jobs" },
  { slug: "police-bharti", label: "Police Bharti" },
  { slug: "teaching-jobs", label: "Teacher Jobs" },
  { slug: "defence-jobs", label: "Defence Jobs" },
  { slug: "admission", label: "Admission 2026" },
  { slug: "uttar-pradesh", label: "UP Sarkari Result" },
  { slug: "bihar", label: "Bihar Bharti" },
  { slug: "rajasthan", label: "Rajasthan Jobs" },
  { slug: "madhya-pradesh", label: "MP Sarkari Result" },
  { slug: "sarkari-jobs-2026", label: "Sarkari Jobs 2026" },
  { slug: "sarkari-result-2026", label: "Sarkari Result 2026" },
];

const FOOTER_TOP_TAGS: { slug: string; label: string }[] = [
  { slug: "sarkari-result", label: "sarkari result" },
  { slug: "sarkari-job", label: "sarkari job" },
  { slug: "bharti", label: "bharti" },
  { slug: "graduate", label: "Graduate" },
  { slug: "teacher-jobs", label: "Teacher Jobs" },
  { slug: "hall-ticket", label: "Hall Ticket" },
  { slug: "police", label: "Police" },
  { slug: "upsssc", label: "UPSSSC" },
  { slug: "ssc", label: "SSC" },
  { slug: "railway", label: "Railway" },
  { slug: "bihar", label: "Bihar" },
  { slug: "offline-form", label: "Offline Form" },
];

const FOOTER_PORTAL_DOMAINS = [
  "ssc.gov.in",
  "upsc.gov.in",
  "nta.ac.in",
  "mksy.up.gov.in",
  "cmkamal.up.gov.in",
  "beneficiary.nha.gov.in",
  "www.myscheme.gov.in",
  "www.pib.gov.in",
];

export function SiteFooter({ lang }: { lang: Lang }) {
  const t = ui(lang);
  const hi = lang === "hi";
  const footerPortals = FOOTER_PORTAL_DOMAINS.map((d) =>
    OFFICIAL_PORTAL_LINKS.find((p) => p.domain === d)
  ).filter((p): p is (typeof OFFICIAL_PORTAL_LINKS)[number] => Boolean(p));

  return (
    <footer className="bg-[#EFECE5] text-[#17191C] mt-16 border-t-2 border-[#17191C]">
      <div className="max-w-7xl mx-auto px-4 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8">
          <div className="lg:col-span-4 pr-2">
            <Logo lang={lang} />
            <p className="text-xs leading-relaxed text-[#4A463F] mt-4">{t.siteDescription}</p>
            <p className="mt-3 text-xs text-[#4A463F] tabular-nums">
              {hi ? "अंतिम ऑटो-सिंक समय: " : "Last auto-sync time: "}
              <span className="font-semibold text-[#17191C]">
                {formatDateTime(INGEST_META.lastRunAt, lang)}
              </span>
            </p>
            <p className="text-[11px] text-[#6B665D] mt-1">
              {hi
                ? "सरकारी पोर्टल और Sarkari Result के अपडेट — हर 30 मिनट में ऑटो-सिंक।"
                : "Govt portal & Sarkari Result updates — auto-synced every 30 minutes."}
            </p>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold text-[#17191C] mb-3 uppercase tracking-wider border-b border-[#CFC9BE] pb-2">
              {hi ? "श्रेणियाँ" : "Categories"}
            </h2>
            <ul className="space-y-2 text-xs">
              {FOOTER_CATEGORY_LINKS.map((c) => (
                <li key={c.slug}>
                  <Link href={`/${lang}/${c.slug}`} className="text-[#3F3B34] hover:text-[#12315B] hover:underline">
                    {hi ? c.hi : c.en}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={`/${lang}/keywords`} className="font-semibold text-[#12315B] hover:underline">
                  {hi ? "सभी कीवर्ड हब और टैग" : "All Keyword Hubs & Tags"}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-bold text-[#17191C] mb-3 uppercase tracking-wider border-b border-[#CFC9BE] pb-2">
              {hi ? "गाइड और महत्वपूर्ण पेज" : "Guides & Important Pages"}
            </h2>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href={`/${lang}/schemes/mukhyamantri-kanya-sumangala-yojana-guide`}
                  className="font-semibold text-[#12315B] hover:underline"
                >
                  {hi
                    ? "मुख्यमंत्री कन्या सुमंगला योजना गाइड"
                    : "Mukhyamantri Kanya Sumangala Guide"}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${lang}/schemes/cm-kamal-yojana-apply-status-guide`}
                  className="text-[#3F3B34] hover:text-[#12315B] hover:underline"
                >
                  {hi ? "CM कमल योजना आवेदन गाइड" : "CM Kamal Yojana Guide"}
                </Link>
              </li>
              <li>
                <Link href={`/${lang}/about`} className="text-[#3F3B34] hover:text-[#12315B] hover:underline">{t.about}</Link>
              </li>
              <li>
                <Link href={`/${lang}/sources`} className="text-[#3F3B34] hover:text-[#12315B] hover:underline">{t.sourcesStatus}</Link>
              </li>
              <li>
                <Link href={`/${lang}/editorial-policy`} className="text-[#3F3B34] hover:text-[#12315B] hover:underline">{t.editorialPolicy}</Link>
              </li>
              <li>
                <Link href={`/${lang}/privacy`} className="text-[#3F3B34] hover:text-[#12315B] hover:underline">{t.privacy}</Link>
              </li>
              <li>
                <Link href={`/${lang}/contact`} className="text-[#3F3B34] hover:text-[#12315B] hover:underline">{t.contact}</Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-bold text-[#17191C] mb-3 uppercase tracking-wider border-b border-[#CFC9BE] pb-2">
              {hi ? "संबंधित पोर्टल (बाहरी लिंक)" : "Related Portals (External)"}
            </h2>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="https://www.sarkariresult.com/"
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="group flex items-baseline justify-between gap-2 text-[#3F3B34] hover:text-[#12315B]"
                >
                  <span className="group-hover:underline">Sarkari Result (Reference)</span>
                  <span className="inline-flex items-center gap-0.5 text-[10px] text-[#6B665D] shrink-0 font-mono">
                    sarkariresult.com
                    <ExternalLink className="w-2.5 h-2.5" />
                  </span>
                </a>
              </li>
              {footerPortals.map((p) => (
                <li key={p.url}>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="group flex items-baseline justify-between gap-2 text-[#3F3B34] hover:text-[#12315B]"
                  >
                    <span className="group-hover:underline">
                      {hi ? p.nameHi : p.name}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[10px] text-[#6B665D] shrink-0 font-mono">
                      {p.domain.replace(/^www\./, "")}
                      <ExternalLink className="w-2.5 h-2.5" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Popular Hubs & Top Search Tags — internal link cloud on every page */}
        <div className="mt-10 pt-6 border-t border-[#CFC9BE] space-y-4">
          <div>
            <h2 className="text-xs font-bold text-[#17191C] mb-2.5 uppercase tracking-wider">
              {hi ? "लोकप्रिय सरकारी हब (Popular Sarkari Hubs)" : "Popular Sarkari Hubs"}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {FOOTER_POPULAR_HUBS.map((h) => (
                <Link
                  key={h.slug}
                  href={`/${lang}/hub/${h.slug}`}
                  className="text-[11px] px-2.5 py-1 rounded bg-white border border-[#DCD7CC] text-[#3F3B34] hover:text-[#12315B] hover:border-[#12315B]/40 transition"
                >
                  {h.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-xs font-bold text-[#17191C] mb-2.5 uppercase tracking-wider">
              {hi ? "ट्रेंडिंग कीवर्ड टैग (Trending Sarkari Tags)" : "Trending Sarkari Tags"}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {FOOTER_TOP_TAGS.map((t) => (
                <Link
                  key={t.slug}
                  href={`/${lang}/tag/${t.slug}`}
                  className="text-[11px] px-2.5 py-1 rounded bg-[#F7F5F0] border border-[#E2DDD3] text-[#57534A] hover:text-[#12315B] hover:border-[#12315B]/30 transition"
                >
                  #{t.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-[#CFC9BE] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#57534A]">
          <p>© {new Date().getFullYear()} oppertunity.xyz — Opportunity</p>
          <p>
            {hi
              ? "Sarkari Result, Latest Jobs, Admit Card, Answer Key और Sarkari Yojana — Hindi & English में अपडेट"
              : "Sarkari Result, Latest Jobs, Admit Card, Answer Key & Sarkari Yojana — updated in Hindi & English"}
          </p>
        </div>
      </div>
    </footer>
  );
}
