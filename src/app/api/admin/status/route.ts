import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { isSupabaseConfigured } from "@/lib/supabase";
import { siteConfig } from "@/config/site";

export async function GET(req: NextRequest) {
  const auth = verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: 401 });
  }

  return NextResponse.json({
    integrations: {
      supabase: isSupabaseConfigured(),
      gemini: Boolean(process.env.GEMINI_API_KEY),
      cloudinary: Boolean(
        process.env.CLOUDINARY_CLOUD_NAME &&
          process.env.CLOUDINARY_API_KEY &&
          process.env.CLOUDINARY_API_SECRET
      ),
      blogger: Boolean(
        process.env.BLOGGER_BLOG_ID &&
          process.env.GOOGLE_CLIENT_ID &&
          process.env.GOOGLE_CLIENT_SECRET &&
          process.env.GOOGLE_REFRESH_TOKEN
      ),
      adsense: Boolean(siteConfig.adsensePublisherId),
    },
  });
}
