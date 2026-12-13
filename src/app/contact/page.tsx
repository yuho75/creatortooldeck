import type { Metadata } from "next";
import { ShieldCheck, MessageSquare } from "lucide-react";
import { siteConfig } from "@/config/site";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with the ${siteConfig.name} team for tool requests, fee updates, privacy inquiries, or partnerships.`,
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Contact Us</h1>
      <p className="mt-4 text-base leading-7 text-slate-600">
        Have a calculator you want us to build, spotted an updated platform fee or AI API rate, or have a privacy inquiry? Send us a message directly using the form below.
      </p>

      <div className="mt-8">
        <ContactForm />
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <MessageSquare className="h-5 w-5 text-indigo-600" />
          <h2 className="mt-3 text-sm font-bold text-slate-900">Tool &amp; Fee Updates</h2>
          <p className="mt-1.5 text-xs leading-6 text-slate-600">
            Notice a change in Etsy, Shopify, Amazon FBA, or LLM API pricing? Send us the official pricing link via the form and we will update the calculator within 48 hours.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          <h2 className="mt-3 text-sm font-bold text-slate-900">Privacy &amp; Data Requests</h2>
          <p className="mt-1.5 text-xs leading-6 text-slate-600">
            For GDPR, CCPA, or copyright inquiries, select &ldquo;Privacy / GDPR / CCPA Request&rdquo; in the topic dropdown above for prioritized review.
          </p>
        </div>
      </div>
    </div>
  );
}
