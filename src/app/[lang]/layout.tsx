import type { Metadata } from "next";
import { Suspense } from "react";
import { Noto_Sans, Noto_Sans_Devanagari, Noto_Serif, Tiro_Devanagari_Hindi } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import type { Lang } from "@/lib/types";
import { SITE_NAME, SITE_URL, ui } from "@/lib/i18n";
import { LOGO_PNG_URL, buildAlternates, ogImages } from "@/lib/seo";
import { PostHogAnalytics } from "@/components/posthog-analytics";
import { SearchProvider } from "@/components/search-dialog";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const notoSans = Noto_Sans({
  subsets: ["latin"],
  variable: "--font-noto-sans",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-noto-devanagari",
  display: "swap",
});

const notoSerif = Noto_Serif({
  subsets: ["latin"],
  variable: "--font-noto-serif",
  display: "swap",
});

const tiroDevanagari = Tiro_Devanagari_Hindi({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["devanagari"],
  variable: "--font-tiro-devanagari",
  display: "swap",
});

export const dynamicParams = false;
export function generateStaticParams(): { lang: Lang }[] {
  return [{ lang: "en" }, { lang: "hi" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: raw } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";
  const t = ui(lang);
  const defaultTitle =
    lang === "hi"
      ? "Opportunity — सरकारी नौकरी, रिजल्ट, प्रवेश पत्र और सरकारी योजनाएं"
      : "Opportunity — Sarkari Jobs, Sarkari Result, Admit Card & Schemes";

  const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
  const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim();

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: defaultTitle,
      template: `%s | ${SITE_NAME}`,
    },
    description: t.siteDescription,
    keywords: [
      "sarkari result", "sarkari result 2026", "sarkari job", "sarkari jobs 2026", "sarkari naukri",
      "sarkari bharti", "sarkari yojana", "sarkari exam", "sarkari admit card", "sarkari answer key",
      "admit card", "admit card 2026", "hall ticket", "exam date", "exam date 2026", "answer key",
      "answer key 2026", "syllabus", "merit list", "cut off marks", "last date form", "free job alert",
      "latest jobs", "government jobs", "govt jobs 2026", "10th pass jobs", "12th pass jobs",
      "graduate jobs", "ssc", "ssc cgl", "ssc gd", "upsc", "rrb", "railway jobs", "ibps", "sbi po",
      "bank jobs", "nta", "neet", "jee main", "cuet", "upsssc", "uppsc", "bpsc",
      "up sarkari result", "bihar sarkari result", "राजस्थान भर्ती",
      "government schemes", "pm kisan", "ayushman card", "scholarship",
      "सरकारी नौकरी", "सरकारी रिजल्ट", "सरकारी भर्ती", "प्रवेश पत्र", "उत्तर कुंजी", "परीक्षा तिथि", "सिलेबस",
      "सरकारी योजना", "छात्रवृत्ति", "पेंशन योजना", "आयुष्मान कार्ड",
      "opportunity", "oppertunity", "oppertunity.xyz",
    ],
    applicationName: SITE_NAME,
    authors: [{ name: `${SITE_NAME} Editorial`, url: `${SITE_URL}/${lang}/about` }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    category: "Government Information & Employment",
    formatDetection: { telephone: false, email: false, address: false },
    appleWebApp: {
      capable: true,
      title: SITE_NAME,
      statusBarStyle: "default",
    },
    alternates: buildAlternates(lang, ""),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: lang === "hi" ? "hi_IN" : "en_IN",
      alternateLocale: lang === "hi" ? ["en_IN"] : ["hi_IN"],
      title: defaultTitle,
      description: t.heroSubtitle,
      url: `/${lang}`,
      images: ogImages(lang),
    },
    twitter: {
      card: "summary_large_image",
      title: defaultTitle,
      description: t.heroSubtitle,
      images: ["/og-image.png"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      },
    },
    ...(googleVerification || bingVerification
      ? {
          verification: {
            ...(googleVerification ? { google: googleVerification } : {}),
            ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
          },
        }
      : {}),
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang: raw } = await params;
  if (raw !== "en" && raw !== "hi") notFound();
  const lang: Lang = raw;
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-1350030335514411";
  const t = ui(lang);

  const siteLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: "Opportunity — Sarkari Updates",
        url: SITE_URL,
        description: t.siteDescription,
        logo: {
          "@type": "ImageObject",
          "@id": `${SITE_URL}/#logo`,
          url: LOGO_PNG_URL,
          contentUrl: LOGO_PNG_URL,
          width: 512,
          height: 512,
        },
        image: { "@id": `${SITE_URL}/#logo` },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        alternateName: ["oppertunity.xyz", "Opportunity Sarkari Result"],
        url: SITE_URL,
        description: t.siteDescription,
        inLanguage: ["hi", "en"],
        publisher: { "@id": `${SITE_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/${lang}/search?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html
      lang={lang}
      data-scroll-behavior="smooth"
      className={`${notoSans.variable} ${notoDevanagari.variable} ${notoSerif.variable} ${tiroDevanagari.variable}`}
    >
      <head>
        {adsenseClient && (
          <>
            <meta name="google-adsense-account" content={adsenseClient} />
            <script
              async
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
              crossOrigin="anonymous"
            />
          </>
        )}
      </head>
      <body className={`${lang === "hi" ? "lang-hi" : ""} flex min-h-screen flex-col antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd).replace(/</g, "\\u003c") }}
        />
        <Suspense fallback={null}>
          <PostHogAnalytics />
        </Suspense>
        <SearchProvider lang={lang}>
          <SiteHeader lang={lang} />
          <main className="flex-1">{children}</main>
          <SiteFooter lang={lang} />
        </SearchProvider>
      </body>
    </html>
  );
}
