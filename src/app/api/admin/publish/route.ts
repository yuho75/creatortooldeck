import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { getSupabaseServerClient } from "@/lib/supabase";

interface PublishPayload {
  targetSite: "site2_main" | "site1_blogger";
  status: "draft" | "scheduled" | "published";
  scheduledAt?: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  tags: string[];
  relatedToolSlug?: string;
  contentHtml: string;
  coverImageUrl?: string;
  readingTime?: string;
}

async function publishToBloggerApi(payload: PublishPayload): Promise<{ id: string; url: string }> {
  const blogId = process.env.BLOGGER_BLOG_ID;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;

  if (!blogId || !clientId || !clientSecret || !refreshToken) {
    throw new Error(
      "Google Blogger API credentials (BLOGGER_BLOG_ID, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN) are missing in .env.local."
    );
  }

  // 1. Exchange refresh token for short-lived OAuth access token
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

  // 2. Publish, Schedule (2-step official Blogger API v3 flow), or create Draft
  const isScheduled = payload.status === "scheduled" && Boolean(payload.scheduledAt);
  const createAsDraft = payload.status === "draft" || isScheduled;
  const bloggerBody: Record<string, unknown> = {
    kind: "blogger#post",
    title: payload.title,
    content: payload.contentHtml,
    labels: payload.tags.length > 0 ? payload.tags : [payload.category],
  };

  const postRes = await fetch(
    `https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(blogId)}/posts?isDraft=${createAsDraft}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(bloggerBody),
    }
  );

  if (!postRes.ok) {
    const errText = await postRes.text();
    throw new Error(`Blogger API publish failed (${postRes.status}): ${errText.slice(0, 250)}`);
  }

  const created = (await postRes.json()) as { id: string; url?: string };

  if (isScheduled && payload.scheduledAt) {
    const publishDateIso = new Date(payload.scheduledAt).toISOString();
    const schedRes = await fetch(
      `https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(blogId)}/posts/${encodeURIComponent(created.id)}/publish?publishDate=${encodeURIComponent(publishDateIso)}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      }
    );
    if (!schedRes.ok) {
      const errText = await schedRes.text();
      throw new Error(
        `Blogger API schedule failed (${schedRes.status}): ${errText.slice(0, 250)}`
      );
    }
    const scheduled = (await schedRes.json()) as { id: string; url?: string };
    return { id: scheduled.id || created.id, url: scheduled.url || created.url || "" };
  }

  return { id: created.id, url: created.url || "" };
}

export async function POST(req: NextRequest) {
  const auth = verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: 401 });
  }

  const payload = (await req.json()) as PublishPayload;
  if (!payload.title || !payload.contentHtml) {
    return NextResponse.json({ error: "Title and HTML content are required." }, { status: 400 });
  }

  if (payload.status === "scheduled") {
    const parsedDate = payload.scheduledAt ? new Date(payload.scheduledAt) : null;
    if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json(
        { error: "예약 발행 날짜와 시간을 올바르게 선택해 주세요." },
        { status: 400 }
      );
    }
  }

  let bloggerResult: { id: string; url: string } | null = null;
  const effectivePublishedAt =
    payload.status === "scheduled" && payload.scheduledAt
      ? new Date(payload.scheduledAt).toISOString()
      : new Date().toISOString();

  try {
    if (payload.targetSite === "site1_blogger") {
      bloggerResult = await publishToBloggerApi(payload);
    }

    const supabase = getSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.from("blog_posts").upsert(
        {
          target_site: payload.targetSite,
          slug: payload.slug || `post-${Date.now()}`,
          title: payload.title,
          excerpt: payload.excerpt || "",
          category: payload.category || "Guides",
          tags: payload.tags || [],
          related_tool_slug: payload.relatedToolSlug || null,
          content_html: payload.contentHtml,
          cover_image_url: payload.coverImageUrl || null,
          reading_time: payload.readingTime || "6 min read",
          status: payload.status,
          blogger_post_id: bloggerResult?.id || null,
          published_at: effectivePublishedAt,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "slug" }
      );

      if (error) {
        const host = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "(empty)";
        return NextResponse.json(
          { error: `Supabase error (${host}): ${error.message}` },
          { status: 500 }
        );
      }
      if (payload.targetSite === "site2_main") {
        revalidatePath("/");
        revalidatePath("/blog");
        revalidatePath(`/blog/${payload.slug}`);
      }
    } else if (payload.targetSite === "site2_main") {
      return NextResponse.json(
        {
          error:
            "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.local and run supabase/schema.sql.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      targetSite: payload.targetSite,
      status: payload.status,
      bloggerUrl: bloggerResult?.url || null,
      site2Url: payload.targetSite === "site2_main" ? `/blog/${payload.slug}` : null,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Publish failed." },
      { status: 500 }
    );
  }
}
