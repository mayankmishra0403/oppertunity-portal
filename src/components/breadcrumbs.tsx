import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { SITE_URL, ui } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ lang, items }: { lang: Lang; items: Crumb[] }) {
  const t = ui(lang);
  const homeCrumb: Crumb = { label: t.home, href: `/${lang}` };
  const all: Crumb[] = [homeCrumb, ...items];
  const fallbackLastUrl = `${SITE_URL}/${lang}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: c.label.replace(/\s+/g, " ").trim().slice(0, 110),
      item: c.href ? `${SITE_URL}${c.href}` : idx === 0 ? `${SITE_URL}/${lang}` : fallbackLastUrl,
    })),
  };

  return (
    <nav aria-label="Breadcrumb" className="py-3.5">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        {all.map((c, idx) => {
          const isLast = idx === all.length - 1;
          return (
            <li key={`${c.label}-${idx}`} className="flex items-center gap-1.5 min-w-0">
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
              {!isLast && c.href ? (
                <Link href={c.href} className="hover:text-blue-700 transition inline-flex items-center gap-1">
                  {idx === 0 && <Home className="w-3.5 h-3.5" />}
                  <span>{c.label}</span>
                </Link>
              ) : (
                <span aria-current={isLast ? "page" : undefined} className="text-slate-800 font-medium line-clamp-1 max-w-xs">
                  {idx === 0 && <Home className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />}
                  {c.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
