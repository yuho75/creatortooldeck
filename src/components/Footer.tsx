import Link from "next/link";
import { mvpTools, siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="text-lg font-bold text-slate-900">{siteConfig.name}</p>
            <p className="mt-3 max-w-md text-sm leading-6 text-slate-600">
              {siteConfig.description}
            </p>
            <p className="mt-4 text-xs text-slate-500">
              All calculations and image previews run directly in your browser. We never upload your private files to external servers.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Free Tools
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              {mvpTools.map((tool) => (
                <li key={tool.slug}>
                  <Link href={`/tools/${tool.slug}`} className="hover:text-indigo-600">
                    {tool.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Resources & Legal
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link href="/blog" className="hover:text-indigo-600">
                  Workflow Guides
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-indigo-600">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-indigo-600">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-indigo-600">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-indigo-600">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            &copy; {siteConfig.foundedYear} {siteConfig.name}. All rights reserved.
          </p>
          <p>Built for Creators, Sellers & Freelancers.</p>
        </div>
      </div>
    </footer>
  );
}
