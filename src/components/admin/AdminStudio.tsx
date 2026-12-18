"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FilePlus2,
  Globe,
  Lock,
  LogOut,
  Pencil,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react";
import { mvpTools } from "@/config/site";
import { pseoTools } from "@/config/pseoTools";
import type { ReviewReport } from "@/app/api/admin/review/route";

interface IntegrationStatus {
  supabase: boolean;
  gemini: boolean;
  cloudinary: boolean;
  blogger: boolean;
  adsense: boolean;
}

interface StoredPost {
  id: string;
  target_site: "site2_main" | "site1_blogger";
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  related_tool_slug: string | null;
  content_html: string;
  status: "draft" | "scheduled" | "published";
  blogger_post_id: string | null;
  published_at: string;
  updated_at: string;
}

interface ContactMsg {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  created_at: string;
}

function getPresetLocalDatetime(daysFromNow: number, hour = 9): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(hour, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatKstShort(isoStr: string): string {
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return isoStr.slice(0, 10);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getContentLengthStats(html: string, targetSite: "site2_main" | "site1_blogger") {
  const plain = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!plain) {
    return { countLabel: "0", readingTime: "1 min read", level: "empty" as const, badge: "" };
  }

  if (targetSite === "site2_main") {
    const words = plain.split(" ").filter(Boolean).length;
    const mins = Math.max(3, Math.round(words / 210));
    const level = words >= 1150 ? ("optimal" as const) : words >= 750 ? ("good" as const) : ("short" as const);
    const badge =
      level === "optimal"
        ? "애드센스·SEO 최적"
        : level === "good"
          ? "양호"
          : "보강 권장";
    return {
      countLabel: `${words.toLocaleString()} words (${mins}분 분량)`,
      readingTime: `${mins} min read`,
      level,
      badge,
    };
  }

  const chars = plain.length;
  const mins = Math.max(3, Math.round(chars / 500));
  const level = chars >= 2400 ? ("optimal" as const) : chars >= 1500 ? ("good" as const) : ("short" as const);
  const badge =
    level === "optimal"
      ? "애드센스·SEO 최적"
      : level === "good"
        ? "양호"
        : "보강 권장";
  return {
    countLabel: `${chars.toLocaleString()}자 (${mins}분 분량)`,
    readingTime: `${mins} min read`,
    level,
    badge,
  };
}

export function AdminStudio() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [status, setStatus] = useState<IntegrationStatus | null>(null);
  const [authError, setAuthError] = useState("");

  // Form state
  const [targetSite, setTargetSite] = useState<"site2_main" | "site1_blogger">("site2_main");
  const [keyword, setKeyword] = useState("");
  const [relatedToolSlug, setRelatedToolSlug] = useState(mvpTools[1].slug);
  const [handsOnNotes, setHandsOnNotes] = useState("");

  // Generated / Editing Draft state
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("E-Commerce");
  const [tagsText, setTagsText] = useState("");
  const [contentHtml, setContentHtml] = useState("");
  const [verifiedSim, setVerifiedSim] = useState("");
  const [koreanSummary, setKoreanSummary] = useState<string[]>([]);
  const [editorTab, setEditorTab] = useState<"preview" | "html">("preview");
  const [polishInstruction, setPolishInstruction] = useState("");
  const [loadingPolish, setLoadingPolish] = useState(false);
  const [loadingReview, setLoadingReview] = useState(false);
  const [reviewReport, setReviewReport] = useState<ReviewReport | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [scheduledLocal, setScheduledLocal] = useState<string>(() => getPresetLocalDatetime(1, 9));
  const [editingSlugNotice, setEditingSlugNotice] = useState<string | null>(null);

  // Stored posts manager state
  const [posts, setPosts] = useState<StoredPost[]>([]);
  const [messages, setMessages] = useState<ContactMsg[]>([]);
  const [missingContactTable, setMissingContactTable] = useState(false);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [siteFilter, setSiteFilter] = useState<"all" | "site2_main" | "site1_blogger">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "scheduled" | "draft">("all");
  const [sortBy, setSortBy] = useState<"pub_desc" | "pub_asc" | "updated_desc">("pub_desc");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [busyPostId, setBusyPostId] = useState<string | null>(null);
  const PAGE_SIZE = 30;

  const [loadingGen, setLoadingGen] = useState(false);
  const [loadingPub, setLoadingPub] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    msg: string;
    linkUrl?: string;
  } | null>(null);

  const fetchPosts = useCallback(async (adminPw: string) => {
    setLoadingPosts(true);
    try {
      const [postRes, msgRes] = await Promise.all([
        fetch("/api/admin/posts", { headers: { "x-admin-password": adminPw } }),
        fetch("/api/contact", { headers: { "x-admin-password": adminPw } }),
      ]);
      if (postRes.ok) {
        const data = await postRes.json();
        setPosts(Array.isArray(data.posts) ? data.posts : []);
      }
      if (msgRes.ok) {
        const msgData = await msgRes.json();
        setMessages(Array.isArray(msgData.messages) ? msgData.messages : []);
        setMissingContactTable(Boolean(msgData.missingTable));
      }
    } catch {
      // Ignore transient fetch errors
    } finally {
      setLoadingPosts(false);
    }
  }, []);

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
      await fetchPosts(password);
    } catch {
      setAuthError("Could not connect to admin API.");
    }
  }

  async function handleLockAndExit() {
    await fetch("/api/studio-unlock", { method: "DELETE" });
    setUnlocked(false);
    setPassword("");
    router.push("/");
  }

  function handleResetEditor() {
    setTitle("");
    setSlug("");
    setExcerpt("");
    setCategory(targetSite === "site2_main" ? "Guides" : "AI 자동화");
    setTagsText("");
    setContentHtml("");
    setVerifiedSim("");
    setKoreanSummary([]);
    setPolishInstruction("");
    setReviewReport(null);
    setReviewError(null);
    setEditingSlugNotice(null);
    setFeedback(null);
  }

  function handleLoadPostIntoEditor(post: StoredPost) {
    setTargetSite(post.target_site);
    setTitle(post.title);
    setSlug(post.slug);
    setExcerpt(post.excerpt || "");
    setCategory(post.category || "Guides");
    setTagsText((post.tags || []).join(", "));
    setContentHtml(post.content_html || "");
    if (post.related_tool_slug) {
      setRelatedToolSlug(post.related_tool_slug);
    }
    if (post.status === "scheduled" && post.published_at) {
      const d = new Date(post.published_at);
      if (!Number.isNaN(d.getTime())) {
        const pad = (n: number) => String(n).padStart(2, "0");
        setScheduledLocal(
          `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
        );
      }
    }
    setEditingSlugNotice(post.slug);
    setReviewReport(null);
    setReviewError(null);
    setFeedback({
      type: "ok",
      msg: `기존 글("${post.title}")을 에디터에 불러왔습니다. 수정 후 [임시저장] 또는 [발행]을 누르면 덮어쓰기 저장됩니다.`,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleTogglePostStatus(post: StoredPost) {
    const nextStatus = post.status === "published" ? "draft" : "published";
    setBusyPostId(post.id);
    try {
      const res = await fetch("/api/admin/posts", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": password,
        },
        body: JSON.stringify({ id: post.id, status: nextStatus, slug: post.slug }),
      });
      if (res.ok) {
        await fetchPosts(password);
      }
    } finally {
      setBusyPostId(null);
    }
  }

  async function handleDeletePost(post: StoredPost) {
    const confirmed = window.confirm(
      `정말 삭제하시겠습니까?\n\n제목: ${post.title}\n(삭제 후 복구할 수 없습니다)`
    );
    if (!confirmed) return;

    setBusyPostId(post.id);
    try {
      const res = await fetch(
        `/api/admin/posts?id=${encodeURIComponent(post.id)}&slug=${encodeURIComponent(post.slug)}`,
        {
          method: "DELETE",
          headers: { "x-admin-password": password },
        }
      );
      if (res.ok) {
        if (editingSlugNotice === post.slug) {
          handleResetEditor();
        }
        await fetchPosts(password);
      }
    } finally {
      setBusyPostId(null);
    }
  }

  async function handleDeleteMessage(id: string) {
    if (!window.confirm("이 문의를 삭제하시겠습니까?")) return;
    const res = await fetch(`/api/contact?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { "x-admin-password": password },
    });
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }
  }

  async function runAutoReview(override?: {
    targetSite?: "site2_main" | "site1_blogger";
    keyword?: string;
    title?: string;
    slug?: string;
    excerpt?: string;
    category?: string;
    contentHtml?: string;
    verifiedSimulation?: string;
    handsOnNotes?: string;
  }) {
    const nextTitle = override?.title ?? title;
    const nextHtml = override?.contentHtml ?? contentHtml;
    if (!nextTitle || !nextHtml) return;

    setLoadingReview(true);
    setReviewError(null);
    try {
      const res = await fetch("/api/admin/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": password,
        },
        body: JSON.stringify({
          targetSite: override?.targetSite ?? targetSite,
          keyword: override?.keyword ?? keyword,
          title: nextTitle,
          slug: override?.slug ?? slug,
          excerpt: override?.excerpt ?? excerpt,
          category: override?.category ?? category,
          contentHtml: nextHtml,
          verifiedSimulation: override?.verifiedSimulation ?? verifiedSim,
          handsOnNotes: override?.handsOnNotes ?? handsOnNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewError(data.error || "자동 검수에 실패했습니다.");
        return;
      }
      setReviewReport(data.report as ReviewReport);
    } catch {
      setReviewError("자동 검수 중 네트워크 오류가 발생했습니다.");
    } finally {
      setLoadingReview(false);
    }
  }

  async function handleGenerateDraft() {
    setFeedback(null);
    setEditingSlugNotice(null);
    setReviewReport(null);
    setReviewError(null);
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
      const genTitle = d.title || "";
      const genSlug = d.slug || "";
      const genExcerpt = d.excerpt || "";
      const genCategory = d.category || "";
      const genHtml = d.contentHtml || "";
      const genSim = d.verifiedSimulation || "";

      setTitle(genTitle);
      setSlug(genSlug);
      setExcerpt(genExcerpt);
      setCategory(genCategory);
      setTagsText((d.tags || []).join(", "));
      setContentHtml(genHtml);
      setVerifiedSim(genSim);
      setKoreanSummary(Array.isArray(d.koreanSummary) ? d.koreanSummary : []);
      setEditorTab("preview");
      setFeedback({
        type: "ok",
        msg:
          data.mode === "demo"
            ? "데모 초안이 생성되었습니다. .env.local에 GEMINI_API_KEY를 넣으면 실제 AI 초안이 생성됩니다."
            : "AI 초안 생성 완료! 지금 독립 AI 편집장이 오류·분량·SEO를 자동 검수하고 있습니다...",
      });
      setLoadingGen(false);

      // Automatically trigger independent Editor-in-Chief QA review right after draft creation
      await runAutoReview({
        targetSite,
        keyword,
        title: genTitle,
        slug: genSlug,
        excerpt: genExcerpt,
        category: genCategory,
        contentHtml: genHtml,
        verifiedSimulation: genSim,
        handsOnNotes,
      });
      return;
    } catch {
      setFeedback({ type: "err", msg: "Network error while generating draft." });
    } finally {
      setLoadingGen(false);
    }
  }

  async function handlePolishDraft(customInstruction?: string) {
    if (!title || !contentHtml) return;
    setFeedback(null);
    setLoadingPolish(true);
    try {
      const instructionToUse =
        typeof customInstruction === "string" && customInstruction.trim()
          ? customInstruction.trim()
          : polishInstruction;
      const res = await fetch("/api/admin/polish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": password,
        },
        body: JSON.stringify({
          targetSite,
          title,
          excerpt,
          contentHtml,
          koreanInstruction: instructionToUse,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", msg: data.error || "AI 수정 실패" });
        return;
      }
      const nextTitle = data.polished.title || title;
      const nextExcerpt = data.polished.excerpt || excerpt;
      const nextHtml = data.polished.contentHtml || contentHtml;

      setTitle(nextTitle);
      setExcerpt(nextExcerpt);
      setContentHtml(nextHtml);
      setKoreanSummary(data.polished.koreanSummary || []);
      setPolishInstruction("");
      setFeedback({
        type: "ok",
        msg: "AI 자동 수정 완료! 수정된 글로 편집장 재검수를 바로 진행합니다...",
      });
      setLoadingPolish(false);

      await runAutoReview({
        targetSite,
        keyword,
        title: nextTitle,
        slug,
        excerpt: nextExcerpt,
        category,
        contentHtml: nextHtml,
        verifiedSimulation: verifiedSim,
        handsOnNotes,
      });
      return;
    } catch {
      setFeedback({ type: "err", msg: "네트워크 오류가 발생했습니다." });
    } finally {
      setLoadingPolish(false);
    }
  }

  async function handlePublish(publishStatus: "draft" | "scheduled" | "published") {
    setFeedback(null);
    if (
      publishStatus !== "draft" &&
      reviewReport?.verdict === "fail" &&
      !window.confirm(
        `AI 편집장 자동 검수에서 치명적 오류가 발견되었습니다 (${reviewReport.score}점).\n[✨ 지적 사항 AI 자동 수정]을 먼저 실행하는 것을 권장합니다.\n그래도 이대로 발행하시겠습니까?`
      )
    ) {
      return;
    }
    if (publishStatus === "scheduled" && !scheduledLocal) {
      setFeedback({ type: "err", msg: "예약 발행 날짜와 시간을 선택해 주세요." });
      return;
    }
    setLoadingPub(true);
    try {
      const scheduledIso =
        publishStatus === "scheduled" ? new Date(scheduledLocal).toISOString() : undefined;
      const res = await fetch("/api/admin/publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": password,
        },
        body: JSON.stringify({
          targetSite,
          status: publishStatus,
          scheduledAt: scheduledIso,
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
          readingTime: getContentLengthStats(contentHtml, targetSite).readingTime,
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
            : publishStatus === "scheduled"
              ? `예약 발행 등록 완료! (${scheduledLocal.replace("T", " ")}에 자동 공개됩니다)`
              : "임시저장(Draft) 완료!",
        linkUrl: publishStatus === "published" && urlInfo ? urlInfo : undefined,
      });
      await fetchPosts(password);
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
            yuho75.blogspot.com + CreatorToolDeck.com 통합 AI 반자동 발행 스튜디오.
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

  const isPostFutureScheduled = (p: StoredPost) =>
    p.status === "scheduled" && new Date(p.published_at).getTime() > Date.now();
  const isPostLive = (p: StoredPost) =>
    p.status === "published" || (p.status === "scheduled" && !isPostFutureScheduled(p));

  const countStatuses = (list: StoredPost[]) => ({
    all: list.length,
    published: list.filter(isPostLive).length,
    scheduled: list.filter(isPostFutureScheduled).length,
    draft: list.filter((p) => p.status === "draft").length,
  });

  const site1Counts = countStatuses(posts.filter((p) => p.target_site === "site1_blogger"));
  const site2Counts = countStatuses(posts.filter((p) => p.target_site === "site2_main"));
  const scopedPosts =
    siteFilter === "all" ? posts : posts.filter((p) => p.target_site === siteFilter);
  const statusCounts = countStatuses(scopedPosts);

  const filteredPosts = posts
    .filter((p) => (siteFilter === "all" ? true : p.target_site === siteFilter))
    .filter((p) => {
      if (statusFilter === "all") return true;
      if (statusFilter === "scheduled") return isPostFutureScheduled(p);
      if (statusFilter === "published") return isPostLive(p);
      return p.status === "draft";
    })
    .filter((p) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q)
      );
    })
    .slice()
    .sort((a, b) => {
      if (sortBy === "updated_desc") {
        return new Date(b.updated_at || b.published_at).getTime() - new Date(a.updated_at || a.published_at).getTime();
      }
      const diff = new Date(a.published_at).getTime() - new Date(b.published_at).getTime();
      return sortBy === "pub_asc" ? diff : -diff;
    });

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedPosts = filteredPosts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const lengthStats = getContentLengthStats(contentHtml, targetSite);

  return (
    <div className="space-y-8">
      {/* Integration Health Bar */}
      {status ? (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              연동 상태 체크리스트 (.env.local / Vercel 환경변수)
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              {(
                [
                  ["Supabase DB", status.supabase],
                  ["Gemini API", status.gemini],
                  ["Blogger API v3 (yuho75.blogspot.com)", status.blogger],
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

          <button
            type="button"
            onClick={handleLockAndExit}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 sm:self-center"
          >
            <LogOut className="h-3.5 w-3.5" />
            잠그고 나가기
          </button>
        </div>
      ) : null}

      {/* Step 1 & 2: Generator + Editor */}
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
              CreatorToolDeck.com
              <span className="mt-0.5 block text-[10px] font-normal opacity-75">
                Supabase DB · 영어 도구 허브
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
              yuho75.blogspot.com
              <span className="mt-0.5 block text-[10px] font-normal opacity-75">
                Blogger API v3 · 한국어 블로그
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
                  : "예: ChatGPT 유료 플러스 vs 무료 실제 차이 (결제할 가치 있을까?)"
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
                <optgroup label="핵심 대표 도구 (6)">
                  {mvpTools.map((t) => (
                    <option key={t.slug} value={t.slug}>
                      {t.shortName} ({t.category})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="플랫폼 전용 계산기 (21)">
                  {pseoTools.map((t) => (
                    <option key={t.slug} value={t.slug}>
                      {t.shortName} ({t.badge})
                    </option>
                  ))}
                </optgroup>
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

        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">
              2. 3분 검수 &amp; 원클릭 발행
              {editingSlugNotice ? (
                <span className="ml-2 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                  수정 모드
                </span>
              ) : null}
            </h2>
            <button
              type="button"
              onClick={handleResetEditor}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              새 글(초기화)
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
                  className="mt-1 inline-block font-bold text-indigo-700 underline"
                >
                  발행된 글 바로 보러가기 ({feedback.linkUrl}) &rarr;
                </a>
              ) : null}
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

          {/* Independent AI Editor-in-Chief Auto-Review Panel */}
          {loadingReview || reviewReport || reviewError || (title && contentHtml) ? (
            <div
              className={`rounded-2xl border p-4 text-xs ${
                loadingReview
                  ? "border-indigo-200 bg-indigo-50/50"
                  : reviewReport?.verdict === "pass"
                    ? "border-emerald-300 bg-emerald-50/60"
                    : reviewReport?.verdict === "warn"
                      ? "border-amber-300 bg-amber-50/60"
                      : reviewReport?.verdict === "fail"
                        ? "border-rose-300 bg-rose-50/70"
                        : "border-slate-200 bg-slate-50"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {reviewReport?.verdict === "fail" ? (
                    <AlertTriangle className="h-4 w-4 text-rose-600" />
                  ) : (
                    <ShieldCheck
                      className={`h-4 w-4 ${
                        reviewReport?.verdict === "pass"
                          ? "text-emerald-600"
                          : reviewReport?.verdict === "warn"
                            ? "text-amber-600"
                            : "text-indigo-600"
                      }`}
                    />
                  )}
                  <span className="font-extrabold text-slate-900">
                    🛡️ AI 편집장 자동 검수 성적표
                  </span>
                  {reviewReport ? (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        reviewReport.verdict === "pass"
                          ? "bg-emerald-600 text-white"
                          : reviewReport.verdict === "warn"
                            ? "bg-amber-500 text-white"
                            : "bg-rose-600 text-white"
                      }`}
                    >
                      {reviewReport.score}점 &middot; {reviewReport.verdictLabel}
                    </span>
                  ) : null}
                </div>

                <button
                  type="button"
                  disabled={loadingReview || loadingPolish || !title || !contentHtml}
                  onClick={() => runAutoReview()}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <RefreshCw className={`h-3 w-3 ${loadingReview ? "animate-spin" : ""}`} />
                  {loadingReview ? "검수 중..." : reviewReport ? "다시 검수" : "지금 검수하기"}
                </button>
              </div>

              {loadingReview ? (
                <p className="mt-2.5 text-xs font-medium text-indigo-800">
                  ⏳ 독립 AI 편집장이 수치 오류·분량·SEO·내부링크·가독성을 깐깐하게 점검하고 있습니다... (약 4~6초)
                </p>
              ) : reviewError ? (
                <p className="mt-2 text-xs font-semibold text-rose-700">{reviewError}</p>
              ) : reviewReport ? (
                <div className="mt-3 space-y-3">
                  <p className="font-semibold leading-5 text-slate-800">
                    {reviewReport.verdictSummary}
                  </p>

                  {/* Deterministic Mechanical Checks */}
                  <div className="flex flex-wrap gap-1.5">
                    {reviewReport.codeChecks.map((chk) => (
                      <span
                        key={chk.id}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold ring-1 ${
                          chk.status === "pass"
                            ? "bg-white text-emerald-800 ring-emerald-200"
                            : chk.status === "warn"
                              ? "bg-white text-amber-800 ring-amber-200"
                              : "bg-white text-rose-800 ring-rose-300"
                        }`}
                      >
                        {chk.status === "pass" ? "✅" : chk.status === "warn" ? "⚠️" : "❌"}{" "}
                        {chk.label}: <span className="font-normal">{chk.detail}</span>
                      </span>
                    ))}
                  </div>

                  {/* Critical Issues */}
                  {reviewReport.criticalIssues.length > 0 ? (
                    <div className="rounded-xl border border-rose-200 bg-white p-3">
                      <p className="font-bold text-rose-700">❌ 치명적 오류 (발행 전 필수 수정)</p>
                      <ul className="mt-1.5 space-y-1.5 text-slate-700">
                        {reviewReport.criticalIssues.map((item, idx) => (
                          <li key={idx} className="leading-5">
                            <strong className="text-rose-800">{item.title}:</strong> {item.detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {/* Warnings */}
                  {reviewReport.warnings.length > 0 ? (
                    <div className="rounded-xl border border-amber-200 bg-white p-3">
                      <p className="font-bold text-amber-800">⚠️ 개선 권장 사항</p>
                      <ul className="mt-1.5 space-y-1 text-slate-700">
                        {reviewReport.warnings.map((item, idx) => (
                          <li key={idx} className="leading-5">
                            <strong className="text-amber-900">{item.title}:</strong> {item.detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {/* Strengths */}
                  {reviewReport.strengths.length > 0 ? (
                    <div className="rounded-xl border border-emerald-200/80 bg-white/90 p-3">
                      <p className="font-bold text-emerald-800">✅ 잘 작성된 점</p>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
                        {reviewReport.strengths.map((s, idx) => (
                          <li key={idx} className="leading-5">{s}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {/* 1-Click Auto-Fix & Re-Review Button */}
                  {(reviewReport.criticalIssues.length > 0 ||
                    reviewReport.warnings.length > 0 ||
                    reviewReport.score < 85) &&
                  reviewReport.autoFixPrompt ? (
                    <button
                      type="button"
                      disabled={loadingPolish || loadingReview}
                      onClick={() => handlePolishDraft(reviewReport.autoFixPrompt)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {loadingPolish
                        ? "지적된 오류 AI 자동 수정 중..."
                        : "✨ 지적 사항 AI로 한 번에 자동 수정 후 재검수하기"}
                    </button>
                  ) : null}
                </div>
              ) : (
                <p className="mt-1.5 text-[11px] text-slate-600">
                  불러온 글의 오류·분량·SEO를 확인하려면 오른쪽 <strong>[지금 검수하기]</strong>를 눌러주세요.
                </p>
              )}
            </div>
          ) : null}

          {koreanSummary.length > 0 ? (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs text-indigo-950">
              <p className="font-bold text-indigo-800">🇰🇷 한국어 30초 자동 검수 리포트</p>
              <ul className="mt-2 list-disc space-y-1 pl-4 leading-5">
                {koreanSummary.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
          ) : null}

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <label className="text-xs font-semibold text-slate-700">
                  본문 확인 ({editorTab === "preview" ? "실제 화면 미리보기" : "HTML 코드 직접 수정"})
                </label>
                {lengthStats.level !== "empty" ? (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      lengthStats.level === "optimal"
                        ? "bg-emerald-100 text-emerald-800"
                        : lengthStats.level === "good"
                          ? "bg-indigo-100 text-indigo-800"
                          : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {lengthStats.countLabel} &middot; {lengthStats.badge}
                  </span>
                ) : null}
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setEditorTab("preview")}
                  className={`rounded-md px-2.5 py-1 ${
                    editorTab === "preview" ? "bg-white text-indigo-700 shadow-xs" : "text-slate-600"
                  }`}
                >
                  화면 미리보기
                </button>
                <button
                  type="button"
                  onClick={() => setEditorTab("html")}
                  className={`rounded-md px-2.5 py-1 ${
                    editorTab === "html" ? "bg-white text-indigo-700 shadow-xs" : "text-slate-600"
                  }`}
                >
                  HTML 코드
                </button>
              </div>
            </div>

            {editorTab === "preview" ? (
              <div
                className="mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-xs leading-6 text-slate-800 [&_h2]:mt-4 [&_h2]:text-sm [&_h2]:font-bold [&_h2]:text-slate-900 [&_h3]:mt-3 [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_table]:my-3 [&_table]:w-full [&_table]:border [&_table]:border-slate-200 [&_thead]:bg-slate-100 [&_th]:px-2.5 [&_th]:py-1.5 [&_th]:text-left [&_td]:border-t [&_td]:border-slate-200 [&_td]:px-2.5 [&_td]:py-1.5"
                dangerouslySetInnerHTML={{
                  __html:
                    contentHtml ||
                    "<p class='text-slate-400'>왼쪽에서 [AI SEO 초안 자동 생성]을 누르면 여기에 실제 글 미리보기가 표시됩니다.</p>",
                }}
              />
            ) : (
              <textarea
                rows={11}
                value={contentHtml}
                onChange={(e) => setContentHtml(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 p-3 font-mono text-xs leading-5"
              />
            )}
          </div>

          {/* 1-Click Korean Instruction AI Editor Polish */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <label className="text-[11px] font-bold text-slate-700">
              영어 직접 수정이 어렵다면? → 한국어로 수정 지시 (비워두고 누르면 자동 원어민 교정·수치 검증)
            </label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={polishInstruction}
                onChange={(e) => setPolishInstruction(e.target.value)}
                placeholder="예: 제목이랑 표 숫자 일치시켜줘 / 실전 팁 2개 더 추가해줘 (빈칸=자동 교정)"
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <button
                type="button"
                disabled={loadingPolish || loadingReview || !contentHtml}
                onClick={() => handlePolishDraft()}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {loadingPolish ? "교정 중..." : "AI 편집장 1클릭 교정"}
              </button>
            </div>
          </div>

          {/* Scheduled Publish Picker */}
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-950">
                <CalendarClock className="h-4 w-4 text-indigo-600" />
                예약 발행 일시 설정 (선택)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: "내일 09시", days: 1 },
                  { label: "2일 뒤 09시", days: 2 },
                  { label: "3일 뒤 09시", days: 3 },
                  { label: "5일 뒤 09시", days: 5 },
                ].map((preset) => (
                  <button
                    key={preset.days}
                    type="button"
                    onClick={() => setScheduledLocal(getPresetLocalDatetime(preset.days, 9))}
                    className="rounded-md border border-indigo-200 bg-white px-2 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
              <input
                type="datetime-local"
                value={scheduledLocal}
                onChange={(e) => setScheduledLocal(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
              />
              <button
                type="button"
                disabled={loadingPub || !title || !contentHtml}
                onClick={() => handlePublish("scheduled")}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
              >
                <CalendarClock className="h-3.5 w-3.5" />
                {loadingPub ? "처리 중..." : "이 시간으로 예약 발행"}
              </button>
            </div>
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
                : editingSlugNotice
                  ? "수정 내용 즉시 발행"
                  : targetSite === "site2_main"
                    ? "CreatorToolDeck.com 즉시 발행"
                    : "yuho75.blogspot.com 즉시 발행"}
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

      {/* Step 3: Stored Posts Management Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        {/* Clean Header Row */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              3. 누적 글 목록 관리함 ({filteredPosts.length}편)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              발행·예약·임시저장 글을 상태별로 확인하고 수정·삭제합니다.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchPosts(password)}
            disabled={loadingPosts}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingPosts ? "animate-spin" : ""}`} />
            새로고침
          </button>
        </div>

        {/* Per-Site Status Summary Cards */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(
            [
              {
                key: "site2_main" as const,
                name: "CreatorToolDeck.com",
                badgeClass: "bg-indigo-50 text-indigo-700 ring-indigo-200",
                activeRing: "border-indigo-400 bg-indigo-50/40",
                counts: site2Counts,
              },
              {
                key: "site1_blogger" as const,
                name: "yuho75.blogspot.com",
                badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-200",
                activeRing: "border-emerald-400 bg-emerald-50/40",
                counts: site1Counts,
              },
            ] as const
          ).map((site) => {
            const isSelected = siteFilter === site.key;
            return (
              <div
                key={site.key}
                className={`rounded-xl border p-3.5 transition ${
                  isSelected
                    ? site.activeRing
                    : "border-slate-200/90 bg-slate-50/60 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSiteFilter(isSelected ? "all" : site.key);
                      setStatusFilter("all");
                      setCurrentPage(1);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 hover:underline"
                  >
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-bold ring-1 ${site.badgeClass}`}
                    >
                      {site.name}
                    </span>
                  </button>
                  <span className="text-[11px] font-semibold text-slate-500">
                    전체 <strong className="text-slate-900">{site.counts.all}</strong>
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                  {(
                    [
                      ["all", "전체", site.counts.all, "text-slate-800"],
                      ["published", "발행됨", site.counts.published, "text-emerald-700"],
                      ["scheduled", "예약됨", site.counts.scheduled, "text-indigo-700"],
                      ["draft", "임시저장", site.counts.draft, "text-amber-700"],
                    ] as const
                  ).map(([sKey, sLabel, sVal, colorCls]) => {
                    const isCellActive = siteFilter === site.key && statusFilter === sKey;
                    return (
                      <button
                        key={sKey}
                        type="button"
                        onClick={() => {
                          setSiteFilter(site.key);
                          setStatusFilter(sKey);
                          setCurrentPage(1);
                        }}
                        className={`rounded-lg border px-2 py-1.5 text-center transition ${
                          isCellActive
                            ? "border-slate-900 bg-white shadow-xs"
                            : "border-slate-200/80 bg-white/80 hover:border-slate-300 hover:bg-white"
                        }`}
                      >
                        <div className="text-[10px] font-medium text-slate-500">{sLabel}</div>
                        <div className={`mt-0.5 text-sm font-extrabold ${colorCls}`}>{sVal}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Clean Single-Strip Toolbar */}
        <div className="mt-3 flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50 p-2.5 lg:flex-row lg:items-center">
          <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-200/60 p-1">
            {(
              [
                ["all", "전체", statusCounts.all],
                ["published", "발행됨", statusCounts.published],
                ["scheduled", "예약됨", statusCounts.scheduled],
                ["draft", "임시저장", statusCounts.draft],
              ] as const
            ).map(([key, label, cnt]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setStatusFilter(key);
                  setCurrentPage(1);
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  statusFilter === key
                    ? "bg-white text-indigo-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {label} <span className="ml-0.5 text-[10px] opacity-75">{cnt}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="제목·카테고리 검색..."
              className="w-40 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:w-48"
            />
            <select
              value={siteFilter}
              onChange={(e) => {
                setSiteFilter(e.target.value as "all" | "site2_main" | "site1_blogger");
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
            >
              <option value="all">전체 사이트</option>
              <option value="site2_main">CreatorToolDeck.com</option>
              <option value="site1_blogger">yuho75.blogspot.com</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as "pub_desc" | "pub_asc" | "updated_desc");
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
            >
              <option value="pub_desc">발행·예약 최신순</option>
              <option value="pub_asc">발행·예약 빠른순</option>
              <option value="updated_desc">최근 수정순</option>
            </select>
          </div>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500">
            {loadingPosts
              ? "글 목록을 불러오는 중..."
              : "아직 저장된 글이 없습니다. 위에서 첫 AI 글을 생성해 발행해 보세요!"}
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">상태 / 사이트</th>
                  <th className="px-4 py-3">제목 &amp; 슬러그</th>
                  <th className="px-4 py-3">카테고리</th>
                  <th className="px-4 py-3">발행/예약 일시</th>
                  <th className="px-4 py-3 text-right">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedPosts.map((post) => {
                  const isBusy = busyPostId === post.id;
                  const isFutureScheduled = isPostFutureScheduled(post);
                  const isLive = isPostLive(post);

                  return (
                    <tr key={post.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          <span
                            className={`inline-flex w-fit rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isFutureScheduled
                                ? "bg-indigo-100 text-indigo-800"
                                : isLive
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {isFutureScheduled
                              ? `예약 (${formatKstShort(post.published_at)})`
                              : isLive
                                ? "발행됨"
                                : "임시저장"}
                          </span>
                          <span className="text-[10px] font-medium text-slate-500">
                            {post.target_site === "site2_main"
                              ? "CreatorToolDeck.com"
                              : "yuho75.blogspot.com"}
                          </span>
                        </div>
                      </td>
                      <td className="max-w-sm px-4 py-3">
                        <div className="font-bold text-slate-900 line-clamp-1">{post.title}</div>
                        <div className="mt-0.5 font-mono text-[10px] text-slate-500 line-clamp-1">
                          /{post.slug}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                        {post.category}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-slate-500">
                        {formatKstShort(post.published_at || post.updated_at)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleLoadPostIntoEditor(post)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Pencil className="h-3 w-3" />
                            수정
                          </button>

                          {post.target_site === "site2_main" ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleTogglePostStatus(post)}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              {isLive ? "비공개" : "즉시발행"}
                            </button>
                          ) : null}

                          {post.target_site === "site2_main" && isLive ? (
                            <a
                              href={`/blog/${post.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 font-semibold text-indigo-700 hover:bg-indigo-100"
                            >
                              <ExternalLink className="h-3 w-3" />
                              보기
                            </a>
                          ) : null}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDeletePost(post)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3 w-3" />
                            삭제
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {filteredPosts.length > PAGE_SIZE ? (
          <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600 sm:flex-row">
            <span>
              {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filteredPosts.length)} / 총 {filteredPosts.length}편
            </span>
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage(1)}
                title="맨 처음"
                className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                &laquo;
              </button>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                이전
              </button>
              {(() => {
                const start = Math.max(1, Math.min(safePage - 2, totalPages - 4));
                const end = Math.min(totalPages, start + 4);
                return Array.from({ length: end - start + 1 }, (_, i) => start + i).map(
                  (pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`min-w-8 rounded-lg px-2.5 py-1.5 font-semibold ${
                        pageNum === safePage
                          ? "bg-indigo-600 text-white"
                          : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {pageNum}
                    </button>
                  )
                );
              })()}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                다음
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage(totalPages)}
                title="맨 뒤로"
                className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                &raquo;
              </button>
            </div>
          </div>
        ) : null}
      </section>

      {/* Step 4: Contact Form Inbox */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              4. 수신된 문의함 ({messages.length}건)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              /contact 문의 폼을 통해 접수된 메시지입니다. (본인 개인 이메일은 외부에 전혀 노출되지 않습니다.)
            </p>
          </div>
        </div>

        {missingContactTable ? (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            Supabase SQL Editor에서 <code>contact_messages</code> 테이블을 아직 생성하지 않았습니다. 안내드린 SQL 8줄을 실행하시면 바로 활성화됩니다.
          </div>
        ) : messages.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500">
            아직 접수된 문의가 없습니다.
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200">
            {messages.map((m) => (
              <div key={m.id} className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-start">
                <div className="space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">
                      {m.topic}
                    </span>
                    <span className="font-bold text-slate-900">{m.name}</span>
                    <span className="text-slate-500">({m.email})</span>
                    <span className="text-slate-400">&middot; {formatKstShort(m.created_at)}</span>
                  </div>
                  <p className="whitespace-pre-wrap leading-5 text-slate-700">{m.message}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteMessage(m.id)}
                  className="inline-flex shrink-0 items-center gap-1 self-start rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3 w-3" />
                  삭제
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
