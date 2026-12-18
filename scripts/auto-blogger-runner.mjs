import fs from "node:fs";

const SITE_URL = (process.env.SITE_URL || "https://creatortooldeck.com").replace(/\/+$/, "");
const ADMIN_PASSWORD = (process.env.ADMIN_SECRET_PASSWORD || "").trim();
const START_DATE_KST = (process.env.START_DATE_KST || "2027-01-08").trim();
const FORCE_RUN = String(process.env.FORCE_RUN || "false").toLowerCase() === "true";
const DRY_RUN = String(process.env.DRY_RUN || "false").toLowerCase() === "true";
const MIN_PUBLISH_SCORE = Number(process.env.MIN_PUBLISH_SCORE || "80");

function getKstDateString(date = new Date()) {
  const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, "0");
  const d = String(kst.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function appendSummary(markdown) {
  console.log(markdown);
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (summaryPath) {
    fs.appendFileSync(summaryPath, `${markdown}\n`, "utf8");
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function apiJson(path, options = {}, maxAttempts = 5) {
  const retryDelaysMs = [15000, 30000, 60000, 120000];
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(`${SITE_URL}${path}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": ADMIN_PASSWORD,
          ...(options.headers || {}),
        },
      });
      const text = await res.text();
      let data = {};
      try {
        data = JSON.parse(text);
      } catch {
        data = { error: text.slice(0, 200) };
      }

      if (res.ok) {
        return data;
      }

      const retryableStatus = [408, 429, 500, 502, 503, 504].includes(res.status);
      const errMsg = `API ${path} failed (HTTP ${res.status}): ${data.error || text.slice(0, 200)}`;
      if (!retryableStatus || attempt === maxAttempts) {
        throw new Error(errMsg);
      }

      const waitMs = retryDelaysMs[attempt - 1] ?? 120000;
      console.warn(`[Retry ${attempt}/${maxAttempts - 1}] ${errMsg} — waiting ${waitMs / 1000}s before retry...`);
      await sleep(waitMs);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isHardClientError = /HTTP (400|401|403|404)\b/.test(msg);
      if (isHardClientError || attempt === maxAttempts) {
        throw err;
      }
      const waitMs = retryDelaysMs[attempt - 1] ?? 120000;
      console.warn(`[Retry ${attempt}/${maxAttempts - 1}] Network/transient error on ${path}: ${msg} — waiting ${waitMs / 1000}s...`);
      await sleep(waitMs);
    }
  }

  throw lastError || new Error(`API ${path} failed after ${maxAttempts} attempts`);
}

async function main() {
  if (!ADMIN_PASSWORD) {
    throw new Error("ADMIN_SECRET_PASSWORD secret is not configured in GitHub Repository Secrets.");
  }

  const todayKst = getKstDateString();
  appendSummary(`## 🤖 머니킹 블로그 자동 발행 리포트 (${todayKst} KST)`);

  // Gate 1: Scheduled start date guard (2027-01-08)
  if (!FORCE_RUN && todayKst < START_DATE_KST) {
    appendSummary(
      `- ⏸️ **예약 대기 중**: 자동 발행 시작일(\`${START_DATE_KST}\`) 전이므로 오늘은 실행하지 않고 종료합니다. (기존 예약 글이 매일 발행 중입니다.)`
    );
    return;
  }

  // Gate 2: Same-day 1-post-per-day guard
  const postsData = await apiJson("/api/admin/posts", { method: "GET" });
  const site1Posts = (postsData.posts || []).filter((p) => p.target_site === "site1_blogger");
  const todayExisting = site1Posts.find((p) => {
    if (!p.published_at || p.status === "draft") return false;
    return getKstDateString(new Date(p.published_at)) === todayKst;
  });

  if (!FORCE_RUN && todayExisting) {
    appendSummary(
      `- ⏭️ **1일 1편 유지 (자동 스킵)**: 오늘(${todayKst}) 이미 예약/발행된 글이 있습니다 → \`${todayExisting.title}\``
    );
    return;
  }

  // Step 1: Discover trending non-duplicate topic + live Google Search facts
  console.log("[1/5] Discovering topic & live facts...");
  const discovered = await apiJson("/api/admin/discover-topic", { method: "POST", body: "{}" });
  const topic = discovered.topic;
  appendSummary(
    `- 🔎 **발굴된 주제** (${discovered.grounded ? "구글 실시간 검색 검증" : "AI 분석"}): **${topic.keyword}**\n- 📝 **선정 이유**: ${topic.reason}`
  );

  // Step 2: Generate full Korean post (Toss cover v3 + inline links + live CTA boxes)
  console.log("[2/5] Generating full Korean draft...");
  const genData = await apiJson("/api/admin/generate", {
    method: "POST",
    body: JSON.stringify({
      targetSite: "site1_blogger",
      keyword: topic.keyword,
      handsOnNotes: topic.handsOnNotes,
    }),
  });
  let draft = genData.draft;
  if (!draft?.title || !draft?.contentHtml) {
    throw new Error("Generated draft was empty.");
  }

  // Step 3: Independent AI Editor-in-Chief QA Review
  console.log("[3/5] Running independent AI Editor-in-Chief audit...");
  let reviewRes = await apiJson("/api/admin/review", {
    method: "POST",
    body: JSON.stringify({
      targetSite: "site1_blogger",
      keyword: topic.keyword,
      title: draft.title,
      slug: draft.slug,
      excerpt: draft.excerpt,
      category: draft.category,
      contentHtml: draft.contentHtml,
      handsOnNotes: topic.handsOnNotes,
    }),
  });
  let report = reviewRes.report;
  appendSummary(`- 🛡️ **1차 편집장 검수**: **${report.score}점** (${report.verdictLabel}) — ${report.verdictSummary}`);

  // Step 4: Automatic 1-pass Polish + Re-Review if below 85 or not clean pass
  if ((report.score < 85 || report.verdict !== "pass") && report.autoFixPrompt) {
    console.log("[4/5] Score < 85 or issues found — running automatic AI polish & re-review...");
    const polishRes = await apiJson("/api/admin/polish", {
      method: "POST",
      body: JSON.stringify({
        targetSite: "site1_blogger",
        title: draft.title,
        excerpt: draft.excerpt,
        contentHtml: draft.contentHtml,
        koreanInstruction: report.autoFixPrompt,
      }),
    });
    if (polishRes?.polished?.contentHtml) {
      draft = {
        ...draft,
        title: polishRes.polished.title || draft.title,
        excerpt: polishRes.polished.excerpt || draft.excerpt,
        contentHtml: polishRes.polished.contentHtml,
      };
      reviewRes = await apiJson("/api/admin/review", {
        method: "POST",
        body: JSON.stringify({
          targetSite: "site1_blogger",
          keyword: topic.keyword,
          title: draft.title,
          slug: draft.slug,
          excerpt: draft.excerpt,
          category: draft.category,
          contentHtml: draft.contentHtml,
          handsOnNotes: topic.handsOnNotes,
        }),
      });
      report = reviewRes.report;
      appendSummary(`- ✨ **자동 수정 후 2차 재검수**: **${report.score}점** (${report.verdictLabel}) — ${report.verdictSummary}`);
    }
  } else {
    console.log("[4/5] Passed cleanly on 1st review — no polish needed.");
  }

  // Step 5: Safe Publish Gate (80+ & no critical fail => Auto-Publish; else quarantine to Draft)
  const plainLen = draft.contentHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().length;
  const readingTime = `${Math.max(3, Math.round(plainLen / 500))} min read`;
  const passedGate = report.score >= MIN_PUBLISH_SCORE && report.verdict !== "fail";

  if (DRY_RUN) {
    appendSummary(
      `- 🧪 **DRY RUN 완료 (미발행)**: 제목 \`${draft.title}\` | 최종 점수 **${report.score}점** | 자동 발행 통과 여부: ${passedGate ? "✅ 통과" : "❌ 보류"}`
    );
    return;
  }

  const finalStatus = passedGate ? "published" : "draft";
  console.log(`[5/5] Publishing with status=${finalStatus} (score=${report.score}, verdict=${report.verdict})...`);

  const pubData = await apiJson("/api/admin/publish", {
    method: "POST",
    body: JSON.stringify({
      targetSite: "site1_blogger",
      status: finalStatus,
      title: draft.title,
      slug: draft.slug,
      excerpt: draft.excerpt,
      category: draft.category || topic.category || "실전 가이드",
      tags: Array.isArray(draft.tags) ? draft.tags : [],
      contentHtml: draft.contentHtml,
      readingTime,
    }),
  });

  if (finalStatus === "published") {
    appendSummary(
      `- 🚀 **완전 자동 발행 완료!**\n  - 제목: **${draft.title}**\n  - 최종 검수 점수: **${report.score}점**\n  - 발행 주소: ${pubData.bloggerUrl || "(Blogger 대시보드 확인)"}`
    );
  } else {
    appendSummary(
      `- ⚠️ **안전 격리 (임시저장 보관)**: 최종 점수 **${report.score}점**(${report.verdictLabel})으로 자동 발행 기준(${MIN_PUBLISH_SCORE}점) 미달이라 블로그에 공개하지 않고 \`/admin\` 임시저장함에 보관했습니다.`
    );
  }
}

main().catch((err) => {
  appendSummary(`- ❌ **자동 발행 실행 오류**: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
