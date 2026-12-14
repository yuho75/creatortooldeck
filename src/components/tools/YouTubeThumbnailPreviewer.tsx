"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Columns2,
  Eye,
  Monitor,
  Moon,
  Smartphone,
  Sparkles,
  Sun,
  Upload,
} from "lucide-react";

interface ThumbAsset {
  url: string;
  width: number;
  height: number;
  sizeBytes: number;
  name: string;
}

type PreviewLayout = "desktop" | "mobile" | "sidebar" | "ab";

const COMPETITOR_CARDS = [
  {
    title: "I Tested 7 Pricing Strategies on Etsy for 30 Days (Real Profit Breakdown)",
    channel: "Seller Lab",
    views: "148K views",
    age: "6 days ago",
    duration: "14:22",
    gradient: "from-amber-500 via-orange-600 to-rose-700",
    overlayText: "30-DAY TEST",
    badge: "$4,820 NET",
  },
  {
    title: "Stop Making This Thumbnail Mistake — Fix Your CTR in 5 Minutes",
    channel: "Creator Studio Tips",
    views: "89K views",
    age: "2 weeks ago",
    duration: "09:15",
    gradient: "from-sky-600 via-indigo-700 to-slate-900",
    overlayText: "2.1% → 9.4% CTR",
    badge: "BEFORE / AFTER",
  },
];

function createDemoThumbnail(variant: "A" | "B"): string {
  if (typeof document === "undefined") return "";
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const grad = ctx.createLinearGradient(0, 0, 1280, 720);
  if (variant === "A") {
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(0.55, "#1d4ed8");
    grad.addColorStop(1, "#06b6d4");
  } else {
    grad.addColorStop(0, "#18181b");
    grad.addColorStop(0.55, "#991b1b");
    grad.addColorStop(1, "#f59e0b");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);

  // Subtle decorative grid
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 2;
  for (let x = 80; x < 1280; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 720);
    ctx.stroke();
  }

  // Accent badge top-left
  ctx.fillStyle = variant === "A" ? "#facc15" : "#22c55e";
  ctx.fillRect(68, 74, 340, 68);
  ctx.fillStyle = "#0f172a";
  ctx.font = "900 34px system-ui, sans-serif";
  ctx.fillText(variant === "A" ? "2026 FULL TEST" : "REAL NUMBERS", 94, 120);

  // Big bold headline
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 112px system-ui, sans-serif";
  ctx.fillText(variant === "A" ? "DOUBLE YOUR" : "DON'T MAKE", 68, 305);
  ctx.fillStyle = variant === "A" ? "#38bdf8" : "#fde047";
  ctx.fillText(variant === "A" ? "YOUTUBE CTR" : "THIS MISTAKE", 68, 435);

  // Bottom-left subline (safely away from bottom-right timestamp)
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.font = "700 44px system-ui, sans-serif";
  ctx.fillText(
    variant === "A" ? "Dark Mode + Mobile Feed Verified" : "3-Second Contrast Check",
    68,
    540
  );

  // Right-side focal circle graphic
  ctx.beginPath();
  ctx.arc(1020, 330, 165, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 84px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(variant === "A" ? "9.8%" : "11.2%", 1020, 355);
  ctx.font = "700 32px system-ui, sans-serif";
  ctx.fillText("AVG CTR", 1020, 405);

  return canvas.toDataURL("image/png");
}

export function YouTubeThumbnailPreviewer() {
  const [thumbA, setThumbA] = useState<ThumbAsset | null>(null);
  const [thumbB, setThumbB] = useState<ThumbAsset | null>(null);
  const [videoTitle, setVideoTitle] = useState(
    "How I Doubled My YouTube CTR Using This 30-Second Thumbnail Check (2026)"
  );
  const [channelName, setChannelName] = useState("CreatorToolDeck");
  const [viewsText, setViewsText] = useState("42K views · 3 hours ago");
  const [duration, setDuration] = useState("12:48");
  const [ytDark, setYtDark] = useState(true);
  const [layout, setLayout] = useState<PreviewLayout>("desktop");
  const [showDangerZone, setShowDangerZone] = useState(true);

  const fileInputARef = useRef<HTMLInputElement>(null);
  const fileInputBRef = useRef<HTMLInputElement>(null);

  const loadFile = useCallback((file: File, target: "A" | "B") => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return;
      const img = new window.Image();
      img.onload = () => {
        const asset: ThumbAsset = {
          url: dataUrl,
          width: img.naturalWidth,
          height: img.naturalHeight,
          sizeBytes: file.size,
          name: file.name,
        };
        if (target === "A") setThumbA(asset);
        else setThumbB(asset);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleLoadDemo = useCallback(() => {
    const urlA = createDemoThumbnail("A");
    const urlB = createDemoThumbnail("B");
    setThumbA({
      url: urlA,
      width: 1280,
      height: 720,
      sizeBytes: 340_000,
      name: "demo-variant-a.png",
    });
    setThumbB({
      url: urlB,
      width: 1280,
      height: 720,
      sizeBytes: 365_000,
      name: "demo-variant-b.png",
    });
  }, []);

  useEffect(() => {
    handleLoadDemo();
  }, [handleLoadDemo]);

  const audit = thumbA
    ? {
        ratioOk: Math.abs(thumbA.width / thumbA.height - 16 / 9) < 0.03,
        resOk: thumbA.width >= 1280 && thumbA.height >= 720,
        sizeOk: thumbA.sizeBytes <= 2 * 1024 * 1024,
        titleLength: videoTitle.trim().length,
        titleOk: videoTitle.trim().length <= 65,
      }
    : null;

  const surfaceBg = ytDark ? "bg-[#0f0f0f] text-white" : "bg-white text-[#0f0f0f]";
  const mutedText = ytDark ? "text-[#aaaaaa]" : "text-[#606060]";
  const borderCol = ytDark ? "border-white/10" : "border-slate-200";

  function renderThumbnailBox(asset: ThumbAsset | null, labelBadge?: string) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-800">
        {asset ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={asset.url}
            alt={videoTitle}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
            Upload a 1280×720 thumbnail
          </div>
        )}

        {labelBadge ? (
          <span className="absolute left-2 top-2 rounded bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white shadow">
            {labelBadge}
          </span>
        ) : null}

        {/* Bottom-right realistic YouTube timestamp */}
        <span className="absolute bottom-1.5 right-1.5 rounded bg-black/85 px-1.5 py-0.5 text-[11px] font-semibold tracking-tight text-white">
          {duration || "10:00"}
        </span>

        {/* Optional Danger Zone Overlay */}
        {showDangerZone ? (
          <>
            <div
              title="Bottom-right duration timestamp danger zone"
              className="pointer-events-none absolute bottom-0 right-0 h-[26%] w-[24%] border-l-2 border-t-2 border-dashed border-rose-400 bg-rose-500/25"
            />
            <div
              title="Bottom red progress bar zone"
              className="pointer-events-none absolute bottom-0 left-0 right-0 h-1 bg-red-600/90"
            />
          </>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls & Inputs */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => fileInputARef.current?.click()}
              className="flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/60 px-4 py-4 text-center text-xs font-semibold text-indigo-800 transition hover:bg-indigo-100/70"
            >
              <Upload className="h-5 w-5 text-indigo-600" />
              <span>Upload Thumbnail A</span>
              <span className="text-[11px] font-normal text-indigo-600/80">
                {thumbA ? `${thumbA.width}×${thumbA.height}px` : "PNG / JPG / WebP"}
              </span>
            </button>
            <input
              ref={fileInputARef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) loadFile(f, "A");
              }}
            />

            <button
              type="button"
              onClick={() => fileInputBRef.current?.click()}
              className="flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-center text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <Columns2 className="h-5 w-5 text-slate-500" />
              <span>Upload Option B (A/B)</span>
              <span className="text-[11px] font-normal text-slate-500">
                {thumbB ? `${thumbB.width}×${thumbB.height}px` : "Optional 2nd variant"}
              </span>
            </button>
            <input
              ref={fileInputBRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  loadFile(f, "B");
                  setLayout("ab");
                }
              }}
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">Video Title</label>
              <span
                className={`text-[11px] font-semibold ${
                  videoTitle.length > 65 ? "text-amber-600" : "text-emerald-600"
                }`}
              >
                {videoTitle.length} chars {videoTitle.length > 65 ? "(may truncate on mobile)" : "(ideal length)"}
              </span>
            </div>
            <input
              type="text"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              placeholder="Enter your YouTube video title..."
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="text-[11px] font-semibold text-slate-600">Channel Name</label>
              <input
                type="text"
                value={channelName}
                onChange={(e) => setChannelName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-600">Views &amp; Age</label>
              <input
                type="text"
                value={viewsText}
                onChange={(e) => setViewsText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-600">Timestamp</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono"
              />
            </div>
          </div>

          {/* Automated Technical Audit */}
          {audit ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1.5">
              <p className="font-bold text-slate-900">Instant YouTube Spec Audit (Thumbnail A)</p>
              <div className="flex items-center gap-2">
                {audit.resOk ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                )}
                <span>
                  Resolution: <strong>{thumbA?.width}×{thumbA?.height}px</strong>{" "}
                  {audit.resOk ? "(HD 1280×720+ ready)" : "(Recommended min: 1280×720px)"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {audit.ratioOk ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                )}
                <span>
                  Aspect Ratio: {audit.ratioOk ? "Exact 16:9 widescreen" : "Not 16:9 — YouTube may crop edges"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {audit.sizeOk ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500" />
                )}
                <span>
                  File Size: <strong>{((thumbA?.sizeBytes || 0) / 1024).toFixed(0)} KB</strong>{" "}
                  {audit.sizeOk ? "(Under YouTube 2MB cap)" : "(Over 2MB — compress before uploading!)"}
                </span>
              </div>
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleLoadDemo}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Reset to Sample A/B Thumbnails
          </button>
        </div>

        {/* Live YouTube Feed Simulator */}
        <div className="space-y-3 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-semibold">
              {[
                { id: "desktop" as const, label: "Home Feed", icon: Monitor },
                { id: "mobile" as const, label: "Mobile", icon: Smartphone },
                { id: "sidebar" as const, label: "Up Next", icon: Eye },
                { id: "ab" as const, label: "A vs B Test", icon: Columns2 },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLayout(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition ${
                      layout === tab.id
                        ? "bg-white text-indigo-700 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowDangerZone((v) => !v)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                  showDangerZone
                    ? "border-rose-300 bg-rose-50 text-rose-700"
                    : "border-slate-200 bg-white text-slate-600"
                }`}
              >
                {showDangerZone ? "Timestamp Zone: ON" : "Timestamp Zone: OFF"}
              </button>
              <button
                type="button"
                onClick={() => setYtDark((d) => !d)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                {ytDark ? <Sun className="h-3.5 w-3.5 text-amber-500" /> : <Moon className="h-3.5 w-3.5 text-indigo-600" />}
                {ytDark ? "YouTube Dark" : "YouTube Light"}
              </button>
            </div>
          </div>

          {/* Viewport Container */}
          <div className={`rounded-2xl border p-4 sm:p-5 transition-colors ${surfaceBg} ${borderCol}`}>
            {layout === "desktop" ? (
              <div className="grid gap-4 sm:grid-cols-3">
                {/* User's Thumbnail */}
                <div className="space-y-2.5">
                  {renderThumbnailBox(thumbA, "YOUR VIDEO")}
                  <div className="flex gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                      {channelName.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-[13px] font-semibold leading-snug">
                        {videoTitle}
                      </p>
                      <p className={`mt-1 text-[11px] ${mutedText}`}>{channelName}</p>
                      <p className={`text-[11px] ${mutedText}`}>{viewsText}</p>
                    </div>
                  </div>
                </div>

                {/* Competing Feed Cards for Real Contrast Check */}
                {COMPETITOR_CARDS.map((comp) => (
                  <div key={comp.title} className="space-y-2.5 opacity-95">
                    <div
                      className={`relative flex aspect-video w-full flex-col justify-between overflow-hidden rounded-xl bg-gradient-to-br p-3 text-white ${comp.gradient}`}
                    >
                      <span className="w-fit rounded bg-black/50 px-1.5 py-0.5 text-[9px] font-bold">
                        {comp.badge}
                      </span>
                      <span className="text-base font-black leading-tight tracking-tight drop-shadow">
                        {comp.overlayText}
                      </span>
                      <span className="absolute bottom-1.5 right-1.5 rounded bg-black/85 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        {comp.duration}
                      </span>
                    </div>
                    <div className="flex gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-600 text-xs font-bold text-white">
                        {comp.channel.slice(0, 1)}
                      </div>
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-[13px] font-semibold leading-snug">
                          {comp.title}
                        </p>
                        <p className={`mt-1 text-[11px] ${mutedText}`}>{comp.channel}</p>
                        <p className={`text-[11px] ${mutedText}`}>
                          {comp.views} · {comp.age}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            {layout === "mobile" ? (
              <div className="mx-auto max-w-[360px] space-y-3 rounded-2xl border border-slate-500/20 p-3">
                <div className="flex items-center justify-between text-[11px] font-semibold opacity-70">
                  <span>YouTube Mobile App (~360px)</span>
                  <span>9:41</span>
                </div>
                {renderThumbnailBox(thumbA)}
                <div className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                    {channelName.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-sm font-semibold leading-snug">{videoTitle}</p>
                    <p className={`mt-0.5 text-xs ${mutedText}`}>
                      {channelName} · {viewsText}
                    </p>
                  </div>
                </div>
              </div>
            ) : null}

            {layout === "sidebar" ? (
              <div className="mx-auto max-w-md space-y-3">
                <p className={`text-xs font-semibold ${mutedText}`}>
                  Desktop Up Next Sidebar (168×94px — toughest legibility test!)
                </p>
                <div className="flex gap-3">
                  <div className="w-[168px] shrink-0">{renderThumbnailBox(thumbA)}</div>
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-xs font-semibold leading-snug">{videoTitle}</p>
                    <p className={`mt-1 text-[11px] ${mutedText}`}>{channelName}</p>
                    <p className={`text-[11px] ${mutedText}`}>{viewsText}</p>
                  </div>
                </div>
              </div>
            ) : null}

            {layout === "ab" ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2.5">
                  {renderThumbnailBox(thumbA, "OPTION A")}
                  <p className="line-clamp-2 text-sm font-semibold leading-snug">{videoTitle}</p>
                  <p className={`text-xs ${mutedText}`}>
                    {channelName} · {viewsText}
                  </p>
                </div>
                <div className="space-y-2.5">
                  {renderThumbnailBox(thumbB, "OPTION B")}
                  <p className="line-clamp-2 text-sm font-semibold leading-snug">{videoTitle}</p>
                  <p className={`text-xs ${mutedText}`}>
                    {channelName} · {viewsText}
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
