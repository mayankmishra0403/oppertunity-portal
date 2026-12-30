import { getSitemapIndexXml } from "@/lib/sitemap-data";

export const dynamic = "force-static";

export function GET(): Response {
  return new Response(getSitemapIndexXml(), {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=120",
    },
  });
}
