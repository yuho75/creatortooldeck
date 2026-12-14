import { ExternalLink, Sparkles } from "lucide-react";
import { getActiveAffiliateOffers } from "@/config/affiliates";
import type { ToolMeta } from "@/config/site";

interface AffiliateRecommendationBoxProps {
  category: ToolMeta["category"];
}

export function AffiliateRecommendationBox({ category }: AffiliateRecommendationBoxProps) {
  const offers = getActiveAffiliateOffers(category);
  if (offers.length === 0) return null;

  return (
    <section
      aria-label="Recommended Partner Tools"
      className="mt-6 rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 via-white to-slate-50 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" />
          Recommended Next Step for {category}
        </span>
        <span className="text-[11px] text-slate-500">
          Partner Disclosure: We may earn a commission at no extra cost to you.
        </span>
      </div>

      <div className={`mt-4 grid gap-4 ${offers.length > 1 ? "md:grid-cols-2" : ""}`}>
        {offers.map((offer) => (
          <div
            key={offer.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-indigo-300 hover:shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-slate-900">{offer.brand}</span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  {offer.badge}
                </span>
              </div>
              <p className="mt-1.5 text-sm font-bold text-slate-800">{offer.headline}</p>
              <p className="mt-1 text-xs leading-5 text-slate-600">{offer.description}</p>
            </div>

            <a
              href={offer.url}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              {offer.ctaLabel}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
