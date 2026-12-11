import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of Service and calculation disclaimers for ${siteConfig.name}.`,
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        Terms of Service
      </h1>
      <p className="mt-2 text-xs text-slate-500">Last updated: December 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-7 text-slate-700">
        <section>
          <h2 className="text-lg font-bold text-slate-900">1. Acceptance of Terms</h2>
          <p className="mt-2">
            By accessing or using {siteConfig.name}, you agree to be bound by these Terms of Service. All tools and editorial guides are provided free of charge for informational and educational planning purposes.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900">2. Accuracy & Financial Disclaimer</h2>
          <p className="mt-2">
            While we strive to keep platform fee tables, tax estimates, and AI API pricing up to date, third-party platforms frequently adjust rates and policies. Calculations on {siteConfig.name} are estimates only and do not constitute legal, tax, accounting, or financial advice. Always confirm final figures with your platform dashboard or a qualified professional.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900">3. Intellectual Property</h2>
          <p className="mt-2">
            All original code, interface designs, and written guides on {siteConfig.name} remain the property of {siteConfig.name}. Outputs you generate using our tools (such as resized images or copied project quotes) belong 100% to you.
          </p>
        </section>
      </div>
    </div>
  );
}
