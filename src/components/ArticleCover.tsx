import { Wrench } from "lucide-react";
import { siteConfig } from "@/config/site";

interface ArticleCoverProps {
  title: string;
  category: string;
  readingTime: string;
  compact?: boolean;
}

function getTheme(category: string) {
  const c = category.toLowerCase();
  if (
    c.includes("ecom") ||
    c.includes("etsy") ||
    c.includes("shopify") ||
    c.includes("fee") ||
    c.includes("margin")
  ) {
    return {
      bg: "from-emerald-950 via-teal-900 to-slate-900",
      accent: "bg-emerald-400 text-slate-950",
      accentText: "text-emerald-300",
    };
  }
  if (c.includes("ai") || c.includes("api") || c.includes("tech") || c.includes("dev")) {
    return {
      bg: "from-indigo-950 via-indigo-900 to-slate-900",
      accent: "bg-indigo-400 text-slate-950",
      accentText: "text-indigo-300",
    };
  }
  if (c.includes("freelanc") || c.includes("pricing") || c.includes("rate") || c.includes("consult")) {
    return {
      bg: "from-amber-950 via-amber-900 to-slate-900",
      accent: "bg-amber-400 text-slate-950",
      accentText: "text-amber-300",
    };
  }
  if (
    c.includes("creator") ||
    c.includes("video") ||
    c.includes("social") ||
    c.includes("tiktok") ||
    c.includes("reels")
  ) {
    return {
      bg: "from-violet-950 via-purple-900 to-slate-900",
      accent: "bg-violet-400 text-slate-950",
      accentText: "text-violet-300",
    };
  }
  if (c.includes("print") || c.includes("dpi") || c.includes("design") || c.includes("image")) {
    return {
      bg: "from-sky-950 via-sky-900 to-slate-900",
      accent: "bg-sky-400 text-slate-950",
      accentText: "text-sky-300",
    };
  }
  return {
    bg: "from-slate-950 via-slate-800 to-slate-900",
    accent: "bg-indigo-400 text-slate-950",
    accentText: "text-indigo-300",
  };
}

export function ArticleCover({
  title,
  category,
  readingTime,
  compact = false,
}: ArticleCoverProps) {
  const theme = getTheme(category);

  return (
    <div
      className={`relative flex w-full flex-col justify-between overflow-hidden bg-gradient-to-br ${theme.bg} text-white ${
        compact
          ? "aspect-[2/1] p-4"
          : "rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-sm"
      }`}
    >
      {/* Subtle decorative glow */}
      <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

      <div className="relative flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`flex items-center justify-center rounded-lg font-black ${theme.accent} ${
              compact ? "h-6 w-6" : "h-8 w-8"
            }`}
          >
            <Wrench className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
          </span>
          <span className={`font-bold tracking-tight ${compact ? "text-xs" : "text-sm"}`}>
            {siteConfig.name}
          </span>
        </div>

        <span
          className={`rounded-full border border-white/25 bg-white/10 font-semibold ${
            compact ? "px-2.5 py-0.5 text-[10px]" : "px-3 py-1 text-xs"
          }`}
        >
          {category}
        </span>
      </div>

      <div className={`relative ${compact ? "my-2" : "my-7 max-w-2xl"}`}>
        <p
          className={`font-extrabold leading-snug tracking-tight text-white ${
            compact ? "line-clamp-2 text-sm" : "text-xl sm:text-3xl"
          }`}
        >
          {title}
        </p>
        {!compact ? (
          <p className="mt-2 text-xs text-white/75 sm:text-sm">
            Verified 2026 Simulation &amp; Interactive Calculator Guide
          </p>
        ) : null}
      </div>

      <div
        className={`relative flex items-center justify-between border-t border-white/15 pt-2 text-white/75 ${
          compact ? "text-[10px]" : "pt-4 text-xs"
        }`}
      >
        <span>{siteConfig.url.replace(/^https?:\/\/(www\.)?/, "")}</span>
        <span className={`font-bold ${theme.accentText}`}>
          {readingTime} &middot; 2026 Data
        </span>
      </div>
    </div>
  );
}
