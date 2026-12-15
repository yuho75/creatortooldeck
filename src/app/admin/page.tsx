import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { AdminStudio } from "@/components/admin/AdminStudio";
import { STUDIO_GATE_COOKIE, verifyGateToken } from "@/lib/studioGate";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dual-Site Content Studio",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const cookieStore = await cookies();
  const gateToken = cookieStore.get(STUDIO_GATE_COOKIE)?.value;

  // Block direct /admin visits with a clean HTTP 404 unless unlocked via 7 consecutive logo clicks
  if (!verifyGateToken(gateToken)) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 [&_button:not(:disabled)]:cursor-pointer [&_button:disabled]:cursor-not-allowed [&_select]:cursor-pointer">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Dual-Site AI Content Studio
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          yuho75.blogspot.com &amp; CreatorToolDeck.com 통합 초안 생성·검수·발행 허브
        </p>
      </div>
      <AdminStudio />
    </div>
  );
}
