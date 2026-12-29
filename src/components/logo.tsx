import Link from "next/link";
import type { Lang } from "@/lib/types";

export function Logo({ lang, light = false }: { lang: Lang; light?: boolean }) {
  return (
    <Link href={`/${lang}`} className="flex items-center gap-2.5 shrink-0 group">
      <svg width="40" height="40" viewBox="0 0 64 64" className="shrink-0 drop-shadow-sm" aria-hidden="true">
        <defs>
          <linearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#0c1f4a" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#logoGrad)" />
        <path d="M32 11 L48 36 L32 30 L16 36 Z" fill="#ffffff" />
        <path d="M32 20 L48 45 L32 38 L16 45 Z" fill="#fb923c" />
        <rect x="15" y="49" width="34" height="4" rx="2" fill="#22c55e" />
      </svg>
      <div className="leading-tight">
        <div className={`font-extrabold text-xl tracking-tight ${light ? "text-white" : "text-slate-900"}`}>
          Opportunity
          <span className={`ml-1.5 text-[11px] font-semibold px-1.5 py-0.5 rounded ${light ? "bg-white/15 text-amber-200" : "bg-blue-50 text-blue-700"}`}>
            {lang === "hi" ? "हिन्दी" : "Hindi"}
          </span>
        </div>
        <div className={`text-[11px] font-medium ${light ? "text-blue-200" : "text-slate-500"}`}>
          oppertunity.xyz • {lang === "hi" ? "सरकारी अपडेट" : "Sarkari Updates"}
        </div>
      </div>
    </Link>
  );
}
