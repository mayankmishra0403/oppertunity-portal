import type { Metadata } from "next";
import { Suspense } from "react";
import { Noto_Sans, Noto_Sans_Devanagari } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import type { Lang } from "@/lib/types";
import { SITE_NAME, SITE_URL, ui } from "@/lib/i18n";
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

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default:
        lang === "hi"
          ? "Opportunity — सरकारी नौकरी, रिजल्ट, प्रवेश पत्र और योजनाएं | oppertunity.xyz"
          : "Opportunity — Sarkari Result, Govt Jobs, Admit Card & Schemes | oppertunity.xyz",
      template: `%s | ${SITE_NAME}`,
    },
    description: t.heroSubtitle,
    keywords: [
      "sarkari result",
      "sarkari job",
      "admit card",
      "government schemes",
      "sarkari yojana",
      "latest jobs",
      "upsc result",
      "nta admit card",
      "oppertunity",
      "opportunity sarkari",
    ],
    applicationName: SITE_NAME,
    authors: [{ name: "Opportunity Editorial", url: SITE_URL }],
    creator: SITE_NAME,
    alternates: {
      canonical: `/${lang}`,
      languages: {
        en: "/en",
        hi: "/hi",
      },
    },
    openGraph: {
      type: "website",
      locale: lang === "hi" ? "hi_IN" : "en_IN",
      alternateLocale: lang === "hi" ? "en_IN" : "hi_IN",
      siteName: SITE_NAME,
      title: lang === "hi" ? "Opportunity — सरकारी अपडेट हिन्दी में" : "Opportunity — Sarkari Updates, Directly from Official Sources",
      description: t.heroSubtitle,
      url: `/${lang}`,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Opportunity — Sarkari Jobs, Results, Admit Cards & Schemes",
      description: t.heroSubtitle,
      images: ["/og-image.png"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" },
    },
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

  return (
    <html lang={lang} data-scroll-behavior="smooth" className={`${notoSans.variable} ${notoDevanagari.variable}`}>
      <head>
        {adsenseClient && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body className={`${lang === "hi" ? "lang-hi" : ""} flex min-h-screen flex-col antialiased`}>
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
