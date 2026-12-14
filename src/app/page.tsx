import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  Cpu,
  Image as ImageIcon,
  PlaySquare,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wallet,
} from "lucide-react";
import { mvpTools, siteConfig } from "@/config/site";
import { pseoTools } from "@/config/pseoTools";
import { getAllPosts } from "@/lib/posts";
import { AdSlot } from "@/components/AdSlot";
import { ArticleCover } from "@/components/ArticleCover";

const toolIcons: Record<string, React.ReactNode> = {
  "safe-zone-tester": <Smartphone className="h-5 w-5 text-indigo-600" />,
  "ecommerce-margin-calculator": <Calculator className="h-5 w-5 text-emerald-600" />,
  "freelance-rate-calculator": <Wallet className="h-5 w-5 text-amber-600" />,
  "ai-api-cost-calculator": <Cpu className="h-5 w-5 text-violet-600" />,
  "aspect-ratio-dpi-resizer": <ImageIcon className="h-5 w-5 text-sky-600" />,
  "youtube-thumbnail-previewer": <PlaySquare className="h-5 w-5 text-rose-600" />,
};

export const revalidate = 60;

export default async function HomePage() {
  const posts = await getAllPosts();

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              Free Browser-Side Toolkit for Digital Businesses
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Precision Calculators &amp; Visual Tools for Creators, Sellers &amp; Freelancers
            </h1>
            <p className="mt-4 text-lg leading-8 text-slate-600">
              {siteConfig.description}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="#tools"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Explore Free Tools
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Read Data-Backed Guides
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-5 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                100% Local Browser Processing
              </span>
              <span>No Login Required</span>
              <span>Updated 2026 Fee &amp; API Tables</span>
            </div>
          </div>
        </div>
      </section>

      {/* MVP Tools Grid */}
      <section id="tools" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Interactive Web Tools
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Purpose-built utilities with transparent formulas and instant results.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {mvpTools.map((tool) => (
            <Link
              key={tool.slug}
              href={`/tools/${tool.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 ring-1 ring-slate-200/80">
                    {toolIcons[tool.slug]}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                    {tool.category}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-indigo-700">
                  {tool.shortName}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{tool.tagline}</p>
              </div>

              <div className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
                Launch Tool
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>

        <AdSlot format="horizontal" className="mt-10" />
      </section>

      {/* Dedicated Platform-Specific Calculators Directory (1-Hop Internal Links for pSEO) */}
      <section id="platform-tools" className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                Platform-Specific Fee, Safe-Zone &amp; AI Cost Calculators
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Pre-configured presets for {pseoTools.length} marketplaces, creator programs, and AI APIs.
              </p>
            </div>
            <span className="text-xs font-semibold text-indigo-600">
              {pseoTools.length} Dedicated Presets
            </span>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {pseoTools.map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="group flex items-center justify-between rounded-xl border border-slate-200/90 bg-slate-50/60 px-3.5 py-2.5 text-xs font-semibold text-slate-800 transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700"
              >
                <span className="truncate">{tool.shortName}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Guides */}
      <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Data-Backed Workflow Guides
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Real simulations and transparent benchmarks powered by our calculators.
            </p>
          </div>
          <Link
            href="/blog"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all &rarr;
          </Link>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {posts.slice(0, 3).map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
            >
              <div>
                <div className="overflow-hidden border-b border-slate-100 transition duration-300 group-hover:brightness-105">
                  <ArticleCover
                    title={post.title}
                    category={post.category}
                    readingTime={post.readingTime}
                    compact
                  />
                </div>
                <div className="p-5 pb-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="rounded bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">
                      {post.category}
                    </span>
                    <span>&middot;</span>
                    <span>{post.readingTime}</span>
                  </div>
                  <h3 className="mt-3 text-base font-bold leading-snug text-slate-900 group-hover:text-indigo-700">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
                    {post.excerpt}
                  </p>
                </div>
              </div>
              <div className="px-5 pb-5 pt-3">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                  Read guide <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
