import { ImageResponse } from "next/og";
import { getPostBySlug } from "@/lib/posts";
import { siteConfig } from "@/config/site";

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

function getGradientForCategory(category: string): [string, string, string] {
  const c = category.toLowerCase();
  if (c.includes("ecom") || c.includes("etsy") || c.includes("shopify") || c.includes("fee") || c.includes("margin")) {
    return ["#064e3b", "#0f766e", "#34d399"];
  }
  if (c.includes("ai") || c.includes("api") || c.includes("tech") || c.includes("dev")) {
    return ["#312e81", "#4338ca", "#818cf8"];
  }
  if (c.includes("freelanc") || c.includes("pricing") || c.includes("rate") || c.includes("consult")) {
    return ["#78350f", "#b45309", "#fbbf24"];
  }
  if (c.includes("creator") || c.includes("video") || c.includes("social") || c.includes("tiktok") || c.includes("reels")) {
    return ["#4c1d95", "#6d28d9", "#c084fc"];
  }
  if (c.includes("print") || c.includes("dpi") || c.includes("design") || c.includes("image")) {
    return ["#0c4a6e", "#0369a1", "#38bdf8"];
  }
  return ["#0f172a", "#1e293b", "#6366f1"];
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  const title = post?.title || `${siteConfig.name} Data-Backed Guide`;
  const category = post?.category || "Workflow Guide";
  const readingTime = post?.readingTime || "6 min read";
  const [c1, c2, accent] = getGradientForCategory(category);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: `linear-gradient(135deg, ${c1} 0%, ${c2} 65%, #0f172a 100%)`,
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: "24px",
              fontWeight: 700,
              letterSpacing: "-0.02em",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: accent,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#0f172a",
                fontWeight: 900,
                fontSize: "22px",
              }}
            >
              C
            </div>
            <span>{siteConfig.name}</span>
          </div>

          <div
            style={{
              padding: "10px 22px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.14)",
              border: "1px solid rgba(255,255,255,0.28)",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            {category}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            maxWidth: "1040px",
          }}
        >
          <div
            style={{
              fontSize: title.length > 68 ? "44px" : "52px",
              fontWeight: 800,
              lineHeight: 1.18,
              letterSpacing: "-0.03em",
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: "22px", color: "rgba(255,255,255,0.82)" }}>
            Verified 2026 Simulation &amp; Interactive Calculator Guide
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.2)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "rgba(255,255,255,0.85)",
          }}
        >
          <span>{siteConfig.url.replace(/^https?:\/\//, "")}</span>
          <span style={{ fontWeight: 700, color: accent }}>{readingTime} &bull; Free Toolkit</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
