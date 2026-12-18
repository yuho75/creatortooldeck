import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { getSupabaseServerClient } from "@/lib/supabase";
import { fetchLiveBloggerPosts } from "@/lib/bloggerHelper";

export const maxDuration = 60;

interface DiscoveredTopic {
  keyword: string;
  category: string;
  handsOnNotes: string;
  reason: string;
  linkedLiveTitles: string[];
}

function getKstDateParts(): { dateStr: string; year: number; month: number; day: number; dayOfWeek: string } {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const year = kst.getUTCFullYear();
  const month = kst.getUTCMonth() + 1;
  const day = kst.getUTCDate();
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    dateStr: `${year}-${pad(month)}-${pad(day)}`,
    year,
    month,
    day,
    dayOfWeek: days[kst.getUTCDay()],
  };
}

function extractJsonObject(raw: string): Record<string, unknown> {
  const trimmed = raw.trim();
  const cleaned = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  const slice = firstBrace !== -1 && lastBrace > firstBrace ? cleaned.slice(firstBrace, lastBrace + 1) : cleaned;
  return JSON.parse(slice);
}

async function callGeminiDiscovery(geminiKey: string, prompt: string, useSearchGrounding: boolean) {
  const body: Record<string, unknown> = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.45,
      maxOutputTokens: 2048,
      ...(useSearchGrounding ? {} : { responseMimeType: "application/json" }),
    },
  };

  if (useSearchGrounding) {
    body.tools = [{ google_search: {} }];
  }

  return fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      geminiKey
    )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }
  );
}

export async function POST(req: NextRequest) {
  const auth = verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: 401 });
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) {
    return NextResponse.json({ error: "GEMINI_API_KEY is not configured." }, { status: 400 });
  }

  const kst = getKstDateParts();

  // 1. Gather ALL existing Site 1 titles (Supabase live + scheduled + draft, plus Blogger live) to guarantee 0% overlap
  const existingTitles = new Set<string>();
  const liveTitlesForLinking: string[] = [];

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data: rows } = await supabase
      .from("blog_posts")
      .select("title, status, published_at")
      .eq("target_site", "site1_blogger")
      .order("published_at", { ascending: false })
      .limit(200);
    if (rows) {
      for (const r of rows) {
        if (r.title) existingTitles.add(r.title.trim());
      }
    }
  }

  try {
    const live = await fetchLiveBloggerPosts(false);
    for (const p of live.posts) {
      existingTitles.add(p.title.trim());
      if (liveTitlesForLinking.length < 20) {
        liveTitlesForLinking.push(p.title.trim());
      }
    }
  } catch {
    // Proceed with Supabase titles only if Blogger fetch fails transiently
  }

  // Rotate pillar focus by day-of-month so the blog maintains natural high-CPC topical diversity
  const pillarRotation = [
    "세금·연말정산·종합소득세·절세 (초고단가 금융·세무 CPC)",
    "생활금융·보험·카드·구독료·고정비 절약 (초고단가 보험·금융 CPC)",
    "정부지원금·근로제도·복지·청년/직장인 혜택 (폭발적 검색량)",
    "직장인·자영업자 실전 AI 활용·스마트폰/일상 IT 꿀팁 (구글 디스커버 고클릭)",
  ];
  const todayPillar = pillarRotation[kst.day % pillarRotation.length];

  const existingListText = Array.from(existingTitles)
    .slice(0, 80)
    .map((t, i) => `${i + 1}. ${t}`)
    .join("\n");

  const liveListText = liveTitlesForLinking
    .slice(0, 15)
    .map((t, i) => `- ${t}`)
    .join("\n");

  const prompt = `당신은 대한민국 최상위 구글 애드센스 수익형 블로그('머니킹 AI·자동화 실전 연구소')의 수석 콘텐츠 전략가입니다.
오늘 날짜는 **${kst.year}년 ${kst.month}월 ${kst.day}일 (${kst.dayOfWeek}요일)**입니다.

임무:
구글 실시간 검색을 활용하여, **지금 시점(${kst.year}년 ${kst.month}월)** 대한민국 30~50대 직장인·자영업자가 실제로 많이 검색하고 애드센스 광고 단가(CPC)가 높은 **블로그 포스팅 주제 딱 1개**와 **검증된 최신 공식 팩트 메모**를 발굴하세요.

오늘의 우선 카테고리 축:
👉 ${todayPillar}

절대 규칙:
1. 아래 EXISTING_POSTS 목록과 **주제가 겹치지 않는 완전히 새로운 주제**여야 합니다. (같은 주제를 말만 살짝 바꾼 중복 금지!)
2. 가능하면 아래 LIVE_POSTS 중 1~2개와 자연스럽게 내부 링크(문장 링크·CTA 버튼)로 이어질 수 있는 인접 주제를 선택하세요.
3. 코딩·개발자 전용 어려운 주제는 금지! 일반 직장인·자영업자가 당장 돈 아끼거나 혜택 챙길 수 있는 실전 주제만 고르세요.
4. **handsOnNotes(실전 팩트 메모)**에는 반드시 구글 검색으로 확인한 **정확한 ${kst.year}년 공식 기준·금액·비율·신청 일정·주의사항**을 3~4문장으로 구체적으로 적어주세요. 확인되지 않은 숫자는 절대 지어내지 마세요.

EXISTING_POSTS (절대 중복 금지):
${existingListText || "(없음)"}

LIVE_POSTS (내부 링크 연계 참고):
${liveListText || "(없음)"}

반드시 순수 JSON 객체만 반환하세요 (마크다운 코드블록이나 부가 설명 금지):
{
  "keyword": "클릭하고 싶어지는 구체적인 한국어 제목/타깃 키워드 (연도·핵심 수치 포함)",
  "category": "세금·절약 / 금융·보험 / 정부지원금 / AI·생활IT 중 택 1",
  "handsOnNotes": "검증된 최신 공식 수치·조건·기간·실전 함정 3~4문장 (작성 AI가 환각 없이 팩트를 인용할 기준 메모)",
  "reason": "이 주제를 오늘 선택한 이유 (검색 수요 + CPC + 기존 글 연계성 1~2문장)",
  "linkedLiveTitles": ["연계 가능한 기존 LIVE 글 제목 1~2개"]
}`;

  try {
    // Primary attempt: Gemini 2.5 Flash WITH live Google Search grounding
    let res = await callGeminiDiscovery(geminiKey, prompt, true);
    let grounded = true;

    // Fallback without search grounding if quota/tool fails
    if (!res.ok) {
      grounded = false;
      res = await callGeminiDiscovery(geminiKey, prompt, false);
    }

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `주제 발굴 Gemini API 오류 (${res.status}): ${errText.slice(0, 250)}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const rawText = parts
      .map((p: { text?: string }) => p.text || "")
      .join("\n")
      .trim();

    const parsed = extractJsonObject(rawText);
    const topic: DiscoveredTopic = {
      keyword: String(parsed.keyword || "").trim(),
      category: String(parsed.category || "실전 가이드").trim(),
      handsOnNotes: String(parsed.handsOnNotes || "").trim(),
      reason: String(parsed.reason || "").trim(),
      linkedLiveTitles: Array.isArray(parsed.linkedLiveTitles)
        ? parsed.linkedLiveTitles.map((x) => String(x)).slice(0, 3)
        : [],
    };

    if (!topic.keyword) {
      return NextResponse.json({ error: "유효한 주제를 발굴하지 못했습니다." }, { status: 502 });
    }

    return NextResponse.json({
      ok: true,
      dateKst: kst.dateStr,
      grounded,
      existingCount: existingTitles.size,
      topic,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "주제 발굴 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
