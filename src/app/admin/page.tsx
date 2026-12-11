import type { Metadata } from "next";
import { AdminStudio } from "@/components/admin/AdminStudio";

export const metadata: Metadata = {
  title: "Dual-Site Content Studio",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Dual-Site AI Content Studio
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Site 1 (yuho75.blogspot.com) &amp; Site 2 (CreatorToolDeck) 통합 초안 생성·검수·발행 허브
        </p>
      </div>
      <AdminStudio />
    </div>
  );
}
