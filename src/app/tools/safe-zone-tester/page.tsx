import type { Metadata } from "next";
import { getToolBySlug } from "@/config/site";
import { ToolPageShell } from "@/components/ToolPageShell";
import { SafeZoneTester } from "@/components/tools/SafeZoneTester";

const tool = getToolBySlug("safe-zone-tester")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
  keywords: tool.keywords,
};

export default function SafeZoneTesterPage() {
  return (
    <ToolPageShell
      tool={tool}
      howItWorksTitle="Why Vertical Video Safe Zones Directly Impact Watch Time"
      howItWorksParagraphs={[
        "Short-form vertical platforms (TikTok, Instagram Reels, and YouTube Shorts) all use a 1080×1920 pixel (9:16) canvas, but up to 35% of that screen is covered by interface buttons, channel handles, multi-line captions, search bars, and music tickers.",
        "When your on-screen hook, product callout, or burned-in subtitles collide with the right-hand engagement icons or the bottom caption block, viewers scroll past within the first two seconds. Checking your frame before exporting prevents costly re-edits and rescues retention.",
        "This tool overlays accurate, percentage-based 9:16 UI safe-zone masks directly over your uploaded frame in your browser. You can also download a transparent-style 1080×1920 reference PNG to drop straight into CapCut, Premiere Pro, or DaVinci Resolve.",
      ]}
      formulaNotes={[
        "Standard 9:16 canvas dimensions: 1080px width × 1920px height.",
        "TikTok safe margins: Top 11% (211px), Bottom 24% (461px), Right 16% (173px), Left 5% (54px).",
        "Instagram Reels safe margins: Top 13% (250px), Bottom 23% (442px), Right 15% (162px). Keep key hooks inside the center 4:5 region for clean profile grid thumbnails.",
        "YouTube Shorts safe margins: Top 12% (230px), Bottom 21% (403px), Right 16% (173px).",
      ]}
      faqs={[
        {
          question: "Are my uploaded images sent to a server?",
          answer:
            "No. All image rendering, overlay previews, and PNG exports run 100% locally in your web browser using the HTML5 Canvas API.",
        },
        {
          question: "What is the safest universal area that works across TikTok, Reels, and Shorts simultaneously?",
          answer:
            "If you cross-post the same video to all three platforms, keep all critical text and faces between 250px from the top and 470px from the bottom, with at least 180px of breathing room on the right edge.",
        },
        {
          question: "How do I use the downloaded PNG inside CapCut or Premiere Pro?",
          answer:
            "Import the downloaded 1080×1920 PNG onto the top video track, lower its opacity to 40–50% while positioning your captions and graphics, then hide or delete the guide track right before final export.",
        },
      ]}
    >
      <SafeZoneTester />
    </ToolPageShell>
  );
}
