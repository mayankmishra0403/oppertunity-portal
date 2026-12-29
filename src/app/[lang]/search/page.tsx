import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Lang } from "@/lib/types";
import { SearchClient } from "@/components/search-client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: raw } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";
  return {
    title: lang === "hi" ? "खोजें — सरकारी अपडेट खोज" : "Search — Find Sarkari Updates",
    description:
      lang === "hi"
        ? "सरकारी नौकरी, रिजल्ट, प्रवेश पत्र और योजनाओं की आधिकारिक सूचनाओं में खोजें।"
        : "Search official sarkari jobs, results, admit cards and scheme notices.",
    robots: { index: false, follow: true },
    alternates: { canonical: `/${lang}/search` },
  };
}

export default async function SearchPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: raw } = await params;
  if (raw !== "en" && raw !== "hi") notFound();
  const lang: Lang = raw;

  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
          <h1 className="text-2xl font-bold text-slate-900 mb-3">
            {lang === "hi" ? "सरकारी अपडेट खोजें" : "Search Sarkari Updates"}
          </h1>
          {lang === "hi" ? "खोज लोड हो रही है…" : "Loading search…"}
        </div>
      }
    >
      <SearchClient lang={lang} />
    </Suspense>
  );
}
