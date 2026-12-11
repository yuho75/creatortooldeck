import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About Us",
  description: `Learn about ${siteConfig.name} and our mission to build fast, accurate, privacy-first browser tools for creators, sellers, and freelancers.`,
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        About {siteConfig.name}
      </h1>
      <p className="mt-4 text-base leading-7 text-slate-600">
        {siteConfig.name} builds fast, practical, browser-based calculators and visual utilities for independent creators, e-commerce sellers, freelancers, and AI builders.
      </p>

      <div className="mt-10 space-y-8 text-sm leading-7 text-slate-700">
        <section>
          <h2 className="text-xl font-bold text-slate-900">Why We Built This</h2>
          <p className="mt-2">
            Most online calculators hide simple formulas behind paywalls, cluttered popups, or outdated fee tables. We set out to build clean, single-purpose web utilities that answer real business questions in seconds—whether you are checking TikTok safe zones before publishing, verifying Etsy and Shopify profit margins, calculating a sustainable freelance hourly rate, or comparing monthly LLM API costs.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">Privacy-First Architecture</h2>
          <p className="mt-2">
            Every calculator and image tool on {siteConfig.name} executes directly inside your browser. Your uploaded thumbnails, financial numbers, and pricing scenarios are never sent to or stored on our servers.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">Editorial & Formula Transparency</h2>
          <p className="mt-2">
            Every tool page documents the exact mathematical formulas, platform fee schedules, and real-world assumptions behind its numbers. If a platform changes its fee structure or API pricing, we update our calculators and note the revision date clearly.
          </p>
        </section>
      </div>
    </div>
  );
}
