import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { getSupabaseServerClient } from "@/lib/supabase";
import {
  buildDirectCtaBox,
  fetchLiveBloggerPosts,
  pickBestCompanionPosts,
} from "@/lib/bloggerHelper";

const CTA_BOX_REGEX =
  /<div[^>]*border-left:\s*4px\s+solid\s+#2563eb[^>]*>[\s\S]*?<\/div>/gi;

export async function POST(req: NextRequest) {
  const auth = verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: 401 });
  }

  try {
    const { blogId, accessToken, posts: livePosts } = await fetchLiveBloggerPosts(true);
    const supabase = getSupabaseServerClient();

    let updated = 0;
    let skipped = 0;
    const report: Array<{ title: string; links: Array<{ label: string; path: string }> }> = [];

    for (const post of livePosts) {
      const originalContent = post.content || "";
      const ctaMatches = originalContent.match(CTA_BOX_REGEX);
      if (!ctaMatches || ctaMatches.length === 0) {
        skipped += 1;
        continue;
      }

      // Check if any CTA box still uses /search?q= or yuho75.blogspot.com
      const needsFix = ctaMatches.some(
        (block) => block.includes("/search?q=") || block.includes("yuho75")
      );
      if (!needsFix) {
        skipped += 1;
        continue;
      }

      const companions = pickBestCompanionPosts(post, livePosts, ctaMatches.length);
      if (companions.length === 0) {
        skipped += 1;
        continue;
      }

      let idx = 0;
      const linked: Array<{ label: string; path: string }> = [];
      const nextContent = originalContent.replace(CTA_BOX_REGEX, () => {
        const target = companions[idx];
        idx += 1;
        if (!target) return "";
        linked.push({ label: target.title, path: target.relativePath });
        return buildDirectCtaBox({
          badge: "함께 보면 돈·시간 아끼는 관련 가이드",
          label: target.title,
          relativePath: target.relativePath,
        });
      });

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
        const errText = await patchRes.text();
        throw new Error(`PATCH failed on "${post.title}": ${errText.slice(0, 160)}`);
      }

      if (supabase) {
        await supabase
          .from("blog_posts")
          .update({ content_html: nextContent, updated_at: new Date().toISOString() })
          .eq("blogger_post_id", post.id);
      }

      updated += 1;
      report.push({ title: post.title, links: linked });
    }

    return NextResponse.json({
      ok: true,
      liveTotal: livePosts.length,
      updated,
      skipped,
      report,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "CTA repair failed." },
      { status: 500 }
    );
  }
}
