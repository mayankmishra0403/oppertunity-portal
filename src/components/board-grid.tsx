import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import type { CategoryId, Lang, UpdateItem } from "@/lib/types";
import { getCategoryById, catName } from "@/lib/categories";
import { CompactUpdateRow } from "./update-row";
import { CategoryIcon } from "./category-icon";

export function BoardColumn({
  categoryId,
  items,
  lang,
  maxItems = 10,
}: {
  categoryId: CategoryId;
  items: UpdateItem[];
  lang: Lang;
  maxItems?: number;
}) {
  const cat = getCategoryById(categoryId);
  const displayItems = items.slice(0, maxItems);

  return (
    <section className={`bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col border-t-4 ${cat.borderAccent}`}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/70">
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-lg ${cat.iconBg} text-white flex items-center justify-center`}>
            <CategoryIcon name={cat.icon} className="w-4 h-4" />
          </div>
          <h2 className="text-[15px] font-bold text-slate-900">{catName(cat, lang)}</h2>
        </div>
        <Link
          href={`/${lang}/${cat.slug}`}
          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition"
          title={lang === "hi" ? "सभी देखें" : "View all"}
          aria-label={lang === "hi" ? "सभी देखें" : "View all"}
        >
          <Plus className="w-4 h-4" />
        </Link>
      </div>

      <ul className="px-4 flex-1 divide-y divide-slate-100">
        {displayItems.map((item) => (
          <CompactUpdateRow key={item.slug} item={item} lang={lang} />
        ))}
      </ul>

      <div className="p-3 border-t border-slate-100 bg-slate-50/60">
        <Link
          href={`/${lang}/${cat.slug}`}
          className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 py-1.5 rounded-lg hover:bg-blue-50 transition"
        >
          {lang === "hi" ? "सभी अपडेट देखें" : "View All Updates"} <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
}
