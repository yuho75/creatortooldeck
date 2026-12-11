import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Workflow Guides & Benchmarks",
  description: `Data-backed guides, fee comparisons, and creator benchmarks published by ${siteConfig.name}.`,
};

export const revalidate = 300;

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
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-indigo-300 hover:shadow-md"
          >
            <div>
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
              <p className="mt-2.5 text-sm leading-6 text-slate-600">{post.excerpt}</p>
            </div>
            <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
              Read full breakdown
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
