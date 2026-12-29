import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { INGEST_META } from "@/lib/data";
import { OFFICIAL_PORTAL_LINKS } from "@/lib/guides";
import { formatDateTime, ui } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import { Logo } from "./logo";

const FOOTER_CATEGORY_LINKS = [
  { slug: "jobs", hi: "सरकारी नौकरी भर्ती", en: "Government Jobs" },
  { slug: "results", hi: "सरकारी रिजल्ट", en: "Exam Results" },
  { slug: "admit-cards", hi: "प्रवेश पत्र (एडमिट कार्ड)", en: "Admit Cards" },
  { slug: "schemes", hi: "सरकारी योजनाएँ", en: "Government Schemes" },
  { slug: "exams", hi: "परीक्षा तिथि और उत्तर कुंजी", en: "Exam Dates & Answer Keys" },
  { slug: "notifications", hi: "सरकारी सूचनाएँ", en: "Official Notifications" },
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
            <p className="text-xs leading-relaxed text-[#4A463F] mt-4">{t.disclaimerShort}</p>
            <p className="mt-3 text-xs text-[#4A463F] tabular-nums">
              {hi ? "अंतिम ऑटो-सिंक समय: " : "Last auto-sync time: "}
              <span className="font-semibold text-[#17191C]">
                {formatDateTime(INGEST_META.lastRunAt, lang)}
              </span>
            </p>
            <p className="text-[11px] text-[#6B665D] mt-1">
              {hi
                ? "यह सिंक समय है, किसी सरकारी सूचना की जारी तिथि नहीं।"
                : "This is a sync time, not an official issue date."}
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
                <Link href={`/${lang}/disclaimer`} className="text-[#3F3B34] hover:text-[#12315B] hover:underline">{t.disclaimer}</Link>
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
              {hi ? "सीधे आधिकारिक पोर्टल (बाहरी साइट)" : "Direct Official Portals (External)"}
            </h2>
            <ul className="space-y-2 text-xs">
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

        <div className="mt-10 pt-5 border-t border-[#CFC9BE] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#57534A]">
          <p>© {new Date().getFullYear()} oppertunity.xyz</p>
          <p>
            {hi
              ? "गैर-सरकारी स्वतंत्र पोर्टल • फॉर्म भरने और शुल्क जमा करने से पहले मूल सरकारी सूचना अवश्य पढ़ें"
              : "Independent non-government portal • Read the original official notice before applying or paying fees"}
          </p>
        </div>
      </div>
    </footer>
  );
}
