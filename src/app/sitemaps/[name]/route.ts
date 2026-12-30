import { getSitemapNames, getSitemapXml } from "@/lib/sitemap-data";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams(): { name: string }[] {
  return getSitemapNames().map((name) => ({ name }));
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ name: string }> }
): Promise<Response> {
  const { name } = await params;
  const xml = getSitemapXml(name);
  if (!xml) {
    return new Response("Not found", { status: 404 });
  }
  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=120",
    },
  });
}
