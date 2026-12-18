import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";

interface ReviewPayload {
  targetSite: "site2_main" | "site1_blogger";
  keyword?: string;
  title: string;
  slug: string;
  excerpt: string;
  category?: string;
  contentHtml: string;
  verifiedSimulation?: string;
  handsOnNotes?: string;
}

export interface CodeCheckItem {
  id: string;
  label: string;
  status: "pass" | "warn" | "fail";
  detail: string;
}

export interface ReviewIssue {
  title: string;
  detail: string;
}

export interface ReviewReport {
  score: number;
  verdict: "pass" | "warn" | "fail";
  verdictLabel: string;
  verdictSummary: string;
  codeChecks: CodeCheckItem[];
  criticalIssues: ReviewIssue[];
  warnings: ReviewIssue[];
  strengths: string[];
  autoFixPrompt: string;
  checkedAt: string;
}

function runDeterministicChecks(body: ReviewPayload): {
  checks: CodeCheckItem[];
  penalty: number;
  hardFailures: ReviewIssue[];
} {
  const html = body.contentHtml || "";
  const plain = html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const checks: CodeCheckItem[] = [];
  const hardFailures: ReviewIssue[] = [];
  let penalty = 0;

  // 1. Length check
  if (body.targetSite === "site2_main") {
    const words = plain ? plain.split(" ").filter(Boolean).length : 0;
    if (words >= 1150) {
      checks.push({ id: "length", label: "분량", status: "pass", detail: `${words.toLocaleString()}단어 (최적)` });
    } else if (words >= 850) {
      penalty += 8;
      checks.push({ id: "length", label: "분량", status: "warn", detail: `${words.toLocaleString()}단어 (1,200단어 이상 권장)` });
    } else {
      penalty += 22;
      checks.push({ id: "length", label: "분량", status: "fail", detail: `${words.toLocaleString()}단어 (너무 짧음)` });
      hardFailures.push({
        title: "영문 분량 부족 (애드센스 저품질 위험)",
        detail: `현재 ${words}단어입니다. 최소 1,200단어 이상으로 실전 사례와 수치를 보강해야 합니다.`,
      });
    }
  } else {
    const chars = plain.length;
    if (chars >= 2200) {
      checks.push({ id: "length", label: "분량", status: "pass", detail: `${chars.toLocaleString()}자 (최적)` });
    } else if (chars >= 1500) {
      penalty += 8;
      checks.push({ id: "length", label: "분량", status: "warn", detail: `${chars.toLocaleString()}자 (2,400자 이상 권장)` });
    } else {
      penalty += 22;
      checks.push({ id: "length", label: "분량", status: "fail", detail: `${chars.toLocaleString()}자 (너무 짧음)` });
      hardFailures.push({
        title: "한국어 본문 분량 부족",
        detail: `현재 ${chars}자입니다. 최소 2,400자 이상으로 실전 설명과 체크리스트를 보강해 주세요.`,
      });
    }
  }

  // 2. H2 headings & Table check
  const h2Count = (html.match(/<h2\b/gi) || []).length;
  if (h2Count >= 5) {
    checks.push({ id: "headings", label: "소제목", status: "pass", detail: `H2 ${h2Count}개` });
  } else if (h2Count >= 3) {
    penalty += 5;
    checks.push({ id: "headings", label: "소제목", status: "warn", detail: `H2 ${h2Count}개 (5개 이상 권장)` });
  } else {
    penalty += 15;
    checks.push({ id: "headings", label: "소제목", status: "fail", detail: `H2 ${h2Count}개 (구조 부족)` });
  }

  const hasTable = /<table\b/i.test(html);
  if (hasTable) {
    checks.push({ id: "table", label: "비교표", status: "pass", detail: "포함됨" });
  } else {
    penalty += 6;
    checks.push({ id: "table", label: "비교표", status: "warn", detail: "표 없음 (가독성 보강 권장)" });
  }

  // 3. Internal Links check
  const linkHrefs = [...html.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)].map((m) => m[1]);
  const validLinks = linkHrefs.filter(
    (h) => h.startsWith("/") || h.startsWith("https://") || h.startsWith("http://")
  );
  const brokenLinks = linkHrefs.filter(
    (h) =>
      !h ||
      h === "#" ||
      h.includes("example.com") ||
      h.includes("undefined") ||
      h.includes("null") ||
      h.includes("/search?q=")
  );

  if (brokenLinks.length > 0) {
    penalty += 20;
    checks.push({ id: "links", label: "내부링크", status: "fail", detail: `깨진/임시 링크 ${brokenLinks.length}개` });
    hardFailures.push({
      title: "깨진 링크 또는 잘못된 검색 링크 발견",
      detail: `본문 안에 비정상 링크(${brokenLinks.slice(0, 2).join(", ")})가 포함되어 있습니다.`,
    });
  } else if (validLinks.length >= 2) {
    checks.push({ id: "links", label: "내부링크", status: "pass", detail: `${validLinks.length}개 정상` });
  } else if (validLinks.length === 1) {
    penalty += 5;
    checks.push({ id: "links", label: "내부링크", status: "warn", detail: "1개 (2~4개 권장)" });
  } else {
    penalty += 12;
    checks.push({ id: "links", label: "내부링크", status: "warn", detail: "0개 (연계 링크 없음)" });
  }

  // 4. Meta SEO check (title, slug, excerpt)
  const excerptLen = (body.excerpt || "").trim().length;
  const slugOk = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test((body.slug || "").trim());
  const titleLen = (body.title || "").trim().length;

  if (titleLen >= 15 && excerptLen >= 40 && excerptLen <= 165 && slugOk) {
    checks.push({ id: "meta", label: "메타SEO", status: "pass", detail: `요약 ${excerptLen}자 · 슬러그 정상` });
  } else {
    const reasons: string[] = [];
    if (titleLen < 15) reasons.push("제목 너무 짧음");
    if (excerptLen < 40 || excerptLen > 165) reasons.push(`요약 ${excerptLen}자(권장 40~160자)`);
    if (!slugOk) reasons.push("슬러그 영문 소문자/하이픈 아님");
    penalty += 6;
    checks.push({ id: "meta", label: "메타SEO", status: "warn", detail: reasons.join(", ") });
  }

  // 5. Leak / Token artifact check
  const hasRawLinkToken = /\[\[\s*LINK\s*:/i.test(html);
  const hasYuhoLeak = /yuho75/i.test(html) || /yuho75/i.test(body.title || "") || /yuho75/i.test(body.excerpt || "");
  const hasH1InsideBody = /<h1\b/i.test(html);

  if (hasRawLinkToken || hasYuhoLeak) {
    penalty += 25;
    const msgs: string[] = [];
    if (hasRawLinkToken) msgs.push("미변환 [[LINK:...]] 코드 잔재");
    if (hasYuhoLeak) msgs.push("개인 아이디(yuho75) 노출");
    checks.push({ id: "safety", label: "코드·보안", status: "fail", detail: msgs.join(", ") });
    hardFailures.push({
      title: "발행 전 필수 제거 항목 발견",
      detail: msgs.join(" / ") + " — 반드시 제거한 뒤 발행해야 합니다.",
    });
  } else if (hasH1InsideBody) {
    penalty += 4;
    checks.push({ id: "safety", label: "코드·보안", status: "warn", detail: "본문 내 H1 태그 존재 (H2 권장)" });
  } else {
    checks.push({ id: "safety", label: "코드·보안", status: "pass", detail: "깨진 코드·노출 0건" });
  }

  return { checks, penalty, hardFailures };
}

export async function POST(req: NextRequest) {
  const auth = verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: 401 });
  }

  const body = (await req.json()) as ReviewPayload;
  if (!body.title || !body.contentHtml) {
    return NextResponse.json({ error: "검수할 제목과 본문이 없습니다." }, { status: 400 });
  }

  const { checks: codeChecks, penalty, hardFailures } = runDeterministicChecks(body);
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!geminiKey) {
    const score = Math.max(0, 90 - penalty);
    const verdict = hardFailures.length > 0 || score < 70 ? "fail" : score >= 85 ? "pass" : "warn";
    return NextResponse.json({
      ok: true,
      report: {
        score,
        verdict,
        verdictLabel: verdict === "pass" ? "발행 통과 (코드 검사)" : verdict === "warn" ? "보완 권장" : "발행 보류",
        verdictSummary: "GEMINI_API_KEY가 없어 코드 기반 자동 검사만 완료되었습니다.",
        codeChecks,
        criticalIssues: hardFailures,
        warnings: [],
        strengths: ["코드 기반 구조·링크·보안 검사 완료"],
        autoFixPrompt: "",
        checkedAt: new Date().toISOString(),
      } satisfies ReviewReport,
    });
  }

  const reviewerPrompt = `You are an independent, tough Senior Managing Editor & Fact-Checker auditing a blog draft written by another AI before publication.
NEVER blindly flatter the draft. Your job is to protect a real business owner who relies on Google AdSense & high-ticket affiliate revenue.

TARGET SITE: ${
    body.targetSite === "site2_main"
      ? "CreatorToolDeck.com (US/Global English interactive calculator & workflow guide site)"
      : "Korean practical finance/tax/AI lifestyle blog for everyday 30–50s readers (must be super easy Korean, NO unnecessary developer jargon)"
  }

AUDIT CRITERIA (Be strict, concrete, and honest — write ALL output fields in clear Korean for the Korean owner!):
1. **Fact & Math Accuracy (CRITICAL)**:
   - Compare every number, fee rate, percentage, tax limit, and table calculation in the draft against VERIFIED_SIMULATION and HANDS_ON_NOTES.
   - Check arithmetic in examples (e.g., if price is $40 and 10% fee is $4, net before COGS must be $36 — catch ANY arithmetic contradiction or mismatch between Title, Excerpt, Table, and Body!).
   - Flag any suspicious/outdated/hallucinated policy claim or invented feature.
2. **AdSense & Google Helpful Content Quality**:
   - Catch robotic AI clichés ("In today's fast-paced digital world...", "결론적으로 ~에 대해 알아보았습니다" filler), exaggerated hype, or unsafe YMYL claims (unqualified legal/medical guarantees).
   - For Korean Site 1: flag overly technical jargon that non-developers won't understand.
3. **SEO & Reader Utility**:
   - Does the title match the body? Are tables, actionable steps, and FAQs genuinely helpful rather than generic fluff?

STRICT SCORING CALIBRATION:
- 90–96: Accurate math & facts, strong depth, natural tone, ready to publish as-is.
- 80–89: Solid and publishable, only minor polish suggestions.
- 70–79: Noticeable tone/depth/clarity issues that should be polished before publishing.
- Below 70: Real math/fact contradiction, major hallucination, or thin/spammy quality — MUST fix first!

Return STRICT JSON with these exact keys (ALL text in natural, concise Korean):
- aiScore (integer 0–100)
- verdictSummary (1–2 sentence Korean summary telling the owner clearly whether it is safe to publish or what needs fixing)
- criticalIssues (array of 0–4 objects { "title": short Korean title, "detail": exact paragraph/number error and what it should be } — ONLY put real errors/contradictions/policy risks here; empty array [] if none!)
- warnings (array of 0–3 objects { "title": short Korean title, "detail": concrete improvement suggestion })
- strengths (array of 2–3 concise Korean strings noting specific strong points)
- autoFixPrompt (if criticalIssues or warnings exist, write ONE crisp Korean revision instruction listing every exact fix to apply while keeping all existing images and internal links intact; empty string "" if score >= 90 and no issues)

TARGET_KEYWORD: ${body.keyword || "(not provided)"}
TITLE: ${body.title}
SLUG: ${body.slug}
EXCERPT: ${body.excerpt}
CATEGORY: ${body.category || ""}

VERIFIED_SIMULATION (Ground Truth Math):
${body.verifiedSimulation || "None"}

HANDS_ON_NOTES (Owner's Verified Facts):
${body.handsOnNotes || "None"}

DRAFT HTML TO AUDIT:
${body.contentHtml.slice(0, 18000)}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        geminiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: reviewerPrompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
            maxOutputTokens: 2048,
          },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `AI 검수 API 오류 (${res.status}): ${errText.slice(0, 200)}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = JSON.parse(rawText);

    const rawAiScore = typeof parsed.aiScore === "number" ? Math.min(100, Math.max(0, Math.round(parsed.aiScore))) : 80;
    const aiCritical: ReviewIssue[] = Array.isArray(parsed.criticalIssues)
      ? parsed.criticalIssues
          .filter((x: ReviewIssue) => x?.title && x?.detail)
          .slice(0, 4)
      : [];
    const warnings: ReviewIssue[] = Array.isArray(parsed.warnings)
      ? parsed.warnings
          .filter((x: ReviewIssue) => x?.title && x?.detail)
          .slice(0, 3)
      : [];
    const strengths: string[] = Array.isArray(parsed.strengths)
      ? parsed.strengths.filter((s: unknown) => typeof s === "string" && s.trim()).slice(0, 3)
      : [];

    const criticalIssues = [...hardFailures, ...aiCritical];
    const hasFailedCodeCheck = codeChecks.some((c) => c.status === "fail");

    // Combine AI score with deterministic code penalty
    let finalScore = Math.max(0, Math.min(100, rawAiScore - penalty));
    if (criticalIssues.length > 0) {
      finalScore = Math.min(finalScore, 69);
    }

    const verdict: "pass" | "warn" | "fail" =
      criticalIssues.length > 0 || hasFailedCodeCheck || finalScore < 70
        ? "fail"
        : finalScore >= 85
          ? "pass"
          : "warn";

    const verdictLabel =
      verdict === "pass"
        ? "발행 통과 (안심 발행)"
        : verdict === "warn"
          ? "보완 권장 (자동 수정 추천)"
          : "발행 보류 (오류 수정 필수)";

    const fallbackFixParts = [
      ...criticalIssues.map((i) => `[필수 수정] ${i.title}: ${i.detail}`),
      ...warnings.map((w) => `[개선] ${w.title}: ${w.detail}`),
    ];
    const autoFixPrompt =
      (typeof parsed.autoFixPrompt === "string" && parsed.autoFixPrompt.trim()) ||
      (fallbackFixParts.length > 0
        ? `아래 검수 지적 사항을 모두 반영해서 수정해 줘. 단, 기존 썸네일(<figure>/<img>), 내부 링크(<a href>), CTA 박스는 절대 삭제하지 말고 그대로 유지해 줘:\n${fallbackFixParts.join("\n")}`
        : "");

    const report: ReviewReport = {
      score: finalScore,
      verdict,
      verdictLabel,
      verdictSummary:
        typeof parsed.verdictSummary === "string" && parsed.verdictSummary.trim()
          ? parsed.verdictSummary.trim()
          : verdict === "pass"
            ? "치명적 오류 없이 수치·분량·SEO 기준을 모두 통과했습니다. 안심하고 발행하셔도 좋습니다."
            : "아래 지적된 항목을 확인한 뒤 [AI 자동 수정] 버튼으로 보완하고 발행해 주세요.",
      codeChecks,
      criticalIssues,
      warnings,
      strengths,
      autoFixPrompt,
      checkedAt: new Date().toISOString(),
    };

    return NextResponse.json({ ok: true, report });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "AI 검수 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
