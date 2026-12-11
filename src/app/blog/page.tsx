import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getAllPosts } from "@/lib/posts";
import { ArticleCover } from "@/components/ArticleCover";

export const metadata: Metadata = {
  title: "Workflow Guides & Benchmarks",
  description: `Data-backed guides, fee comparisons, and creator benchmarks published by ${siteConfig.name}.`,
};

export const revalidate = 60;

const POSTS_PER_PAGE = 10;

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const allPosts = await getAllPosts();
  const totalPages = Math.max(1, Math.ceil(allPosts.length / POSTS_PER_PAGE));
  const parsedPage = Number(page || "1");
  const currentPage =
    Number.isFinite(parsedPage) && parsedPage >= 1 ? Math.min(Math.floor(parsedPage), totalPages) : 1;

  const visiblePosts = allPosts.slice(
    (currentPage - 1) * POSTS_PER_PAGE,
    currentPage * POSTS_PER_PAGE
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Workflow Guides &amp; Benchmarks
        </h1>
        <p className="mt-3 text-base leading-7 text-slate-600">
          Every article is backed by live simulations from our calculators—no fluff, just real numbers for creators, sellers, freelancers, and AI builders.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {visiblePosts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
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
              <div className="p-6 pb-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="rounded bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700">
                    {post.category}
                  </span>
                  <span>&middot;</span>
                  <time dateTime={post.publishedAt}>{post.publishedAt}</time>
                  <span>&middot;</span>
                  <span>{post.readingTime}</span>
                </div>
                <h2 className="mt-3 text-xl font-bold leading-snug text-slate-900 group-hover:text-indigo-700">
                  {post.title}
                </h2>
                <p className="mt-2.5 line-clamp-3 text-sm leading-6 text-slate-600">
                  {post.excerpt}
                </p>
              </div>
            </div>
            <div className="px-6 pb-6 pt-3">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
                Read full breakdown
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* SEO-friendly Pagination for /blog */}
      {totalPages > 1 ? (
        <nav
          aria-label="Pagination"
          className="mt-12 flex flex-wrap items-center justify-center gap-1.5 text-sm"
        >
          <Link
            href="/blog"
            aria-disabled={currentPage <= 1}
            className={`rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold ${
              currentPage <= 1
                ? "pointer-events-none text-slate-300"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            &laquo;
          </Link>
          <Link
            href={currentPage <= 2 ? "/blog" : `/blog?page=${currentPage - 1}`}
            aria-disabled={currentPage <= 1}
            className={`rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-semibold ${
              currentPage <= 1
                ? "pointer-events-none text-slate-300"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            Prev
          </Link>

          {(() => {
            const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
            const end = Math.min(totalPages, start + 4);
            return Array.from({ length: end - start + 1 }, (_, i) => start + i).map((num) => (
              <Link
                key={num}
                href={num === 1 ? "/blog" : `/blog?page=${num}`}
                className={`min-w-10 rounded-xl px-3.5 py-2 text-center font-semibold ${
                  num === currentPage
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {num}
              </Link>
            ));
          })()}

          <Link
            href={`/blog?page=${Math.min(totalPages, currentPage + 1)}`}
            aria-disabled={currentPage >= totalPages}
            className={`rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-semibold ${
              currentPage >= totalPages
                ? "pointer-events-none text-slate-300"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            Next
          </Link>
          <Link
            href={`/blog?page=${totalPages}`}
            aria-disabled={currentPage >= totalPages}
            className={`rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold ${
              currentPage >= totalPages
                ? "pointer-events-none text-slate-300"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            &raquo;
          </Link>
        </nav>
      ) : null}
    </div>
  );
}
