export interface LiveBloggerPost {
  id: string;
  title: string;
  labels: string[];
  url: string;
  relativePath: string;
  content?: string;
}

export function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function extractRelativePath(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.pathname || "/";
  } catch {
    return rawUrl.startsWith("/") ? rawUrl : "/";
  }
}

export function buildDirectCtaBox(opts: {
  badge?: string;
  label: string;
  relativePath: string;
}): string {
  const badge = escapeHtmlAttr(opts.badge || "함께 보면 돈·시간 아끼는 관련 가이드");
  const label = escapeHtmlAttr(opts.label);
  const href = escapeHtmlAttr(opts.relativePath);
  return [
    '<div style="margin:26px 0;padding:18px 20px;background:#f8fafc;border:1px solid #cbd5e1;border-left:4px solid #2563eb;border-radius:12px;">',
    `<p style="margin:0 0 10px 0;font-size:13px;font-weight:700;color:#2563eb;">📌 ${badge}</p>`,
    `<a href="${href}" style="display:block;text-align:center;background:#1e293b;color:#ffffff !important;text-decoration:none !important;font-weight:700;font-size:15px;padding:14px 18px;border-radius:10px;"><span style="color:#ffffff !important;">👉 ${label} &rarr;</span></a>`,
    "</div>",
  ].join("\n");
}

export async function getBloggerAccessToken(): Promise<string> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("Google Blogger OAuth credentials are missing.");
  }

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text();
    throw new Error(`Google OAuth token refresh failed: ${errText.slice(0, 200)}`);
  }

  const data = (await tokenRes.json()) as { access_token: string };
  return data.access_token;
}

export async function fetchLiveBloggerPosts(
  fetchBodies = false
): Promise<{ blogId: string; accessToken: string; posts: LiveBloggerPost[] }> {
  const blogId = process.env.BLOGGER_BLOG_ID;
  if (!blogId) {
    throw new Error("BLOGGER_BLOG_ID is missing.");
  }

  const accessToken = await getBloggerAccessToken();
  const posts: LiveBloggerPost[] = [];
  let pageToken: string | undefined;

  do {
    const url = new URL(
      `https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(blogId)}/posts`
    );
    url.searchParams.set("status", "live");
    url.searchParams.set("maxResults", "50");
    url.searchParams.set("fetchBodies", fetchBodies ? "true" : "false");
    if (pageToken) url.searchParams.set("pageToken", pageToken);

    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Blogger fetch failed (${res.status}): ${errText.slice(0, 200)}`);
    }

    const data = (await res.json()) as {
      items?: Array<{
        id: string;
        title?: string;
        labels?: string[];
        url?: string;
        content?: string;
      }>;
      nextPageToken?: string;
    };

    for (const item of data.items || []) {
      if (!item.url || !item.title) continue;
      posts.push({
        id: item.id,
        title: item.title,
        labels: Array.isArray(item.labels) ? item.labels : [],
        url: item.url,
        relativePath: extractRelativePath(item.url),
        content: item.content,
      });
    }
    pageToken = data.nextPageToken;
  } while (pageToken);

  return { blogId, accessToken, posts };
}

const TOPIC_CLUSTERS: Record<string, string[]> = {
  tax_finance: [
    "연말정산",
    "세액공제",
    "소득공제",
    "환급",
    "자동차세",
    "연납",
    "최저임금",
    "실업급여",
    "월세",
    "신용카드",
    "퇴사",
    "4대보험",
    "정부지원금",
    "절약",
    "구독",
    "알뜰폰",
    "종소세",
    "홈택스",
  ],
  web_dev_ai: [
    "vercel",
    "버셀",
    "supabase",
    "firebase",
    "클라우디너리",
    "cloudinary",
    "cloudflare",
    "next.js",
    "api",
    "애드센스",
    "가비아",
    "도메인",
    "gemini",
    "chatgpt",
    "챗gpt",
    "제미나이",
    "클로드",
    "노트북lm",
    "블로그",
    "자동화",
    "홈페이지",
  ],
};

function getClusterScore(titleA: string, labelsA: string[], titleB: string, labelsB: string[]): number {
  const a = `${titleA} ${labelsA.join(" ")}`.toLowerCase();
  const b = `${titleB} ${labelsB.join(" ")}`.toLowerCase();

  let score = 0;

  // Strong bonus for sharing the exact same topical cluster
  for (const words of Object.values(TOPIC_CLUSTERS)) {
    const aHits = words.filter((w) => a.includes(w));
    const bHits = words.filter((w) => b.includes(w));
    if (aHits.length > 0 && bHits.length > 0) {
      score += 10;
      // Extra bonus for direct keyword overlap (e.g., 연말정산 <-> 연말정산, Vercel <-> Vercel)
      for (const w of aHits) {
        if (bHits.includes(w)) score += 6;
      }
    }
  }

  // General word overlap from titles (tokens >= 2 chars)
  const aWords = new Set(a.replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length >= 2));
  const bWords = b.replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length >= 2);
  for (const w of bWords) {
    if (aWords.has(w)) score += 2;
  }

  return score;
}

export function pickBestCompanionPosts(
  current: Pick<LiveBloggerPost, "id" | "title" | "labels">,
  allLivePosts: LiveBloggerPost[],
  count = 2
): LiveBloggerPost[] {
  return allLivePosts
    .filter((p) => p.id !== current.id && p.title !== current.title)
    .map((p) => ({
      post: p,
      score: getClusterScore(current.title, current.labels, p.title, p.labels),
    }))
    .sort((x, y) => y.score - x.score)
    .slice(0, count)
    .map((x) => x.post);
}
