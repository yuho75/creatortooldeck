"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Menu, X, Wrench } from "lucide-react";
import { siteConfig } from "@/config/site";
import { ThemeToggle } from "@/components/ThemeToggle";

const navItems = [
  { href: "/#tools", label: "Tools" },
  { href: "/tools/youtube-thumbnail-previewer", label: "YT Thumbnail" },
  { href: "/tools/safe-zone-tester", label: "Safe-Zone" },
  { href: "/tools/ecommerce-margin-calculator", label: "E-Com Margin" },
  { href: "/blog", label: "Guides" },
  { href: "/about", label: "About" },
];

const SECRET_CLICK_TARGET = 7;
const CLICK_WINDOW_MS = 2500;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const clickCountRef = useRef(0);
  const lastClickAtRef = useRef(0);
  const unlockingRef = useRef(false);

  async function handleLogoClick(e: React.MouseEvent<HTMLAnchorElement>) {
    const now = Date.now();
    if (now - lastClickAtRef.current > CLICK_WINDOW_MS) {
      clickCountRef.current = 0;
    }

    clickCountRef.current += 1;
    lastClickAtRef.current = now;

    // On rapid consecutive clicks (2nd..7th), prevent link navigation flicker
    if (clickCountRef.current >= 2 || pathname === "/") {
      e.preventDefault();
    }

    if (clickCountRef.current >= SECRET_CLICK_TARGET && !unlockingRef.current) {
      e.preventDefault();
      unlockingRef.current = true;
      clickCountRef.current = 0;
      try {
        const res = await fetch("/api/studio-unlock", { method: "POST" });
        if (res.ok) {
          router.push("/admin");
        }
      } finally {
        unlockingRef.current = false;
      }
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          onClick={handleLogoClick}
          className="flex select-none items-center gap-2.5 font-bold text-slate-900"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Wrench className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-tight">{siteConfig.name}</span>
        </Link>

        <div className="flex items-center gap-3 md:gap-5">
          <nav className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-600 transition hover:text-indigo-600"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            aria-label="Toggle navigation"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </header>
  );
}
