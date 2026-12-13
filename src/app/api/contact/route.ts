import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import { verifyAdminRequest } from "@/lib/adminAuth";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      topic?: string;
      message?: string;
      website?: string;
    };

    // Silently accept & drop honeypot spam bot submissions
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const name = (body.name || "").trim();
    const email = (body.email || "").trim();
    const topic = (body.topic || "General Inquiry").trim();
    const message = (body.message || "").trim();

    if (!name || !email || !email.includes("@") || message.length < 10) {
      return NextResponse.json(
        { error: "Please provide a valid name, email address, and message (at least 10 characters)." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.from("contact_messages").insert({
        name: name.slice(0, 100),
        email: email.slice(0, 150),
        topic: topic.slice(0, 120),
        message: message.slice(0, 3000),
      });
      if (error) {
        return NextResponse.json(
          { error: "Message box is being initialized. Please try again shortly." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function GET(req: NextRequest) {
  const auth = verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: 401 });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ messages: [] });
  }

  const { data, error } = await supabase
    .from("contact_messages")
    .select("id, name, email, topic, message, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ messages: [], missingTable: true });
  }

  return NextResponse.json({ messages: data || [] });
}

export async function DELETE(req: NextRequest) {
  const auth = verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id is required." }, { status: 400 });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured." }, { status: 400 });
  }

  const { error } = await supabase.from("contact_messages").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
