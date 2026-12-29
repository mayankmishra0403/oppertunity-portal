import type { Lang } from "@/lib/types";
import { Breadcrumbs } from "./breadcrumbs";
import { AdSlot } from "./ad-slot";

export function ProsePage({
  lang,
  title,
  subtitle,
  currentHref,
  children,
}: {
  lang: Lang;
  title: string;
  subtitle?: string;
  currentHref?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-4xl mx-auto px-4 pb-8">
      <Breadcrumbs lang={lang} items={[{ label: title, ...(currentHref ? { href: currentHref } : {}) }]} />
      <header className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 border-t-4 border-t-blue-600 shadow-sm mb-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{title}</h1>
        {subtitle && <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">{subtitle}</p>}
      </header>
      <AdSlot className="mb-5" minHeight={80} />
      <article className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5 text-sm sm:text-[15px] leading-relaxed text-slate-700 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-slate-900 [&_h2]:pt-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-2 [&_a]:text-blue-700 [&_a]:underline [&_a]:underline-offset-2">
        {children}
      </article>
    </div>
  );
}
