import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Wrench } from "lucide-react";
import { getToolBySlug, siteConfig } from "@/config/site";
import { getAllPosts, getPostBySlug } from "@/lib/posts";
import { AdSlot } from "@/components/AdSlot";

export const revalidate = 60;

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Guide Not Found" };

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt,
      url: `${siteConfig.url}/blog/${post.slug}`,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const relatedTool = post.relatedToolSlug ? getToolBySlug(post.relatedToolSlug) : undefined;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    image: `${siteConfig.url}/blog/${post.slug}/opengraph-image`,
    datePublished: post.publishedAt,
    author: { "@type": "Organization", name: siteConfig.name },
    publisher: { "@type": "Organization", name: siteConfig.name },
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Guides
      </Link>

      <header className="mt-5">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="rounded bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700">
            {post.category}
          </span>
          <span>&middot;</span>
          <time dateTime={post.publishedAt}>{post.publishedAt}</time>
          <span>&middot;</span>
          <span>{post.readingTime}</span>
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-3 text-base leading-7 text-slate-600">{post.excerpt}</p>
      </header>

      {/* Auto-generated publication cover visual (zero copyright risk, boosts UX & Discover) */}
      <figure className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/blog/${post.slug}/opengraph-image`}
          alt={post.title}
          width={1200}
          height={630}
          className="h-auto w-full object-cover"
        />
      </figure>

      {/* Embedded Interactive Tool CTA (Bridges Blog Traffic -> Tool Engagement!) */}
      {relatedTool ? (
        <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Wrench className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-bold text-indigo-950">
                Try the Interactive {relatedTool.shortName}
              </p>
              <p className="mt-0.5 text-xs text-indigo-800">{relatedTool.tagline}</p>
            </div>
          </div>
          <Link
            href={`/tools/${relatedTool.slug}`}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Run Your Numbers
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : null}

      <AdSlot format="horizontal" />

      {/* Clean Article Body */}
      <div
        className="mt-8 space-y-5 text-base leading-8 text-slate-800 [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-bold [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 [&_table]:w-full [&_table]:overflow-hidden [&_table]:rounded-xl [&_table]:border [&_table]:border-slate-200 [&_table]:text-sm [&_thead]:bg-slate-100 [&_th]:px-4 [&_th]:py-2.5 [&_th]:text-left [&_th]:font-semibold [&_td]:border-t [&_td]:border-slate-100 [&_td]:px-4 [&_td]:py-2.5"
        dangerouslySetInnerHTML={{ __html: post.contentHtml }}
      />

      <AdSlot format="horizontal" className="mt-10" />
    </article>
  );
}
