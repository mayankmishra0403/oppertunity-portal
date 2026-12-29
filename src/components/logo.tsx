import Link from "next/link";
import type { Lang } from "@/lib/types";

export function Logo({ lang, light = false }: { lang: Lang; light?: boolean }) {
  return (
    <Link href={`/${lang}`} className="flex items-center gap-3 shrink-0 group">
      <span
        aria-hidden="true"
        className="relative flex items-center justify-center w-10 h-10 rounded-[3px] bg-[#12315B] text-white shrink-0"
      >
        <span className="serif-latin text-[24px] leading-none font-bold">O</span>
        <span className="absolute bottom-1 right-1 w-1.5 h-1.5 bg-[#D97742]" aria-hidden="true" />
      </span>
      <span className="leading-tight">
        <span
          className={`block serif-latin font-bold text-[22px] sm:text-[24px] tracking-tight ${
            light ? "text-white" : "text-[#17191C]"
          }`}
        >
          Opportunity
        </span>
        <span
          className={`block text-[11px] font-medium mt-0.5 ${
            light ? "text-slate-200" : "text-[#57534A]"
          }`}
        >
          oppertunity.xyz •{" "}
          {lang === "hi" ? "स्वतंत्र सरकारी जानकारी पोर्टल" : "Independent govt info portal"}
        </span>
      </span>
    </Link>
  );
}
