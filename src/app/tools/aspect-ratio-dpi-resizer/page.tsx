import type { Metadata } from "next";
import { getToolBySlug } from "@/config/site";
import { ToolPageShell } from "@/components/ToolPageShell";
import { AspectRatioDpiResizer } from "@/components/tools/AspectRatioDpiResizer";

const tool = getToolBySlug("aspect-ratio-dpi-resizer")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
  keywords: tool.keywords,
};

export default function AspectRatioDpiPage() {
  return (
    <ToolPageShell
      tool={tool}
      howItWorksTitle="Why 300 DPI Matters for Print-on-Demand & Exact Aspect Ratios Boost Social CTR"
      howItWorksParagraphs={[
        "Etsy digital print sellers, Printful apparel designers, and social media managers constantly hit two avoidable problems: uploading low-resolution artwork that prints blurry at 12×16 inches, or uploading mismatched aspect ratios that platforms awkwardly auto-crop.",
        "Digital screens look sharp at 72–96 PPI, which fools many creators into thinking a 1200px image is large enough for wall art. In physical printing, crisp output requires at least 300 pixels per inch (DPI)—meaning an 8×10 inch frame needs 2400×3000 pixels.",
        "This browser-local utility instantly audits your image's real print DPI across five standard frame and t-shirt sizes, then exports pixel-accurate WebP, PNG, or JPG versions for YouTube, Instagram, Pinterest, TikTok, and Open Graph banners.",
      ]}
      formulaNotes={[
        "Effective Print DPI = Pixel Dimension ÷ Physical Print Dimension (in inches).",
        "300+ DPI = Crisp studio print quality (recommended for Etsy wall art, mugs, and apparel).",
        "150–299 DPI = Acceptable for large posters viewed from a distance.",
        "Under 150 DPI = Visible pixelation or softness; upscale or regenerate artwork before selling.",
      ]}
      faqs={[
        {
          question: "Does resizing a small image to 2400×3000 px make it sharp for printing?",
          answer:
            "Standard canvas resizing changes pixel dimensions for social specs or framing, but cannot invent missing fine detail. Always inspect the DPI audit table first to confirm your original file has enough native pixels.",
        },
        {
          question: "Why should I export blog and web images as WebP?",
          answer:
            "WebP files are typically 25–35% smaller than PNG or JPG at equal visual quality, improving Core Web Vitals (LCP) and Google Search rankings.",
        },
        {
          question: "Is there a file size limit or server upload?",
          answer:
            "No server upload occurs—everything runs locally on your computer or phone, keeping unreleased client artwork and Etsy digital downloads 100% private.",
        },
      ]}
    >
      <AspectRatioDpiResizer />
    </ToolPageShell>
  );
}
