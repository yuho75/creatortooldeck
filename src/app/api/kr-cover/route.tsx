import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

function getThemeColors(category: string): [string, string, string] {
  const c = category.toLowerCase();
  if (c.includes("세금") || c.includes("연말") || c.includes("절약") || c.includes("돈") || c.includes("금융") || c.includes("카드") || c.includes("자동차")) {
    return ["#064e3b", "#047857", "#34d399"];
  }
  if (c.includes("지원") || c.includes("제도") || c.includes("복지") || c.includes("창업") || c.includes("임금")) {
    return ["#7c2d12", "#c2410c", "#fbbf24"];
  }
  if (c.includes("ai") || c.includes("자동화") || c.includes("툴") || c.includes("it")) {
    return ["#1e1b4b", "#4338ca", "#818cf8"];
  }
  return ["#0f172a", "#1e3a8a", "#38bdf8"];
}

async function loadKoreanFont(text: string): Promise<ArrayBuffer | null> {
  try {
    // Deduplicate characters so Google Fonts returns a tiny fast TTF subset
    const uniqueChars = Array.from(new Set(text.split(""))).join("");
    const cssUrl = `https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@700&text=${encodeURIComponent(
      uniqueChars
    )}`;
    // Omitting modern Chrome UA forces Google Fonts to serve .ttf (supported by satori/next/og)
    const cssRes = await fetch(cssUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; MSIE 10.0; Windows NT 6.1; Trident/6.0)",
      },
    });
    if (!cssRes.ok) return null;
    const css = await cssRes.text();
    const match = css.match(/src:\s*url\(([^)]+)\)\s*format\(['"](?:truetype|opentype)['"]\)/);
    if (!match?.[1]) return null;

    const fontRes = await fetch(match[1]);
    if (!fontRes.ok) return null;
    return await fontRes.arrayBuffer();
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const rawTitle = (searchParams.get("title") || "머니킹 AI·자동화 실전 연구소 가이드").trim();
  const title = rawTitle.slice(0, 72);
  const category = (searchParams.get("category") || "실전 가이드").trim().slice(0, 24);
  const subtitle = (
    searchParams.get("sub") || "핵심 비교표 · 체크리스트 · 실전 가이드"
  )
    .trim()
    .slice(0, 48);

  const brand = "머니킹 AI·자동화 실전 연구소";
  const footerRight = "yuho75.blogspot.com";

  const [c1, c2, accent] = getThemeColors(category);
  const allText = `${title}${category}${subtitle}${brand}${footerRight}20262027·|`;
  const fontData = await loadKoreanFont(allText);

  const titleFontSize = title.length > 42 ? 48 : title.length > 28 ? 56 : 64;

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 68px",
          background: `linear-gradient(135deg, ${c1} 0%, ${c2} 58%, #0f172a 100%)`,
          color: "#ffffff",
          fontFamily: fontData ? '"NotoSansKR", sans-serif' : "sans-serif",
        }}
      >
        {/* Top Row: Brand & Category Pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              fontSize: "24px",
              fontWeight: 700,
              color: "rgba(255,255,255,0.92)",
            }}
          >
            <div
              style={{
                width: "16px",
                height: "16px",
                borderRadius: "999px",
                background: accent,
              }}
            />
            <span>{brand}</span>
          </div>

          <div
            style={{
              padding: "10px 26px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.16)",
              border: `2px solid ${accent}`,
              fontSize: "22px",
              fontWeight: 700,
              color: "#ffffff",
            }}
          >
            {category}
          </div>
        </div>

        {/* Center Main Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "22px",
            maxWidth: "1064px",
          }}
        >
          <div
            style={{
              fontSize: `${titleFontSize}px`,
              fontWeight: 700,
              lineHeight: 1.28,
              color: "#ffffff",
              wordBreak: "keep-all",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: "25px",
              color: "rgba(255,255,255,0.85)",
              fontWeight: 700,
            }}
          >
            {subtitle}
          </div>
        </div>

        {/* Bottom Accent Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(255,255,255,0.22)",
            paddingTop: "22px",
            fontSize: "22px",
            color: "rgba(255,255,255,0.88)",
          }}
        >
          <span style={{ color: accent, fontWeight: 700 }}>
            핵심 수치 &amp; 비교표 총정리
          </span>
          <span>{footerRight}</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      ...(fontData
        ? {
            fonts: [
              {
                name: "NotoSansKR",
                data: fontData,
                style: "normal",
                weight: 700,
              },
            ],
          }
        : {}),
      headers: {
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    }
  );
}
