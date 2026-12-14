export interface ToolMeta {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  category: "Creators" | "E-Commerce" | "Freelancers" | "AI & Tech";
  badge: string;
  keywords: string[];
}

/**
 * 중앙 사이트 설정 파일
 * 나중에 도메인/브랜드 이름이 확정되면 .env 또는 아래 기본값 1줄만 바꾸면
 * 로고, 메타태그, 정책 페이지, 사이트맵, 저작권 문구 전체가 자동으로 반영됩니다.
 */
export const siteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "CreatorToolDeck",
  tagline: "Free Precision Calculators & Workflow Tools for Creators, Sellers & Freelancers",
  description:
    "Fast, browser-based calculators and visual utilities for TikTok/Reels creators, Etsy & Shopify sellers, freelancers, and AI builders. 100% free, privacy-first, no signup required.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://creatortooldeck.com").replace(/\/$/, ""),
  adsensePublisherId:
    process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID || "ca-pub-5395652837026950",
  twitterHandle: "@creatortooldeck",
  foundedYear: 2026,
};

export const mvpTools: ToolMeta[] = [
  {
    slug: "safe-zone-tester",
    name: "TikTok, Reels & Shorts Safe-Zone Overlay Tester",
    shortName: "Safe-Zone Tester",
    tagline: "Preview exactly where platform UI icons and captions cover your vertical video or thumbnail.",
    description:
      "Upload any 9:16 image or video frame to preview TikTok, YouTube Shorts, and Instagram Reels UI overlays in real time. Download a safe-zone guide PNG instantly.",
    category: "Creators",
    badge: "Visual Utility",
    keywords: [
      "tiktok safe zone template",
      "instagram reels safe zone tester",
      "youtube shorts safe area overlay",
      "vertical video ui overlay checker",
    ],
  },
  {
    slug: "ecommerce-margin-calculator",
    name: "E-Commerce Profit & Fee Margin Calculator",
    shortName: "E-Commerce Margin",
    tagline: "Calculate true net profit, platform fees, ROAS break-even, and target pricing for Etsy, Shopify, Amazon & eBay.",
    description:
      "Compare real net profit margins across Etsy, Shopify, Amazon FBA, and eBay including transaction fees, payment processing, shipping, COGS, and ad spend.",
    category: "E-Commerce",
    badge: "High-Intent Calc",
    keywords: [
      "etsy fee profit calculator",
      "shopify profit margin calculator",
      "amazon fba margin calculator",
      "ecommerce break even roas calculator",
    ],
  },
  {
    slug: "freelance-rate-calculator",
    name: "Freelance Hourly Rate & Project Quote Calculator",
    shortName: "Freelance Rate",
    tagline: "Reverse-engineer your profitable hourly rate and client project quote from your real take-home income goal.",
    description:
      "Factor in taxes, non-billable admin time, paid time off, and business expenses to calculate your minimum viable hourly rate, day rate, and copy-ready project quote.",
    category: "Freelancers",
    badge: "Pricing Tool",
    keywords: [
      "freelance hourly rate calculator",
      "consultant day rate calculator",
      "freelance project quote estimator",
      "self employed hourly rate formula",
    ],
  },
  {
    slug: "ai-api-cost-calculator",
    name: "AI API Token & Monthly Cost Comparison Calculator",
    shortName: "AI API Cost Calc",
    tagline: "Compare real monthly API bills across OpenAI GPT, Google Gemini, Anthropic Claude, and DeepSeek models.",
    description:
      "Estimate and rank monthly and annual LLM API costs based on input/output tokens, daily requests, and caching savings across leading frontier and budget AI models.",
    category: "AI & Tech",
    badge: "Developer Favorite",
    keywords: [
      "openai vs gemini api cost calculator",
      "claude api pricing calculator",
      "llm token cost estimator",
      "ai api monthly budget calculator",
    ],
  },
  {
    slug: "aspect-ratio-dpi-resizer",
    name: "Social Media & Print-on-Demand Aspect Ratio & DPI Resizer",
    shortName: "Aspect Ratio & DPI",
    tagline: "Check print DPI quality for Etsy/POD products and resize images to exact social specs in your browser.",
    description:
      "Inspect image pixel dimensions, verify 300 DPI print readiness for posters and apparel, and export crisp resized PNG/WebP assets locally without uploading to any server.",
    category: "Creators",
    badge: "Browser Local",
    keywords: [
      "print on demand dpi checker",
      "300 dpi image size calculator",
      "social media aspect ratio resizer",
      "etsy printable resolution checker",
    ],
  },
  {
    slug: "youtube-thumbnail-previewer",
    name: "YouTube Thumbnail & Mobile Feed Previewer (Dark/Light + A/B Tester)",
    shortName: "YT Thumbnail Preview",
    tagline: "Test your YouTube thumbnail in Dark Mode, Light Mode, Mobile Feed, and Up Next sidebars with A/B comparison.",
    description:
      "Free browser-local YouTube thumbnail previewer and A/B tester. Check 1280×720 resolution, dark-mode contrast, mobile title truncation, and timestamp overlap before uploading.",
    category: "Creators",
    badge: "Visual Utility",
    keywords: [
      "youtube thumbnail previewer",
      "youtube thumbnail dark mode tester",
      "youtube thumbnail ab test preview",
      "youtube mobile feed thumbnail checker",
    ],
  },
];

export function getToolBySlug(slug: string): ToolMeta | undefined {
  return mvpTools.find((t) => t.slug === slug);
}
