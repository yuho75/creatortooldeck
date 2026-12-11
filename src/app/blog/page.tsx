import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Workflow Guides & Benchmarks",
  description: `Data-backed guides, fee comparisons, and creator benchmarks published by ${siteConfig.name}.`,
};

export const revalidate = 60;

export default async function BlogIndexPage() {
  const posts = await getAllPosts();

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
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
          >
            <div>
              <div className="aspect-[1200/630] w-full overflow-hidden border-b border-slate-100 bg-slate-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/blog/${post.slug}/opengraph-image`}
                  alt={post.title}
                  width={1200}
                  height={630}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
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
    </div>
  );
}
