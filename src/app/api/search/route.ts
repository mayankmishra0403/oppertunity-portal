import { NextRequest, NextResponse } from "next/server";
import { searchItems } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const q = (sp.get("q") || "").slice(0, 200);
  const category = sp.get("category") || undefined;
  const source = sp.get("source") || undefined;
  const limit = Math.min(Math.max(Number(sp.get("limit") || 30) || 30, 1), 100);

  const all = searchItems(q, { category, source });
  return NextResponse.json(
    {
      query: q,
      total: all.length,
      results: all.slice(0, limit),
    },
    {
      headers: {
        "Cache-Control": "public, max-age=30, s-maxage=60",
      },
    }
  );
}
