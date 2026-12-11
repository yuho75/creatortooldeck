import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { buildVerifiedSimulationMarkdown } from "@/lib/calculators";

interface GeneratePayload {
  targetSite: "site2_main" | "site1_blogger";
  keyword: string;
  relatedToolSlug?: string;
  handsOnNotes?: string;
}

export async function POST(req: NextRequest) {
  const auth = verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: 401 });
  }

  const body = (await req.json()) as GeneratePayload;
  const { targetSite, keyword, relatedToolSlug = "", handsOnNotes = "" } = body;

  if (!keyword || !keyword.trim()) {
    return NextResponse.json({ error: "Keyword / Topic is required." }, { status: 400 });
  }

  const simulationData =
    targetSite === "site2_main" && relatedToolSlug
      ? buildVerifiedSimulationMarkdown(relatedToolSlug, keyword)
      : "";

  const geminiKey = process.env.GEMINI_API_KEY;

  // Fallback structured preview when GEMINI_API_KEY is not yet configured in .env.local
  if (!geminiKey) {
    const slug = keyword
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-") || `guide-${Date.now()}`;

    const demoHtml =
      targetSite === "site2_main"
        ? `<p><em>[Demo Preview — Add GEMINI_API_KEY to .env.local to generate full AI drafts automatically]</em></p>
<h2>Verified Simulation Data for: ${keyword}</h2>
<pre>${simulationData || "Tool benchmark output will be injected here automatically."}</pre>
<h2>Practical Action Steps</h2>
<p>${handsOnNotes || "Add 2–3 lines of hands-on observations before clicking Publish to maximize Google E-E-A-T."}</p>`
        : `<p><em>[데모 미리보기 — .env.local에 GEMINI_API_KEY를 입력하면 실제 AI 초안이 자동 생성됩니다]</em></p>
<h2>${keyword} 실전 비교 및 핵심 정리</h2>
<p>단순 개념 설명이 아닌, 실제 사용·비용·오류 해결 관점에서 정리한 실전 가이드입니다.</p>
<h3>직접 테스트한 메모</h3>
<p>${handsOnNotes || "여기에 본인의 실제 경험·스크린샷 설명 2~3줄을 넣으면 구글 AI 개요를 이기는 고품질 글이 됩니다."}</p>`;

    return NextResponse.json({
      mode: "demo",
      draft: {
        title:
          targetSite === "site2_main"
            ? `${keyword}: 2026 Data-Backed Breakdown & Calculator Guide`
            : `${keyword} 실전 비교·세팅 완벽 가이드 (2026)`,
        slug,
        excerpt: `Actionable breakdown for ${keyword} backed by real simulations and practical steps.`,
        category: targetSite === "site2_main" ? "Guides" : "AI 자동화",
        tags: targetSite === "site2_main" ? ["calculator", "guide", "2026"] : ["AI툴", "자동화", "비교"],
        contentHtml: demoHtml,
        verifiedSimulation: simulationData,
      },
    });
  }

  const systemPrompt =
    targetSite === "site2_main"
      ? `You are a senior US B2B/creator-economy editor writing high-intent, AI-Overview-proof, long-form English guides for a web calculator site optimized for Google AdSense and Mediavine/Journey RPM.
Rules:
- TARGET LENGTH: Write a comprehensive, high-density article of **1,250 to 1,650 words** (NEVER thin, NEVER fluff or robotic filler like "In today's fast-paced digital world...").
- Use the EXACT verified numbers provided in VERIFIED_SIMULATION without altering them, and make sure the title, excerpt, and body numbers are 100% consistent with each other.
- STRUCTURE (must include all 6 high-value sections):
  1. Direct Answer / Key Takeaways (crisp bullet summary of the real numbers in the first 100 words)
  2. Verified Simulation Breakdown (include the clean HTML <table> with exact numbers + explain WHY each fee/cost driver behaves that way)
  3. Real-World Scenario Variations (walk through 2–3 concrete edge cases, e.g., free shipping vs buyer-paid shipping, paid ads ON vs OFF, high-tax vs low-tax, or budget vs flagship tier)
  4. Top 3 Costly Mistakes & Profit/Workflow Optimization Checklist (concrete actionable fixes)
  5. Step-by-Step Guide to Running Your Own Numbers (naturally reference our interactive browser calculator above)
  6. Frequently Asked Questions (5 detailed, practical Q&As that capture long-tail search queries)
- Return STRICT JSON only with keys:
  - title (crisp US editorial title)
  - slug (lowercase kebab-case English)
  - excerpt (under 155 chars)
  - category
  - tags (array of 3-5 strings)
  - contentHtml (clean semantic HTML using <p>, <h2>, <h3>, <ul>, <ol>, <table>, <thead>, <tbody>, <tr>, <th>, <td>, <strong> — no <h1>, no markdown fences)
  - koreanSummary (array of 3 concise Korean bullet strings for the Korean site owner to review in 30 seconds: ① 글 핵심 내용 요약, ② 사용된 주요 금액/수치 검증 결과, ③ 발행 전 체크 포인트 또는 통과 여부).`
      : `당신은 한국 실무자·1인 사업자를 위한 IT/AI 툴·웹 자동화 전문 에디터입니다 (타깃: yuho75.blogspot.com).
규칙:
- 목표 분량: **공백 포함 2,500~3,500자**의 밀도 높은 실전 장문 가이드로 작성 (뻔한 서론·늘려쓰기 절대 금지).
- 필수 6단 구성: ① 핵심 결론 3줄 요약 ② 주요 대안·요금 비교표(<table>) ③ 단계별 실전 세팅/활용 가이드 ④ 자주 겪는 오류·주의사항 TOP 3 ⑤ 비용 절약 및 추천 선택 기준 ⑥ 실무 FAQ 5개.
- 사용자가 제공한 실전 메모(HANDS_ON_NOTES)를 자연스럽게 본문에 녹여 E-E-A-T(직접 경험)를 강화.
- 반드시 순수 JSON만 반환: title, slug (영문 소문자 kebab-case 퍼머링크), excerpt (150자 이내), category, tags (3~5개 배열), contentHtml (깔끔한 HTML: <p>, <h2>, <h3>, <ul>, <ol>, <table>, <strong> 사용, <h1> 금지), koreanSummary (3줄 검수 요약 배열).`;

  const userPrompt = `TARGET_KEYWORD: ${keyword}
RELATED_TOOL_SLUG: ${relatedToolSlug || "none"}
VERIFIED_SIMULATION:
${simulationData || "N/A"}

HANDS_ON_NOTES:
${handsOnNotes || "None provided"}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        geminiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.5,
            maxOutputTokens: 8192,
          },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `Gemini API error (${res.status}): ${errText.slice(0, 300)}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = JSON.parse(rawText);

    return NextResponse.json({
      mode: "live",
      draft: {
        title: parsed.title || keyword,
        slug:
          parsed.slug ||
          keyword
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, "")
            .replace(/\s+/g, "-"),
        excerpt: parsed.excerpt || "",
        category: parsed.category || (targetSite === "site2_main" ? "Guides" : "AI 자동화"),
        tags: Array.isArray(parsed.tags) ? parsed.tags : [],
        contentHtml: parsed.contentHtml || "<p>Generated content empty.</p>",
        verifiedSimulation: simulationData,
        koreanSummary: Array.isArray(parsed.koreanSummary) ? parsed.koreanSummary : [],
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate draft." },
      { status: 500 }
    );
  }
}
