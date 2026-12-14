import type { Metadata } from "next";
import { ToolPageShell } from "@/components/ToolPageShell";
import { YouTubeThumbnailPreviewer } from "@/components/tools/YouTubeThumbnailPreviewer";
import { getToolBySlug } from "@/config/site";

const fallbackTool = {
  slug: "youtube-thumbnail-previewer",
  name: "YouTube Thumbnail & Mobile Feed Previewer (Dark/Light + A/B Tester)",
  shortName: "YouTube Thumbnail Previewer",
  tagline:
    "Test how your YouTube thumbnail looks in Dark Mode, Light Mode, Mobile Feed, and Up Next sidebars with timestamp danger-zone checks.",
  description:
    "Free browser-local YouTube thumbnail previewer and A/B tester. Check 1280×720 resolution, dark-mode contrast, mobile title truncation, and bottom-right timestamp overlap before uploading.",
  category: "Creators" as const,
  badge: "Killer Visual Tool",
  keywords: [
    "youtube thumbnail previewer",
    "youtube thumbnail dark mode tester",
    "youtube thumbnail ab test preview",
    "youtube mobile feed thumbnail checker",
  ],
};

export const metadata: Metadata = {
  title: fallbackTool.name,
  description: fallbackTool.description,
  keywords: fallbackTool.keywords,
};

export default function YouTubeThumbnailPreviewerPage() {
  const tool = getToolBySlug("youtube-thumbnail-previewer") || fallbackTool;

  return (
    <ToolPageShell
      tool={tool}
      howItWorksTitle="Why Previewing Thumbnails in Dark Mode & 168px Sidebars Doubles CTR"
      howItWorksParagraphs={[
        "Over 70% of YouTube impressions happen on mobile screens or small desktop Up Next sidebars where a crisp 1280×720 Photoshop canvas shrinks down to just 168 pixels wide. Thin fonts, dark edges on YouTube Dark Mode (#0f0f0f), and text placed in the bottom-right corner behind the duration timestamp quietly destroy Click-Through Rate (CTR).",
        "Drop your draft thumbnail (plus an optional Variant B for side-by-side A/B comparison) into the simulator above. Everything renders 100% locally in your browser—your unreleased video graphics are never uploaded to any external server.",
        "Toggle between Home Feed (side by side against competing cards), Mobile App, Up Next Sidebar, and Dark/Light modes to catch contrast or truncation issues before publishing.",
      ]}
      formulaNotes={[
        "Recommended YouTube Thumbnail Resolution: 1280×720 pixels (exact 16:9 aspect ratio).",
        "Maximum File Size Allowed by YouTube Studio: 2 MB (JPG, PNG, or WebP).",
        "Bottom-Right Timestamp Danger Zone: Avoid placing faces, numbers, or key words inside the bottom-right 24% × 26% corner.",
        "Mobile Title Truncation Threshold: Keep primary hook words inside the first 55–65 characters.",
      ]}
      faqs={[
        {
          question: "Does YouTube Dark Mode really change thumbnail click-through rate?",
          answer:
            "Yes. The majority of heavy YouTube viewers browse in Dark Mode (#0f0f0f). Thumbnails with dark black edges blend invisibly into the background unless separated by high-contrast framing, bright subjects, or warm edge lighting.",
        },
        {
          question: "Why should I check the 168×94px Desktop Sidebar view?",
          answer:
            "Suggested 'Up Next' traffic is one of YouTube's largest discovery surfaces. If your headline text becomes unreadable at 168px wide, simplify to 2–4 large high-contrast words instead of full sentences.",
        },
        {
          question: "Are my uploaded thumbnail drafts saved on your servers?",
          answer:
            "Never. The previewer reads images purely in local browser memory via the HTML5 FileReader API—nothing leaves your computer or phone.",
        },
      ]}
    >
      <YouTubeThumbnailPreviewer />
    </ToolPageShell>
  );
}
