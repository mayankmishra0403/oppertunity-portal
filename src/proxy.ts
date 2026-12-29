import { NextRequest, NextResponse } from "next/server";

const LOCALES = ["en", "hi"] as const;
type Locale = (typeof LOCALES)[number];

function preferredLocale(request: NextRequest): Locale {
  const cookieLang = request.cookies.get("opp_lang")?.value;
  if (cookieLang === "hi" || cookieLang === "en") return cookieLang;

  const accept = request.headers.get("accept-language") || "";
  if (/\bhi\b/i.test(accept)) return "hi";
  return "en";
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const firstSegment = pathname.split("/").filter(Boolean)[0];

  if (firstSegment && (LOCALES as readonly string[]).includes(firstSegment)) {
    const response = NextResponse.next();
    response.cookies.set("opp_lang", firstSegment, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return response;
  }

  // Redirect non-locale paths (/ or /jobs etc.) to the preferred language version
  const locale = preferredLocale(request);
  const targetPath = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
  const url = new URL(`${targetPath}${search}`, request.url);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
