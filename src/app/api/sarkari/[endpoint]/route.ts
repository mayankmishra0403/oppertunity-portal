import { PUBLIC_API_ENDPOINTS, buildPublicApiPayload } from "@/lib/public-api";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams(): { endpoint: string }[] {
  return PUBLIC_API_ENDPOINTS.map((e) => ({ endpoint: `${e}.json` }));
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ endpoint: string }> }
): Promise<Response> {
  const { endpoint } = await params;
  const key = endpoint.replace(/\.json$/i, "").toLowerCase();
  const payload = buildPublicApiPayload(key);
  if (!payload) {
    return Response.json({ success: false, error: "Unknown endpoint" }, { status: 404 });
  }
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
      "Cache-Control": "public, max-age=120",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
