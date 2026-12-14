import Link from "next/link";
import { ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { mvpTools, siteConfig, ToolMeta } from "@/config/site";
import { AdSlot } from "@/components/AdSlot";
import { AffiliateRecommendationBox } from "@/components/AffiliateRecommendationBox";

export interface FaqItem {
  question: string;
  answer: string;
}

interface ToolPageShellProps {
  tool: ToolMeta;
  children: React.ReactNode;
  howItWorksTitle: string;
  howItWorksParagraphs: string[];
  formulaNotes: string[];
  faqs: FaqItem[];
}

export function ToolPageShell({
  tool,
  children,
  howItWorksTitle,
  howItWorksParagraphs,
  formulaNotes,
  faqs,
}: ToolPageShellProps) {
  const relatedTools = mvpTools.filter((t) => t.slug !== tool.slug).slice(0, 3);

  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    url: `${siteConfig.url}/tools/${tool.slug}`,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description: tool.description,
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs text-slate-500">
        <Link href="/" className="hover:text-indigo-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/#tools" className="hover:text-indigo-600">
          Tools
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-slate-800">{tool.shortName}</span>
      </nav>

      {/* Header */}
      <div className="mb-8 max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          {tool.category} &middot; {tool.badge}
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {tool.name}
        </h1>
        <p className="mt-3 text-base leading-7 text-slate-600">{tool.tagline}</p>
        <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <ShieldCheck className="h-4 w-4" />
          100% browser-side calculation &mdash; your files and inputs never leave your device.
        </div>
      </div>

      {/* Main Interactive Tool */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        {children}
      </section>

      {/* Contextual High-Ticket Affiliate Slot (renders only when partner URLs are configured) */}
      <AffiliateRecommendationBox category={tool.category} />

      {/* Strategic Ad Placement directly beneath tool output */}
      <AdSlot format="horizontal" />

      {/* Rich SEO Guide + Formulas + FAQ (Critical for AdSense approval & Google rankings) */}
      <section className="mt-12 grid gap-10 lg:grid-cols-3">
        <article className="space-y-8 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {howItWorksTitle}
            </h2>
            <div className="mt-4 space-y-4 text-sm leading-7 text-slate-700">
              {howItWorksParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <h3 className="mt-8 text-lg font-bold text-slate-900">
              Formulas & Methodology Used
            </h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
              {formulaNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Frequently Asked Questions
            </h2>
            <div className="mt-5 divide-y divide-slate-100">
              {faqs.map((faq, idx) => (
                <div key={idx} className="py-4 first:pt-0 last:pb-0">
                  <h3 className="text-base font-semibold text-slate-900">{faq.question}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </article>

        {/* Sidebar: Related Tools (Internal Linking for PV & SEO) */}
        <aside className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              More Free Tools
            </h2>
            <div className="mt-4 space-y-3">
              {relatedTools.map((rt) => (
                <Link
                  key={rt.slug}
                  href={`/tools/${rt.slug}`}
                  className="group block rounded-xl border border-slate-200/80 p-3.5 transition hover:border-indigo-300 hover:bg-indigo-50/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                      {rt.shortName}
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
                  </div>
                  <p className="mt-1 text-xs leading-5 text-slate-600">{rt.tagline}</p>
                </Link>
              ))}
            </div>
          </div>

          <AdSlot format="rectangle" />
        </aside>
      </section>
    </div>
  );
}
