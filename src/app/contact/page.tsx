import type { Metadata } from "next";
import { Mail, MessageSquare } from "lucide-react";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with the ${siteConfig.name} team for tool requests, fee updates, or partnerships.`,
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Contact Us</h1>
      <p className="mt-4 text-base leading-7 text-slate-600">
        Have a calculator you want us to build, spotted an updated platform fee or AI API rate, or interested in a partnership? We read every message.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <Mail className="h-6 w-6 text-indigo-600" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">Email Support</h2>
          <p className="mt-2 text-sm text-slate-600">
            For general inquiries, bug reports, or privacy requests:
          </p>
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:underline"
          >
            {siteConfig.contactEmail}
          </a>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <MessageSquare className="h-6 w-6 text-emerald-600" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">Tool & Fee Updates</h2>
          <p className="mt-2 text-sm text-slate-600">
            Notice a change in Etsy, Shopify, Amazon FBA, or LLM API pricing? Send us the official pricing link and we will update the calculator within 48 hours.
          </p>
        </div>
      </div>
    </div>
  );
}
