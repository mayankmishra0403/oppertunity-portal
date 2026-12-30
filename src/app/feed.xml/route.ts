import { ALL_ITEMS } from "@/lib/data";
import { getCategoryById, catName } from "@/lib/categories";
import { SITE_NAME, SITE_URL } from "@/lib/i18n";
import { cleanItemTitle, cleanWordTruncate, toIsoWithTz } from "@/lib/seo";

export const dynamic = "force-static";

function xmlEscape(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function GET(): Response {
  const items = ALL_ITEMS.filter((i) => !i.isGuide).slice(0, 60);
  const nowRfc = new Date().toUTCString();

  const itemXml = items
    .map((item) => {
      const lang = /[\u0900-\u097F]/.test(item.titleHi) ? "hi" : "en";
      const url = `${SITE_URL}/${lang}/${item.category}/${item.slug}`;
      const title = cleanWordTruncate(cleanItemTitle(item, lang), 140, false);
      const summary = lang === "hi" ? item.summaryHi || item.summaryEn : item.summaryEn || item.summaryHi;
      const desc = cleanWordTruncate(summary || item.originalTitle, 280, true);
      const cat = getCategoryById(item.category);
      const iso = toIsoWithTz(item.publishedAt || item.fetchedAt);
      const pubDate = iso && !Number.isNaN(Date.parse(iso)) ? new Date(iso).toUTCString() : nowRfc;

      return [
        "    <item>",
        `      <title>${xmlEscape(title)}</title>`,
        `      <link>${xmlEscape(url)}</link>`,
        `      <guid isPermaLink="true">${xmlEscape(url)}</guid>`,
        `      <pubDate>${pubDate}</pubDate>`,
        `      <category>${xmlEscape(catName(cat, lang))}</category>`,
        `      <description>${xmlEscape(desc)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xmlEscape(SITE_NAME)} — सरकारी अपडेट / Sarkari Updates</title>
    <link>${SITE_URL}/hi</link>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <description>नवीनतम सरकारी नौकरी, सरकारी रिजल्ट, प्रवेश पत्र, उत्तर कुंजी और योजनाएं — सरकारी पोर्टल और Sarkari Result से ऑटो-अपडेट।</description>
    <language>hi-IN</language>
    <lastBuildDate>${nowRfc}</lastBuildDate>
    <ttl>30</ttl>
${itemXml}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
