import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";

interface PolishPayload {
  targetSite: "site2_main" | "site1_blogger";
  title: string;
  excerpt: string;
  contentHtml: string;
  koreanInstruction?: string;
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

  const body = (await req.json()) as PolishPayload;
  const instruction =
    body.koreanInstruction?.trim() ||
    "제목·메타설명·본문 숫자가 100% 일치하는지 검수하고, 원어민 에디터가 쓴 것처럼 자연스럽고 실전적인 문체로 다듬어줘. AI 특유의 뻔한 표현은 전부 제거해줘.";

  const prompt = `You are a strict Chief Editor reviewing a blog post before publication.
Target Site: ${body.targetSite === "site2_main" ? "US English web tool & calculator blog" : "Korean IT/AI practical guide blog"}

Editor's instruction (written in Korean):
"${instruction}"

Check and fix ALL of the following:
1. Consistency between Title, Excerpt, and all numbers/tables inside Content HTML (fix any contradictions immediately).
2. Remove generic AI clichés and make the tone crisp, human, practical, and trustworthy.
3. Preserve or deepen substance to maintain a thorough, high-value guide (for English Site 2, keep 1,200–1,600 words with concrete scenarios & FAQs; do NOT shorten or summarize away details).
4. CRITICAL PRESERVATION RULE: Preserve valid semantic HTML (<p>, <h2>, <h3>, <ul>, <ol>, <table>, <strong>) without <h1> or markdown fences, AND STRICTLY PRESERVE ALL existing <figure>/<img> cover thumbnails, ALL <a href="..."> internal links (including their exact href and inline styles), and ALL styled CTA boxes intact! Never delete or alter existing relative href URLs.

Return STRICT JSON with keys:
- title
- excerpt (under 155 chars)
- contentHtml
- koreanSummary (array of 3 short Korean bullet points explaining what was verified/improved and confirming readiness to publish)

CURRENT TITLE: ${body.title}
CURRENT EXCERPT: ${body.excerpt}
CURRENT HTML:
${body.contentHtml}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        geminiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.35,
            maxOutputTokens: 8192,
          },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `Gemini polish error (${res.status}): ${errText.slice(0, 250)}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = JSON.parse(rawText);

    return NextResponse.json({
      ok: true,
      polished: {
        title: parsed.title || body.title,
        excerpt: parsed.excerpt || body.excerpt,
        contentHtml: parsed.contentHtml || body.contentHtml,
        koreanSummary: Array.isArray(parsed.koreanSummary) ? parsed.koreanSummary : [],
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to polish draft." },
      { status: 500 }
    );
  }
}
