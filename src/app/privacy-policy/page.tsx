import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${siteConfig.name}, including cookie, analytics, and Google AdSense disclosures.`,
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-slate-500">Last updated: December 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-7 text-slate-700">
        <section>
          <h2 className="text-lg font-bold text-slate-900">1. Browser-Only Tool Processing</h2>
          <p className="mt-2">
            At {siteConfig.name} ({siteConfig.url}), all calculations, image previews, DPI inspections, and resizing tools run locally inside your web browser. We do not collect, upload, or retain files or financial inputs entered into our calculators.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900">2. Log Data & Analytics</h2>
          <p className="mt-2">
            Like most websites, we may use privacy-conscious analytics (such as Google Analytics 4) to understand aggregate traffic patterns, device types, and which tools are most helpful. This information does not personally identify you.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900">3. Google AdSense & Third-Party Advertising Cookies</h2>
          <p className="mt-2">
            We use Google AdSense to serve display advertisements to keep our tools free. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites. Google&apos;s use of advertising cookies enables it and its partners to serve ads based on your visit to our sites and/or other sites on the Internet.
          </p>
          <p className="mt-2">
            You may opt out of personalized advertising by visiting{" "}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 underline"
            >
              Google Ads Settings
            </a>{" "}
            or{" "}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 underline"
            >
              aboutads.info
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900">4. Affiliate Links Disclosure</h2>
          <p className="mt-2">
            Some guides and resource links on {siteConfig.name} may be affiliate links. If you sign up or purchase through those links, we may earn a commission at no extra cost to you.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900">5. Contact</h2>
          <p className="mt-2">
            If you have questions about this Privacy Policy or data requests under GDPR/CCPA, please reach out to us via our{" "}
            <Link href="/contact" className="text-indigo-600 underline">
              Contact Form
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
