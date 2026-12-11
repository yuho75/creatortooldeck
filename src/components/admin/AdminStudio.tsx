"use client";

import { useState } from "react";
import { CheckCircle2, Globe, Lock, Send, Sparkles, XCircle } from "lucide-react";
import { mvpTools } from "@/config/site";

interface IntegrationStatus {
  supabase: boolean;
  gemini: boolean;
  cloudinary: boolean;
  blogger: boolean;
  adsense: boolean;
}

export function AdminStudio() {
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [status, setStatus] = useState<IntegrationStatus | null>(null);
  const [authError, setAuthError] = useState("");

  // Form state
  const [targetSite, setTargetSite] = useState<"site2_main" | "site1_blogger">("site2_main");
  const [keyword, setKeyword] = useState("");
  const [relatedToolSlug, setRelatedToolSlug] = useState(mvpTools[1].slug);
  const [handsOnNotes, setHandsOnNotes] = useState("");

  // Generated Draft state
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("E-Commerce");
  const [tagsText, setTagsText] = useState("");
  const [contentHtml, setContentHtml] = useState("");
  const [verifiedSim, setVerifiedSim] = useState("");

  const [loadingGen, setLoadingGen] = useState(false);
  const [loadingPub, setLoadingPub] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    msg: string;
    linkUrl?: string;
  } | null>(null);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await fetch("/api/admin/status", {
        headers: { "x-admin-password": password },
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Authentication failed.");
        return;
      }
      setStatus(data.integrations);
      setUnlocked(true);
    } catch {
      setAuthError("Could not connect to admin API.");
    }
  }

  async function handleGenerateDraft() {
    setFeedback(null);
    setLoadingGen(true);
    try {
      const res = await fetch("/api/admin/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": password,
        },
        body: JSON.stringify({
          targetSite,
          keyword,
          relatedToolSlug: targetSite === "site2_main" ? relatedToolSlug : "",
          handsOnNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", msg: data.error || "Failed to generate." });
        return;
      }
      const d = data.draft;
      setTitle(d.title || "");
      setSlug(d.slug || "");
      setExcerpt(d.excerpt || "");
      setCategory(d.category || "");
      setTagsText((d.tags || []).join(", "));
      setContentHtml(d.contentHtml || "");
      setVerifiedSim(d.verifiedSimulation || "");
      setFeedback({
        type: "ok",
        msg:
          data.mode === "demo"
            ? "데모 초안이 생성되었습니다. .env.local에 GEMINI_API_KEY를 넣으면 실제 AI 초안이 생성됩니다."
            : "AI 초안 생성 완료! 3분 검수 후 [임시저장] 또는 [발행]을 눌러주세요.",
      });
    } catch {
      setFeedback({ type: "err", msg: "Network error while generating draft." });
    } finally {
      setLoadingGen(false);
    }
  }

  async function handlePublish(publishStatus: "draft" | "published") {
    setFeedback(null);
    setLoadingPub(true);
    try {
      const res = await fetch("/api/admin/publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": password,
        },
        body: JSON.stringify({
          targetSite,
          status: publishStatus,
          title,
          slug,
          excerpt,
          category,
          tags: tagsText
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          relatedToolSlug: targetSite === "site2_main" ? relatedToolSlug : undefined,
          contentHtml,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", msg: data.error || "Publish failed." });
        return;
      }
      const urlInfo = data.bloggerUrl || data.site2Url || "";
      setFeedback({
        type: "ok",
        msg:
          publishStatus === "published"
            ? "발행 완료! 지금 바로 라이브 페이지에서 확인하실 수 있습니다."
            : "임시저장(Draft) 완료!",
        linkUrl: urlInfo || undefined,
      });
    } catch {
      setFeedback({ type: "err", msg: "Network error while publishing." });
    } finally {
      setLoadingPub(false);
    }
  }

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md py-20">
        <form
          onSubmit={handleUnlock}
          className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-slate-900">
            Dual-Site Content Studio
          </h1>
          <p className="mt-1.5 text-xs leading-5 text-slate-600">
            Site 1 (yuho75.blogspot.com) + Site 2 (CreatorToolDeck) 통합 AI 반자동 발행 스튜디오.
            로컬 개발 중 비밀번호 미설정 시 빈 칸으로 바로 입장 가능합니다.
          </p>
          <input
            type="password"
            placeholder="ADMIN_SECRET_PASSWORD"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
          {authError ? <p className="mt-2 text-xs text-rose-600">{authError}</p> : null}
          <button
            type="submit"
            className="mt-4 w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Enter Studio
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Integration Health Bar */}
      {status ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            연동 상태 체크리스트 (.env.local / Vercel 환경변수)
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            {(
              [
                ["Supabase DB", status.supabase],
                ["Gemini API", status.gemini],
                ["Blogger API v3 (Site 1)", status.blogger],
                ["Cloudinary", status.cloudinary],
                ["Google AdSense", status.adsense],
              ] as [string, boolean][]
            ).map(([label, ok]) => (
              <span
                key={label}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                  ok
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                    : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
                }`}
              >
                {ok ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <XCircle className="h-3.5 w-3.5 text-slate-400" />
                )}
                {label}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {/* Step 1: Target & AI Draft Generator */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900">1. 발행 대상 &amp; AI 초안 생성</h2>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTargetSite("site2_main")}
              className={`rounded-xl border p-3 text-left text-xs font-semibold transition ${
                targetSite === "site2_main"
                  ? "border-indigo-600 bg-indigo-50 text-indigo-800"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Globe className="mb-1 h-4 w-4" />
              Site 2 (영어 도구 허브)
              <span className="mt-0.5 block text-[10px] font-normal opacity-75">
                Supabase DB 발행
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTargetSite("site1_blogger")}
              className={`rounded-xl border p-3 text-left text-xs font-semibold transition ${
                targetSite === "site1_blogger"
                  ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Send className="mb-1 h-4 w-4" />
              Site 1 (yuho75 구글블로그)
              <span className="mt-0.5 block text-[10px] font-normal opacity-75">
                Blogger API v3 발행
              </span>
            </button>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              타깃 키워드 / 주제 (Target Keyword)
            </label>
            <input
              type="text"
              placeholder={
                targetSite === "site2_main"
                  ? "e.g., Etsy vs Shopify fees on $35 handmade product"
                  : "예: Vercel 무료 플랜 애드센스 vs Cloudflare Pages 비교"
              }
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          {targetSite === "site2_main" ? (
            <div>
              <label className="text-xs font-semibold text-slate-700">
                연결할 계산기 도구 (정확한 수치 자동 주입)
              </label>
              <select
                value={relatedToolSlug}
                onChange={(e) => setRelatedToolSlug(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
              >
                {mvpTools.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.shortName} ({t.category})
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div>
            <label className="text-xs font-semibold text-slate-700">
              본인 실전 메모 / 핵심 관찰 (2~3줄 — E-E-A-T 차별화용)
            </label>
            <textarea
              rows={4}
              placeholder="직접 테스트해 본 결과, 주의할 함정, 실제 비용 등 짧은 메모를 적으면 AI가 본문에 자연스럽게 녹여줍니다."
              value={handsOnNotes}
              onChange={(e) => setHandsOnNotes(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 p-3 text-sm"
            />
          </div>

          <button
            type="button"
            disabled={loadingGen || !keyword.trim()}
            onClick={handleGenerateDraft}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-40"
          >
            <Sparkles className="h-4 w-4" />
            {loadingGen ? "AI 초안 생성 중..." : "AI SEO 초안 자동 생성"}
          </button>

          {verifiedSim ? (
            <div className="rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600">
              <strong className="block text-slate-800">코드로 검증된 자동 주입 수치:</strong>
              <pre className="mt-1 overflow-x-auto whitespace-pre-wrap font-mono">{verifiedSim}</pre>
            </div>
          ) : null}
        </div>

        {/* Step 2: 3-Minute Human Review & One-Click Publish */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h2 className="text-base font-bold text-slate-900">2. 3분 검수 &amp; 원클릭 발행</h2>

          {feedback ? (
            <div
              className={`rounded-xl px-4 py-3 text-xs font-medium ${
                feedback.type === "ok"
                  ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                  : "bg-rose-50 text-rose-800 ring-1 ring-rose-200"
              }`}
            >
              {feedback.msg}
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">
                English URL Slug (Permalink)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Tags / Blogger Labels</label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="comma, separated, tags"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Meta Description (Excerpt)</label>
            <input
              type="text"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              HTML Content (검수·수정 가능)
            </label>
            <textarea
              rows={11}
              value={contentHtml}
              onChange={(e) => setContentHtml(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 p-3 font-mono text-xs leading-5"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={loadingPub || !title || !contentHtml}
              onClick={() => handlePublish("draft")}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              임시저장 (Draft)
            </button>
            <button
              type="button"
              disabled={loadingPub || !title || !contentHtml}
              onClick={() => handlePublish("published")}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
              {loadingPub
                ? "발행 중..."
                : targetSite === "site2_main"
                  ? "Site 2 즉시 발행 (Supabase)"
                  : "Site 1 즉시 발행 (yuho75.blogspot.com)"}
            </button>
          </div>

          {feedback ? (
            <div
              className={`rounded-xl px-4 py-3 text-xs font-medium ${
                feedback.type === "ok"
                  ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                  : "bg-rose-50 text-rose-800 ring-1 ring-rose-200"
              }`}
            >
              <p>{feedback.msg}</p>
              {feedback.linkUrl ? (
                <a
                  href={feedback.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-block font-bold text-indigo-700 underline"
                >
                  발행된 글 바로 보러가기 ({feedback.linkUrl}) &rarr;
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
