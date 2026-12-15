import { NextRequest, NextResponse } from "next/server";

export const runtime = "edge";

type SceneId =
  | "dark_stopwatch"
  | "pastel_glass_ui"
  | "pearl_app_icon"
  | "tilted_finance_card"
  | "warm_wallet_chart"
  | "mint_shield_savings"
  | "indigo_car_calendar"
  | "studio_purple_ai";

const ALL_SCENES: SceneId[] = [
  "dark_stopwatch",
  "pastel_glass_ui",
  "pearl_app_icon",
  "tilted_finance_card",
  "warm_wallet_chart",
  "mint_shield_savings",
  "indigo_car_calendar",
  "studio_purple_ai",
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function pickScene(title: string, category: string, forcedScene?: string | null): SceneId {
  if (forcedScene && ALL_SCENES.includes(forcedScene as SceneId)) {
    return forcedScene as SceneId;
  }

  const t = title.toLowerCase();
  const c = category.toLowerCase();

  if (t.includes("클라우디너리") || t.includes("cloudinary") || t.includes("로딩") || t.includes("속도") || t.includes("이미지")) {
    return "pastel_glass_ui";
  }
  if (t.includes("supabase") || t.includes("firebase") || t.includes("수파베이스") || t.includes("데이터베이스") || t.includes("백엔드")) {
    return "pearl_app_icon";
  }
  if (t.includes("버셀") || t.includes("vercel") || t.includes("배포") || t.includes("github") || t.includes("깃허브")) {
    return "studio_purple_ai";
  }
  if (t.includes("서버") || t.includes("호스팅") || t.includes("웹사이트") || t.includes("도메인") || t.includes("홈페이지")) {
    return "dark_stopwatch";
  }
  if (t.includes("연말정산") || t.includes("월세") || t.includes("세액공제") || t.includes("신용카드") || t.includes("환급") || t.includes("세금")) {
    return "tilted_finance_card";
  }
  if (t.includes("자동차세") || t.includes("연납") || t.includes("일정") || t.includes("마감") || t.includes("신청 기간")) {
    return "indigo_car_calendar";
  }
  if (t.includes("실업급여") || t.includes("최저임금") || t.includes("연봉") || t.includes("월급") || t.includes("지원금") || t.includes("수당")) {
    return "warm_wallet_chart";
  }
  if (t.includes("구독") || t.includes("절약") || t.includes("할인") || t.includes("통신비") || t.includes("무료") || t.includes("비용")) {
    return "mint_shield_savings";
  }
  if (t.includes("ai") || t.includes("gpt") || t.includes("클로드") || t.includes("자동화") || t.includes("제미나이") || t.includes("프롬프트")) {
    return hashString(title) % 2 === 0 ? "studio_purple_ai" : "pastel_glass_ui";
  }

  if (c.includes("세금") || c.includes("금융") || c.includes("절약")) {
    const pool: SceneId[] = ["tilted_finance_card", "mint_shield_savings", "indigo_car_calendar"];
    return pool[hashString(title) % pool.length];
  }
  if (c.includes("지원") || c.includes("복지") || c.includes("임금")) {
    const pool: SceneId[] = ["warm_wallet_chart", "mint_shield_savings"];
    return pool[hashString(title) % pool.length];
  }
  if (c.includes("ai") || c.includes("it") || c.includes("자동화")) {
    const pool: SceneId[] = ["dark_stopwatch", "pastel_glass_ui", "pearl_app_icon", "studio_purple_ai"];
    return pool[hashString(title) % pool.length];
  }

  return ALL_SCENES[hashString(title) % ALL_SCENES.length];
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const rawTitle = (searchParams.get("title") || "실전 가이드").trim();
  const category = (searchParams.get("category") || "실전 가이드").trim();
  const forcedScene = searchParams.get("scene");

  const scene = pickScene(rawTitle, category, forcedScene);
  const staticUrl = new URL(`/covers/${scene}.jpg`, req.url);

  const assetRes = await fetch(staticUrl);
  if (!assetRes.ok) {
    return NextResponse.redirect(staticUrl, 302);
  }

  return new NextResponse(assetRes.body, {
    status: 200,
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "CDN-Cache-Control": "public, s-maxage=31536000, immutable",
    },
  });
}
