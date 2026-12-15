import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { siteConfig } from "@/config/site";
import { getSupabaseServerClient } from "@/lib/supabase";

interface BloggerPostItem {
  id: string;
  title: string;
  content?: string;
  labels?: string[];
  status?: "LIVE" | "SCHEDULED" | "DRAFT";
  published?: string;
  url?: string;
}

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildCoverFigureHtml(title: string, category: string): string {
  const coverUrl = `${siteConfig.url}/api/kr-cover?title=${encodeURIComponent(
    title
  )}&category=${encodeURIComponent(category)}&v=3`;
  return `<figure style="margin:0 0 24px 0;"><img src="${escapeHtmlAttr(
    coverUrl
  )}" alt="${escapeHtmlAttr(
    title
  )}" width="1200" height="630" style="width:100%;height:auto;border-radius:16px;display:block;border:1px solid #f2f4f6;" /></figure>`;
}

async function getGoogleAccessToken(): Promise<string> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("Google Blogger OAuth credentials are missing in environment variables.");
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

  const tokenData = (await tokenRes.json()) as { access_token: string };
  return tokenData.access_token;
}

async function fetchAllActiveBloggerPosts(
  blogId: string,
  accessToken: string
): Promise<BloggerPostItem[]> {
  const all: BloggerPostItem[] = [];
  let pageToken: string | undefined;

  do {
    const url = new URL(
      `https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(blogId)}/posts`
    );
    url.searchParams.append("status", "live");
    url.searchParams.append("status", "scheduled");
    url.searchParams.set("maxResults", "50");
    url.searchParams.set("fetchBodies", "true");
    if (pageToken) url.searchParams.set("pageToken", pageToken);

    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Failed to fetch Blogger posts (${res.status}): ${errText.slice(0, 250)}`);
    }

    const data = (await res.json()) as {
      items?: BloggerPostItem[];
      nextPageToken?: string;
    };

    if (Array.isArray(data.items)) {
      all.push(...data.items);
    }
    pageToken = data.nextPageToken;
  } while (pageToken);

  return all;
}

export async function POST(req: NextRequest) {
  const auth = verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: 401 });
  }

  const blogId = process.env.BLOGGER_BLOG_ID;
  if (!blogId) {
    return NextResponse.json({ error: "BLOGGER_BLOG_ID is missing." }, { status: 400 });
  }

  try {
    const accessToken = await getGoogleAccessToken();
    const posts = await fetchAllActiveBloggerPosts(blogId, accessToken);
    const supabase = getSupabaseServerClient();

    let updated = 0;
    let skipped = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const post of posts) {
      const originalContent = post.content || "";
      const category = (post.labels && post.labels[0]) || "실전 가이드";
      const freshCover = buildCoverFigureHtml(post.title, category);

      // Skip if already using the latest v=3 Toss Tech graphic cover
      if (originalContent.includes("/api/kr-cover?") && originalContent.includes("v=3")) {
        skipped += 1;
        continue;
      }

      let nextContent: string;
      if (originalContent.includes("/api/kr-cover")) {
        // Replace existing kr-cover figure (or img) cleanly so there are never duplicate thumbnails
        if (/<figure[^>]*>[\s\S]*?\/api\/kr-cover[\s\S]*?<\/figure>/i.test(originalContent)) {
          nextContent = originalContent.replace(
            /<figure[^>]*>[\s\S]*?\/api\/kr-cover[\s\S]*?<\/figure>/i,
            freshCover
          );
        } else {
          nextContent = originalContent.replace(
            /\/api\/kr-cover\?[^"'\s>]+/gi,
            (m) => {
              const cleaned = m.replace(/(&amp;|&)?v=\d+/gi, "");
              return `${cleaned}&amp;v=3`;
            }
          );
        }
      } else {
        nextContent = `${freshCover}\n\n${originalContent}`;
      }

      // PATCH only { content } so published/scheduled dates remain intact
      const patchRes = await fetch(
        `https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(
          blogId
        )}/posts/${encodeURIComponent(post.id)}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ content: nextContent }),
        }
      );

      if (!patchRes.ok) {
        failed += 1;
        const errText = await patchRes.text();
        errors.push(`${post.title.slice(0, 24)}: ${errText.slice(0, 120)}`);
        continue;
      }

      const patched = (await patchRes.json()) as BloggerPostItem;

      // Safety net: if a SCHEDULED post ever dropped schedule status on PATCH, re-schedule it immediately
      if (post.status === "SCHEDULED" && post.published && patched.status !== "SCHEDULED") {
        await fetch(
          `https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(
            blogId
          )}/posts/${encodeURIComponent(post.id)}/publish?publishDate=${encodeURIComponent(
            post.published
          )}`,
          {
            method: "POST",
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );
      }

      // Keep Supabase copy synced if present
      if (supabase) {
        await supabase
          .from("blog_posts")
          .update({ content_html: nextContent, updated_at: new Date().toISOString() })
          .eq("blogger_post_id", post.id);
      }

      updated += 1;
    }

    return NextResponse.json({
      ok: true,
      total: posts.length,
      updated,
      skipped,
      failed,
      errors: errors.slice(0, 5),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Backfill failed." },
      { status: 500 }
    );
  }
}
