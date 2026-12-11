import { NextResponse } from "next/server";
import { createGateToken, STUDIO_GATE_COOKIE } from "@/lib/studioGate";

export async function POST() {
  const token = createGateToken();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(STUDIO_GATE_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 2, // 2 hours
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(STUDIO_GATE_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
