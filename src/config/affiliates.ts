import type { ToolMeta } from "@/config/site";

export interface AffiliateOffer {
  id: string;
  brand: string;
  category: ToolMeta["category"];
  badge: string;
  headline: string;
  description: string;
  ctaLabel: string;
  envVarName: string;
  url: string;
}

function cleanUrl(raw: string | undefined): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("https://") || trimmed.startsWith("http://") ? trimmed : "";
}

/**
 * Central Contextual Affiliate Offers mapped by tool category.
 *
 * SAFETY & ADSENSE COMPLIANCE:
 * - An offer ONLY appears on live pages once its NEXT_PUBLIC_AFF_*_URL environment variable
 *   is set in Vercel (Config type) or .env.local.
 * - While unset, zero placeholder links render, keeping AdSense review 100% clean.
 */
export const AFFILIATE_OFFERS: AffiliateOffer[] = [
  // E-Commerce Calculators (Etsy, Whatnot, Depop, Mercari, Vinted, Shopify, Amazon, eBay, Gumroad)
  {
    id: "shopify",
    brand: "Shopify",
    category: "E-Commerce",
    badge: "0% Marketplace Commission",
    headline: "Keep more margin with your own storefront",
    description:
      "Tired of 10%–20% marketplace fees? Launch your own direct-to-consumer store with Shopify Payments (2.9% + $0.30) and zero referral commissions.",
    ctaLabel: "Start Shopify Free Trial",
    envVarName: "NEXT_PUBLIC_AFF_SHOPIFY_URL",
    url: cleanUrl(process.env.NEXT_PUBLIC_AFF_SHOPIFY_URL),
  },
  {
    id: "printify",
    brand: "Printify",
    category: "E-Commerce",
    badge: "Zero Inventory POD",
    headline: "Sell custom apparel & posters with zero upfront stock",
    description:
      "Connect Printify directly to Etsy, Shopify, or TikTok Shop to fulfill high-margin custom products automatically on demand.",
    ctaLabel: "Try Printify Free",
    envVarName: "NEXT_PUBLIC_AFF_PRINTIFY_URL",
    url: cleanUrl(process.env.NEXT_PUBLIC_AFF_PRINTIFY_URL),
  },

  // Creator Visual & Monetization Tools (YT Thumbnail, Safe-Zone, DPI, Sponsor Rate, TikTok Affiliate)
  {
    id: "elevenlabs",
    brand: "ElevenLabs",
    category: "Creators",
    badge: "Creator Audio AI",
    headline: "Studio-grade AI voiceovers & dubbing in 30+ languages",
    description:
      "Produce crisp, natural narration for YouTube videos, Shorts, Reels, and TikTok Shop reviews in seconds—no studio mic required.",
    ctaLabel: "Try ElevenLabs Free",
    envVarName: "NEXT_PUBLIC_AFF_ELEVENLABS_URL",
    url: cleanUrl(process.env.NEXT_PUBLIC_AFF_ELEVENLABS_URL),
  },
  {
    id: "opusclip",
    brand: "OpusClip",
    category: "Creators",
    badge: "Shorts Automation",
    headline: "Turn 1 long YouTube video into 10 viral Shorts automatically",
    description:
      "AI detects the strongest hooks, auto-reframes 9:16 vertical crops inside safe zones, and adds animated captions in one click.",
    ctaLabel: "Try OpusClip Free",
    envVarName: "NEXT_PUBLIC_AFF_OPUSCLIP_URL",
    url: cleanUrl(process.env.NEXT_PUBLIC_AFF_OPUSCLIP_URL),
  },

  // Freelancer Calculators
  {
    id: "wise",
    brand: "Wise Business",
    category: "Freelancers",
    badge: "Low FX Fees",
    headline: "Get paid by international clients without 4% bank markups",
    description:
      "Receive USD, EUR, GBP, and AUD like a local using real mid-market exchange rates and keep more of every freelance invoice.",
    ctaLabel: "Explore Wise Business",
    envVarName: "NEXT_PUBLIC_AFF_WISE_URL",
    url: cleanUrl(process.env.NEXT_PUBLIC_AFF_WISE_URL),
  },
  {
    id: "freshbooks",
    brand: "FreshBooks",
    category: "Freelancers",
    badge: "Invoicing & Tax",
    headline: "Turn your project quote into a paid client invoice in 60 seconds",
    description:
      "Automate recurring retainers, time tracking, expense receipts, and quarterly tax estimates built specifically for solo consultants.",
    ctaLabel: "Try FreshBooks Free",
    envVarName: "NEXT_PUBLIC_AFF_FRESHBOOKS_URL",
    url: cleanUrl(process.env.NEXT_PUBLIC_AFF_FRESHBOOKS_URL),
  },

  // AI & Tech Calculators (OpenAI, Gemini, Claude, DeepSeek)
  {
    id: "make",
    brand: "Make",
    category: "AI & Tech",
    badge: "Visual AI Automation",
    headline: "Connect OpenAI, Gemini & Claude into automated workflows visually",
    description:
      "Build multi-step AI content, CRM, and e-commerce automations without writing boilerplate glue code—starts free.",
    ctaLabel: "Start Free on Make",
    envVarName: "NEXT_PUBLIC_AFF_MAKE_URL",
    url: cleanUrl(process.env.NEXT_PUBLIC_AFF_MAKE_URL),
  },
  {
    id: "openrouter",
    brand: "OpenRouter",
    category: "AI & Tech",
    badge: "Multi-Model API",
    headline: "Route GPT, Claude, Gemini & DeepSeek through a single API key",
    description:
      "Switch models instantly to cut monthly token bills by 60%–90% with automatic fallback and unified usage analytics.",
    ctaLabel: "Explore OpenRouter",
    envVarName: "NEXT_PUBLIC_AFF_OPENROUTER_URL",
    url: cleanUrl(process.env.NEXT_PUBLIC_AFF_OPENROUTER_URL),
  },
];

export function getActiveAffiliateOffers(category: ToolMeta["category"]): AffiliateOffer[] {
  return AFFILIATE_OFFERS.filter((o) => o.category === category && Boolean(o.url));
}
