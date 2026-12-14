import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getPseoToolBySlug, pseoTools } from "@/config/pseoTools";
import { ToolPageShell } from "@/components/ToolPageShell";
import { EcommerceMarginCalculator } from "@/components/tools/EcommerceMarginCalculator";
import { SafeZoneTester } from "@/components/tools/SafeZoneTester";
import { AiApiCostCalculator } from "@/components/tools/AiApiCostCalculator";
import { CreatorMonetizationCalculator } from "@/components/tools/CreatorMonetizationCalculator";

export function generateStaticParams() {
  return pseoTools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const spec = getPseoToolBySlug(slug);
  if (!spec) return { title: "Tool Not Found" };

  return {
    title: spec.name,
    description: spec.description,
    keywords: spec.keywords,
  };
}

export default async function DedicatedPseoToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const spec = getPseoToolBySlug(slug);
  if (!spec) notFound();

  const siblingTools = pseoTools
    .filter((t) => t.category === spec.category && t.slug !== spec.slug)
    .slice(0, 6);

  return (
    <div>
      <ToolPageShell
        tool={spec}
        howItWorksTitle={spec.howItWorksTitle}
        howItWorksParagraphs={spec.howItWorksParagraphs}
        formulaNotes={spec.formulaNotes}
        faqs={spec.faqs}
      >
        {spec.config.kind === "ecommerce" ? (
          <EcommerceMarginCalculator
            initialPlatform={spec.config.platform}
            initialPrice={spec.config.defaultPrice}
          />
        ) : spec.config.kind === "safezone" ? (
          <SafeZoneTester initialPlatform={spec.config.platform} />
        ) : spec.config.kind === "sponsorship" ? (
          <CreatorMonetizationCalculator mode="sponsorship" />
        ) : spec.config.kind === "tiktok_affiliate" ? (
          <CreatorMonetizationCalculator mode="tiktok_affiliate" />
        ) : (
          <AiApiCostCalculator highlightProvider={spec.config.provider} />
        )}
      </ToolPageShell>

      {/* Sibling Platform Switcher (Strong Internal Linking Mesh for pSEO) */}
      {siblingTools.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Compare Other Specialized {spec.category} Calculators
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {siblingTools.map((sib) => (
                <Link
                  key={sib.slug}
                  href={`/tools/${sib.slug}`}
                  className="group flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-indigo-700"
                >
                  <span>{sib.shortName}</span>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
