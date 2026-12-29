"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";

export default function LocaleNotFound() {
  const pathname = usePathname() || "/en";
  const lang = pathname.startsWith("/hi") ? "hi" : "en";

  return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <div className="text-6xl font-black text-blue-700">404</div>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">
        {lang === "hi" ? "पेज नहीं मिला" : "Page not found"}
      </h1>
      <p className="mt-3 text-slate-600">
        {lang === "hi"
          ? "यह जानकारी हटाई गई हो सकती है या लिंक बदला गया हो। नीचे दी गई श्रेणियों में नवीनतम अपडेट देखें।"
          : "This update may have been moved or is no longer listed. Explore our latest categories below."}
      </p>
      <Link
        href={`/${lang}`}
        className="mt-6 inline-block px-6 py-3 rounded-xl bg-blue-700 text-white font-semibold hover:bg-blue-800 transition"
      >
        {lang === "hi" ? "होम पेज पर जाएं" : "Back to Homepage"}
      </Link>
      <div className="mt-8 flex flex-wrap justify-center gap-2.5">
        {CATEGORIES.map((c) => (
          <Link
            key={c.id}
            href={`/${lang}/${c.slug}`}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700 transition"
          >
            {lang === "hi" ? c.nameHi : c.nameEn}
          </Link>
        ))}
      </div>
    </div>
  );
}
