"use client";

import { useRef, useState } from "react";
import { Download, Eye, Upload, Smartphone, RotateCcw } from "lucide-react";

type PlatformId = "tiktok" | "reels" | "shorts";

interface PlatformSpec {
  id: PlatformId;
  name: string;
  topPct: number;
  bottomPct: number;
  rightPct: number;
  leftPct: number;
  notes: string;
}

const PLATFORMS: Record<PlatformId, PlatformSpec> = {
  tiktok: {
    id: "tiktok",
    name: "TikTok (9:16)",
    topPct: 11,
    bottomPct: 24,
    rightPct: 16,
    leftPct: 5,
    notes: "Right column hosts profile/like/comment/share buttons; bottom 24% holds username, caption & audio ticker.",
  },
  reels: {
    id: "reels",
    name: "Instagram Reels (9:16)",
    topPct: 13,
    bottomPct: 23,
    rightPct: 15,
    leftPct: 5,
    notes: "Keep critical text inside the center 4:5 crop if you also want clean Instagram Profile Grid previews.",
  },
  shorts: {
    id: "shorts",
    name: "YouTube Shorts (9:16)",
    topPct: 12,
    bottomPct: 21,
    rightPct: 16,
    leftPct: 5,
    notes: "Bottom area holds channel subscribe CTA & title; right column holds thumbs-up, comments & remix.",
  },
};

interface SafeZoneTesterProps {
  initialPlatform?: PlatformId;
}

export function SafeZoneTester({ initialPlatform = "tiktok" }: SafeZoneTesterProps = {}) {
  const [platform, setPlatform] = useState<PlatformId>(initialPlatform);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>("sample-frame");
  const [overlayOpacity, setOverlayOpacity] = useState<number>(65);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const spec = PLATFORMS[platform];

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(URL.createObjectURL(file));
    setImageName(file.name.replace(/\.[^/.]+$/, ""));
  }

  function handleReset() {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(null);
    setImageName("sample-frame");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleDownloadGuidePng() {
    const W = 1080;
    const H = 1920;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const drawOverlayAndExport = () => {
      const topH = (H * spec.topPct) / 100;
      const bottomH = (H * spec.bottomPct) / 100;
      const rightW = (W * spec.rightPct) / 100;
      const leftW = (W * spec.leftPct) / 100;

      // Danger zone tint
      ctx.fillStyle = "rgba(239, 68, 68, 0.35)";
      ctx.fillRect(0, 0, W, topH);
      ctx.fillRect(0, H - bottomH, W, bottomH);
      ctx.fillRect(W - rightW, topH, rightW, H - topH - bottomH);
      ctx.fillRect(0, topH, leftW, H - topH - bottomH);

      // Safe zone border
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 6;
      ctx.setLineDash([18, 12]);
      ctx.strokeRect(leftW, topH, W - leftW - rightW, H - topH - bottomH);
      ctx.setLineDash([]);

      // Labels
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 38px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${spec.name} SAFE ZONE`, W / 2, topH + 70);
      ctx.font = "26px sans-serif";
      ctx.fillText("Keep captions, subtitles & faces inside green box", W / 2, topH + 115);

      const link = document.createElement("a");
      link.download = `${imageName}-${platform}-safe-zone.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };

    if (imageUrl) {
      const img = new Image();
      img.onload = () => {
        // Cover-fit image into 1080x1920
        const scale = Math.max(W / img.width, H / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        ctx.drawImage(img, (W - drawW) / 2, (H - drawH) / 2, drawW, drawH);
        drawOverlayAndExport();
      };
      img.src = imageUrl;
    } else {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, W, H);
      drawOverlayAndExport();
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left Controls */}
      <div className="space-y-6 lg:col-span-5">
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            1. Choose Platform Preset
          </label>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {(Object.values(PLATFORMS) as PlatformSpec[]).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPlatform(p.id)}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                  platform === p.id
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4" />
                  {p.name}
                </span>
                <span className="text-xs font-normal opacity-75">
                  Bottom {p.bottomPct}%
                </span>
              </button>
            ))}
          </div>
          <p className="mt-2.5 text-xs leading-5 text-slate-500">{spec.notes}</p>
        </div>

        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            2. Upload Your Frame or Thumbnail
          </label>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              id="safe-zone-upload"
            />
            <label
              htmlFor="safe-zone-upload"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Upload className="h-4 w-4" />
              Upload 9:16 Image
            </label>
            {imageUrl ? (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
            ) : null}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Supports PNG, JPG, WebP. Processed 100% locally in your browser.
          </p>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span className="flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5" />
                Danger Zone Opacity
              </span>
              <span>{overlayOpacity}%</span>
            </div>
            <input
              type="range"
              min={15}
              max={90}
              value={overlayOpacity}
              onChange={(e) => setOverlayOpacity(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-600"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={showGrid}
              onChange={(e) => setShowGrid(e.target.checked)}
              className="h-4 w-4 rounded accent-indigo-600"
            />
            Show 1080&times;1920 pixel margin callouts &amp; green safe box
          </label>
        </div>

        {/* Exact Pixel Spec Box */}
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-medium text-slate-500">Top Blocked</div>
            <div className="mt-0.5 text-base font-bold text-rose-600">
              {Math.round((1920 * spec.topPct) / 100)}px ({spec.topPct}%)
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-medium text-slate-500">Bottom Blocked</div>
            <div className="mt-0.5 text-base font-bold text-rose-600">
              {Math.round((1920 * spec.bottomPct) / 100)}px ({spec.bottomPct}%)
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-medium text-slate-500">Right UI Column</div>
            <div className="mt-0.5 text-base font-bold text-rose-600">
              {Math.round((1080 * spec.rightPct) / 100)}px ({spec.rightPct}%)
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-medium text-slate-500">Safe Width &times; Height</div>
            <div className="mt-0.5 text-base font-bold text-emerald-600">
              {Math.round((1080 * (100 - spec.leftPct - spec.rightPct)) / 100)}&times;
              {Math.round((1920 * (100 - spec.topPct - spec.bottomPct)) / 100)}px
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadGuidePng}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          <Download className="h-4 w-4" />
          Download 1080&times;1920 Safe-Zone Guide PNG
        </button>
      </div>

      {/* Right Live Phone Preview */}
      <div className="flex flex-col items-center justify-center rounded-2xl bg-slate-100 p-6 lg:col-span-7">
        <div
          className="relative w-full max-w-[320px] overflow-hidden rounded-[2rem] border-[6px] border-slate-900 bg-slate-900 shadow-xl"
          style={{ aspectRatio: "9 / 16" }}
        >
          {/* Background Image or Sample Gradient */}
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt="Uploaded preview frame"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-indigo-900 via-slate-900 to-emerald-900 px-6 text-center text-white">
              <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
                Sample 9:16 Frame
              </p>
              <p className="mt-2 text-lg font-extrabold leading-snug">
                Place Hook Text &amp; Subtitles Inside the Green Box
              </p>
              <p className="mt-2 text-xs text-slate-300">
                Upload your thumbnail or frame on the left to inspect real UI overlap.
              </p>
            </div>
          )}

          {/* Red Danger Zones */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 bg-rose-500"
            style={{ height: `${spec.topPct}%`, opacity: overlayOpacity / 100 }}
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 bg-rose-500"
            style={{ height: `${spec.bottomPct}%`, opacity: overlayOpacity / 100 }}
          />
          <div
            className="pointer-events-none absolute right-0 bg-rose-500"
            style={{
              top: `${spec.topPct}%`,
              bottom: `${spec.bottomPct}%`,
              width: `${spec.rightPct}%`,
              opacity: overlayOpacity / 100,
            }}
          />
          <div
            className="pointer-events-none absolute left-0 bg-rose-500"
            style={{
              top: `${spec.topPct}%`,
              bottom: `${spec.bottomPct}%`,
              width: `${spec.leftPct}%`,
              opacity: overlayOpacity / 100,
            }}
          />

          {/* Green Safe Box */}
          {showGrid ? (
            <div
              className="pointer-events-none absolute border-2 border-dashed border-emerald-400"
              style={{
                top: `${spec.topPct}%`,
                bottom: `${spec.bottomPct}%`,
                left: `${spec.leftPct}%`,
                right: `${spec.rightPct}%`,
              }}
            >
              <span className="absolute left-2 top-2 rounded bg-emerald-600/90 px-1.5 py-0.5 text-[10px] font-bold text-white">
                SAFE AREA
              </span>
            </div>
          ) : null}

          {/* Mock Platform UI Elements for Realistic Visual Check */}
          <div className="pointer-events-none absolute right-2.5 bottom-[26%] flex flex-col items-center gap-3 text-white/90">
            <div className="h-8 w-8 rounded-full border-2 border-white bg-slate-700/80" />
            <div className="flex flex-col items-center text-[10px] font-semibold">
              <span>♥</span>
              <span>42.1K</span>
            </div>
            <div className="flex flex-col items-center text-[10px] font-semibold">
              <span>💬</span>
              <span>812</span>
            </div>
            <div className="flex flex-col items-center text-[10px] font-semibold">
              <span>↗</span>
              <span>Share</span>
            </div>
          </div>

          <div className="pointer-events-none absolute bottom-4 left-3 right-14 text-left text-white/95">
            <div className="text-xs font-bold">@yourchannel</div>
            <div className="mt-1 line-clamp-2 text-[10px] leading-tight text-white/85">
              Caption &amp; hashtag text covers this entire bottom region on {spec.name}...
            </div>
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Red = Blocked by platform buttons/captions &middot; Green dashed = Safe for subtitles &amp; logos
        </p>
      </div>
    </div>
  );
}
