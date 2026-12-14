import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { buildVerifiedSimulationMarkdown } from "@/lib/calculators";

interface GeneratePayload {
  targetSite: "site2_main" | "site1_blogger";
  keyword: string;
  relatedToolSlug?: string;
  handsOnNotes?: string;
}

interface StructuredSection {
  heading: string;
  bodyHtml: string;
}

interface StructuredFaq {
  question: string;
  answer: string;
}

function assembleStructuredHtml(
  introHtml: string,
  sections: StructuredSection[],
  faqs: StructuredFaq[],
  targetSite: "site2_main" | "site1_blogger"
): string {
  const parts: string[] = [];
  if (introHtml) parts.push(introHtml.trim());

  for (const sec of sections) {
    if (!sec?.heading || !sec?.bodyHtml) continue;
    parts.push(`<h2>${sec.heading.trim()}</h2>\n${sec.bodyHtml.trim()}`);
  }

  if (faqs.length > 0) {
    const faqItems = faqs
      .filter((f) => f?.question && f?.answer)
      .map((f) => `<h3>${f.question.trim()}</h3>\n<p>${f.answer.trim()}</p>`)
      .join("\n");
    if (faqItems) {
      const faqTitle =
        targetSite === "site1_blogger" ? "자주 묻는 질문 (FAQ)" : "Frequently Asked Questions";
      parts.push(`<h2>${faqTitle}</h2>\n${faqItems}`);
    }
  }

  let html = parts.join("\n\n");

  // Blogger themes lack default table padding/header shading; inject clean inline styles for Site 1
  if (targetSite === "site1_blogger") {
    html = html
      .replace(
        /<table(?:\s[^>]*)?>/gi,
        '<table style="width:100%;border-collapse:collapse;margin:20px 0;font-size:14px;border:1px solid #e2e8f0;">'
      )
      .replace(
        /<th(?:\s[^>]*)?>/gi,
        '<th style="background:#f8fafc;border:1px solid #e2e8f0;padding:10px 12px;text-align:left;font-weight:700;color:#0f172a;">'
      )
      .replace(
        /<td(?:\s[^>]*)?>/gi,
        '<td style="border:1px solid #e2e8f0;padding:10px 12px;color:#334155;">'
      );
  }

  return html;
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

  if (!geminiKey) {
    const slug =
      keyword
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-") || `guide-${Date.now()}`;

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
        contentHtml: `<p><em>[Demo Preview — Add GEMINI_API_KEY to .env.local]</em></p><pre>${simulationData}</pre>`,
        verifiedSimulation: simulationData,
        koreanSummary: ["데모 모드입니다. GEMINI_API_KEY를 설정해 주세요."],
      },
    });
  }

  const systemPrompt =
    targetSite === "site2_main"
      ? `You are a senior US B2B & creator-economy managing editor writing an authoritative, long-form, AdSense & Mediavine-ready English article.

CRITICAL LENGTH & DEPTH REQUIREMENT:
- You MUST write **1,300 to 1,650 total English words** across introHtml + 6 detailed sections + 5 thorough FAQs.
- To prevent short summaries, write **200 to 260 words inside EACH of the 6 sections** with concrete numbers, step-by-step math, edge cases, and real operator advice—NEVER generic AI filler ("In today's fast-paced digital world...").
- Keep Title, Excerpt, and all body numbers 100% consistent with VERIFIED_SIMULATION.

REQUIRED 6 SECTIONS inside the "sections" array:
1. "Executive Summary & Key Takeaways" (direct numerical answer + bulleted takeaways)
2. "Exact Cost & Margin Breakdown (2026 Simulation Table)" (must include a full clean HTML <table> with exact numbers from VERIFIED_SIMULATION + line-by-line explanation of every fee/driver)
3. "Real-World Scenario Stress Tests" (compare 3 concrete variations—e.g. free shipping vs paid shipping, paid ads ON vs OFF, budget vs pro tier—with worked math)
4. "Top 3 Costly Mistakes Operators Make (And How to Fix Them)" (specific traps + concrete numeric impact)
5. "Profit & Workflow Optimization Playbook" (numbered actionable checklist readers can apply immediately)
6. "How to Model Your Exact Numbers Using Our Free Calculator" (step-by-step walkthrough referencing our browser calculator above)

REQUIRED 5 FAQs inside the "faqs" array:
- 5 realistic long-tail search questions, each answered in 50–80 words with concrete guidance.

Return STRICT JSON with keys:
- title (string)
- slug (lowercase kebab-case English string)
- excerpt (string under 155 chars)
- category (string)
- tags (array of 3-5 strings)
- introHtml (100-140 word direct opening using <p> and <strong>)
- sections (array of 6 objects: { "heading": string, "bodyHtml": string using <p>, <h3>, <ul>, <ol>, <table>, <strong> })
- faqs (array of 5 objects: { "question": string, "answer": string })
- koreanSummary (array of 3 concise Korean bullet strings for 30-second QA review)`
      : `당신은 한국 실무자·1인 사업자를 위한 IT/AI 툴·웹 자동화 전문 수석 에디터입니다 (타깃: yuho75.blogspot.com).

분량 및 품질 필수 조건:
- 전체 분량 **공백 포함 2,800~3,800자**의 심층 실전 가이드로 작성 (뻔한 서론·늘려쓰기 금지).
- 아래 6개 섹션 각각 **400~550자** 이상 구체적인 수치·비교·단계별 설정법·실제 오류 해결책을 담아 작성하세요:
  1. 핵심 결론 3줄 요약
  2. 주요 서비스·요금·성능 실전 비교표 (<table> 필수)
  3. 단계별 초기 세팅 및 실무 워크플로우
  4. 현업에서 자주 겪는 오류·함정 TOP 3 및 해결법
  5. 비용 절감 전략 & 상황별 추천 선택 기준
  6. 실무 적용 체크리스트
- FAQ 5개 (각 답변 120~180자)

반드시 순수 JSON만 반환:
- title, slug (영문 소문자 kebab-case), excerpt (150자 이내), category, tags (3~5개), introHtml, sections (6개 객체 {heading, bodyHtml}), faqs (5개 객체 {question, answer}), koreanSummary (3줄 검수 요약 배열).`;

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

    const assembledHtml = Array.isArray(parsed.sections)
      ? assembleStructuredHtml(
          parsed.introHtml || "",
          parsed.sections,
          Array.isArray(parsed.faqs) ? parsed.faqs : [],
          targetSite
        )
      : parsed.contentHtml || "<p>Generated content empty.</p>";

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
        contentHtml: assembledHtml,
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
