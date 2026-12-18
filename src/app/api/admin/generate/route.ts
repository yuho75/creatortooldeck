import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { buildVerifiedSimulationMarkdown } from "@/lib/calculators";
import { mvpTools, siteConfig } from "@/config/site";
import { pseoTools } from "@/config/pseoTools";
import { getSupabaseServerClient } from "@/lib/supabase";
import {
  buildDirectCtaBox,
  escapeHtmlAttr,
  fetchLiveBloggerPosts,
  LiveBloggerPost,
} from "@/lib/bloggerHelper";
import { InternalLinkTarget, resolveInlineInternalLinks } from "@/lib/internalLinks";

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

interface StructuredCta {
  badge?: string;
  label: string;
  postIndex?: number;
  relativePath?: string;
}

function assembleStructuredHtml(
  introHtml: string,
  sections: StructuredSection[],
  faqs: StructuredFaq[],
  targetSite: "site2_main" | "site1_blogger",
  options?: { title?: string; category?: string; ctaButtons?: StructuredCta[] }
): string {
  const parts: string[] = [];

  // Site 1 (Blogger): Prepend 1200x630 Google Discover-compliant high-res Korean cover image
  if (targetSite === "site1_blogger" && options?.title) {
    const coverUrl = `${siteConfig.url}/api/kr-cover?title=${encodeURIComponent(
      options.title
    )}&category=${encodeURIComponent(options.category || "실전 가이드")}&v=3`;
    parts.push(
      `<figure style="margin:0 0 24px 0;"><img src="${escapeHtmlAttr(
        coverUrl
      )}" alt="${escapeHtmlAttr(
        options.title
      )}" width="1200" height="630" style="width:100%;height:auto;border-radius:16px;display:block;border:1px solid #f2f4f6;" /></figure>`
    );
  }

  if (introHtml) parts.push(introHtml.trim());

  const validSections = sections.filter((s) => s?.heading && s?.bodyHtml);
  const ctas = (options?.ctaButtons || []).filter((c) => c?.label && c?.relativePath);

  validSections.forEach((sec, idx) => {
    parts.push(`<h2>${sec.heading.trim()}</h2>\n${sec.bodyHtml.trim()}`);
    // Inject high-CTR direct internal link CTA Box #1 right after Section 2 (comparison table)
    if (targetSite === "site1_blogger" && idx === 1 && ctas[0]?.relativePath) {
      parts.push(
        buildDirectCtaBox({
          badge: ctas[0].badge,
          label: ctas[0].label,
          relativePath: ctas[0].relativePath,
        })
      );
    }
    // Inject CTA Box #2 right after Section 5 (before checklist / FAQ)
    if (targetSite === "site1_blogger" && idx === 4 && ctas[1]?.relativePath) {
      parts.push(
        buildDirectCtaBox({
          badge: ctas[1].badge,
          label: ctas[1].label,
          relativePath: ctas[1].relativePath,
        })
      );
    }
  });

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

CONTEXTUAL IN-BODY INTERNAL LINKING (CRITICAL FOR SEO & DWELL TIME):
- When LIVE_SITE_TARGETS is provided below, you MUST naturally weave **3 to 4** contextual internal links inside your <p> body paragraphs using the exact token format: [[LINK:index|short natural phrase]].
- MANDATORY: Index [0] is the PRIMARY target calculator for this article — you MUST include [[LINK:0|short calculator name]] naturally inside introHtml or Section 1/2/6, plus 2 to 3 additional closely related tools or guides from LIVE_SITE_TARGETS!
- ANCHOR TEXT RULE (CRITICAL): The anchor phrase MUST be a **short, natural 2–5 word phrase** (under 40 characters) that fits seamlessly into your sentence grammar—NEVER paste the full article or tool title!
  - BAD: "Check our [[LINK:0|Whatnot Seller Fee & Live Auction Profit Calculator (2026)]] first."
  - GOOD: "Check your net payout with our [[LINK:0|Whatnot fee calculator]] before setting your starting bid."
- Rules: ONLY use valid index numbers from LIVE_SITE_TARGETS, max 1 link per paragraph, never repeat the same index, never place tokens inside headings or table headers, and NEVER invent raw URLs.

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
      : `당신은 코딩을 전혀 모르는 일반 직장인·자영업자·3050 독자를 위해 '돈 아끼고 일 편해지는 실생활 AI·구독절약·IT 꿀팁'을 가장 쉽게 풀어쓰는 대한민국 1티어 생활경제·IT 매거진 에디터입니다 (타깃: 머니킹 AI·자동화 실전 연구소).

말투 및 가독성 절대 규칙:
- 중학생이나 50대 부모님이 읽어도 막힘없이 이해할 수 있는 쉽고 친절한 한국어로 작성하세요.
- 불필요한 개발 용어·어려운 영어 약어 남발 금지! 꼭 필요한 용어는 괄호로 쉬운 우리말 뜻을 풀어주세요.
- "1. 핵심 결론 3줄 요약", "2. 주요 서비스·요금·성능 실전 비교표" 같은 기계적인 번호·고정 소제목 금지! 매 글마다 주제에 딱 맞는 자연스럽고 흥미로운 소제목을 직접 지으세요.
- 한 문단은 2~3문장 이내로 짧고 시원하게 끊어서 모바일에서도 술술 읽히게 작성하세요.

분량 및 구성 필수 조건:
- 전체 분량 **공백 포함 2,600~3,500자** (뻔한 인사말·늘려쓰기 금지, 체감되는 실제 금액·메뉴명·클릭 순서 중심).
- 아래 흐름을 따라 6개 섹션(각 350~500자)을 작성하세요:
  1. 바쁜 독자를 위한 핵심 결론 먼저 정리 (시간·돈 얼마나 아끼는지 수치 제시)
  2. 요금·혜택·차이점 한눈에 비교표 (<table> 필수, 한국 원화 기준 및 조건 명확히)
  3. 왕초보도 3분 만에 따라 하는 단계별 실행 방법 (실제 화면 메뉴명·순서대로)
  4. 모르고 지나치면 돈·시간 손해 보는 흔한 실수 3가지와 해결법
  5. 상황별 추천 선택 기준 & 추가로 아끼는 실전 꿀팁
  6. 오늘 바로 적용해 볼 최종 체크리스트
- FAQ 5개: 일반인이 구글·네이버에 실제로 자주 검색하는 현실적인 질문 5개 (각 답변 100~160자).

본문 문맥형 내부 링크 필수 규칙 (구글 SEO 상위노출·체류시간 핵심):
- 아래 LIVE_BLOG_POSTS 목록이 주어지면, 본문 문단(<p>) 속에 자연스럽게 어울리는 **짧은 핵심 단어나 구절 2~4곳**에 [[LINK:번호|짧고 자연스러운 단어]] 형식으로 내부 링크를 삽입하세요!
- 🚨 링크 텍스트(표시할 단어) 절대 규칙:
  - **절대 다른 글의 전체 제목을 그대로 복붙하지 마세요!**
  - 반드시 본문 문장 흐름에 매끄럽게 녹아드는 **짧은 명사구(2~4단어, 공백 포함 16자 이내, 느낌표·물음표 금지)**로만 작성하세요!
  - ❌ 나쁜 예: "미리 [[LINK:0|2027년 1월 연말정산 월세 세액공제 한도 1,000만원 vs 1,400만원 착각 주의 & 주말부부 공제 총정리]]를 확인하세요."
  - ✅ 좋은 예: "무주택 직장인이라면 [[LINK:0|월세 세액공제 한도]]와 [[LINK:1|신용카드 소득공제 조건]]을 함께 챙겨야 환급액이 커집니다."
- 기타 규칙: LIVE_BLOG_POSTS에 실제 있는 번호만 사용, 한 문단에 최대 1개, 같은 번호 중복 금지, 소제목(H2/H3)·표 안에는 넣지 말 것, 문맥에 맞는 글이 없으면 억지로 넣지 말고 직접 URL(http...) 절대 금지!

반드시 순수 JSON만 반환:
- title (클릭하고 싶어지는 자연스러운 한국어 제목), slug (영문 소문자 kebab-case), excerpt (145자 이내 핵심 요약), category (예: 연말정산·세금 / 자동차·금융 절약 / 2027 제도·지원금 / AI 활용 꿀팁), tags (3~5개), introHtml (공감 도입 + 핵심 예고 2~3문장), sections (6개 객체 {heading, bodyHtml}), faqs (5개 객체 {question, answer}), ctaButtons (반드시 아래 LIVE_BLOG_POSTS 목록에 실제 번호가 있는 글 중에서 가장 연관성 높은 서로 다른 글 2개만 골라 반환! 없는 글·미래 글 절대 생성 금지! 객체 배열 0~2개: {badge: 짧은 안내 문구, label: 선택한 실제 글 내용을 자연스럽게 요약한 버튼 문구, postIndex: LIVE_BLOG_POSTS의 정수 번호}), koreanSummary (발행 전 10초 검수용 3줄 요약 배열).`;

  // Fetch ONLY LIVE real internal link targets (Site 1: live Blogger posts; Site 2: 27 live tools + live English posts)
  let liveBloggerPosts: LiveBloggerPost[] = [];
  let inlineLinkTargets: InternalLinkTarget[] = [];
  let existingContext = "";

  if (targetSite === "site1_blogger") {
    try {
      const fetched = await fetchLiveBloggerPosts(false);
      liveBloggerPosts = fetched.posts.slice(0, 30);
      inlineLinkTargets = liveBloggerPosts.map((p) => ({
        title: p.title,
        relativePath: p.relativePath,
      }));
      if (liveBloggerPosts.length > 0) {
        existingContext =
          "\nLIVE_BLOG_POSTS (ONLY pick index numbers from these ALREADY PUBLISHED live posts for BOTH [[LINK:index|anchor]] and ctaButtons.postIndex — NEVER invent non-existent posts!):\n" +
          liveBloggerPosts.map((p, idx) => `[${idx}] ${p.title}`).join("\n");
      }
    } catch {
      liveBloggerPosts = [];
      inlineLinkTargets = [];
    }
  } else {
    // Site 2: Put the selected relatedToolSlug FIRST at index [0], followed by all other live tools + published blog posts
    const allTools: InternalLinkTarget[] = [
      ...mvpTools.map((t) => ({ title: `${t.shortName} — ${t.name} (Free Tool)`, relativePath: `/tools/${t.slug}` })),
      ...pseoTools.map((t) => ({ title: `${t.shortName} — ${t.name} (Free Tool)`, relativePath: `/tools/${t.slug}` })),
    ];
    const primaryPath = relatedToolSlug ? `/tools/${relatedToolSlug}` : "";
    const primaryTool = primaryPath ? allTools.find((t) => t.relativePath === primaryPath) : undefined;
    const toolTargets: InternalLinkTarget[] = primaryTool
      ? [
          {
            title: `${primaryTool.title.split(" — ")[0]} (Free Tool)`,
            relativePath: primaryTool.relativePath,
          },
          ...allTools.filter((t) => t.relativePath !== primaryPath),
        ]
      : allTools;
    let blogTargets: InternalLinkTarget[] = [];
    const supabase = getSupabaseServerClient();
    if (supabase) {
      const nowIso = new Date().toISOString();
      const { data: livePosts } = await supabase
        .from("blog_posts")
        .select("title, slug")
        .eq("target_site", "site2_main")
        .or(`status.eq.published,and(status.eq.scheduled,published_at.lte.${nowIso})`)
        .order("published_at", { ascending: false })
        .limit(15);
      if (livePosts) {
        blogTargets = livePosts.map((p) => ({
          title: `${p.title} (Guide)`,
          relativePath: `/blog/${p.slug}`,
        }));
      }
    }
    inlineLinkTargets = [...toolTargets, ...blogTargets];
    if (inlineLinkTargets.length > 0) {
      existingContext =
        "\nLIVE_SITE_TARGETS (ONLY pick valid index numbers for [[LINK:index|anchor phrase]] — NEVER invent URLs):\n" +
        inlineLinkTargets.map((t, idx) => `[${idx}] ${t.title}`).join("\n");
    }
  }

  const userPrompt = `TARGET_KEYWORD: ${keyword}
RELATED_TOOL_SLUG: ${relatedToolSlug || "none"}
VERIFIED_SIMULATION:
${simulationData || "N/A"}

HANDS_ON_NOTES:
${handsOnNotes || "None provided"}${existingContext}`;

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

    // Resolve Gemini's chosen postIndex strictly against REAL live Blogger posts (impossible to hallucinate broken links!)
    const resolvedCtas: StructuredCta[] = [];
    if (targetSite === "site1_blogger" && Array.isArray(parsed.ctaButtons) && liveBloggerPosts.length > 0) {
      const usedIndices = new Set<number>();
      for (const item of parsed.ctaButtons as StructuredCta[]) {
        const idx = typeof item?.postIndex === "number" ? item.postIndex : -1;
        if (idx >= 0 && idx < liveBloggerPosts.length && !usedIndices.has(idx)) {
          usedIndices.add(idx);
          const target = liveBloggerPosts[idx];
          resolvedCtas.push({
            badge: item.badge || "함께 보면 좋은 관련 가이드",
            label: item.label || target.title,
            relativePath: target.relativePath,
          });
        }
        if (resolvedCtas.length >= 2) break;
      }
    }

    const rawAssembledHtml = Array.isArray(parsed.sections)
      ? assembleStructuredHtml(
          parsed.introHtml || "",
          parsed.sections,
          Array.isArray(parsed.faqs) ? parsed.faqs : [],
          targetSite,
          {
            title: parsed.title || keyword,
            category: parsed.category || (targetSite === "site2_main" ? "Guides" : "실전 가이드"),
            ctaButtons: resolvedCtas,
          }
        )
      : parsed.contentHtml || "<p>Generated content empty.</p>";

    // Resolve [[LINK:index|anchor]] tokens into verified relative internal links (0% broken links!)
    const assembledHtml = resolveInlineInternalLinks(
      rawAssembledHtml,
      inlineLinkTargets,
      targetSite === "site1_blogger" ? "blogger" : "site2",
      4
    );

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
