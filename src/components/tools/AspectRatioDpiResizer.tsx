"use client";

import { useRef, useState } from "react";
import { CheckCircle2, AlertTriangle, Download, Upload, RotateCcw } from "lucide-react";

interface PresetSize {
  id: string;
  label: string;
  width: number;
  height: number;
  category: "Social" | "Print (300 DPI)";
}

const PRESETS: PresetSize[] = [
  { id: "yt-thumb", label: "YouTube Thumbnail (16:9)", width: 1280, height: 720, category: "Social" },
  { id: "ig-portrait", label: "Instagram Portrait (4:5)", width: 1080, height: 1350, category: "Social" },
  { id: "ig-square", label: "Instagram / Etsy Square (1:1)", width: 1080, height: 1080, category: "Social" },
  { id: "tiktok-916", label: "TikTok / Reels / Shorts (9:16)", width: 1080, height: 1920, category: "Social" },
  { id: "pin-23", label: "Pinterest Standard Pin (2:3)", width: 1000, height: 1500, category: "Social" },
  { id: "og-banner", label: "Blog OG / Link Preview (1.91:1)", width: 1200, height: 630, category: "Social" },
  { id: "pod-8x10", label: "Print 8×10 in @ 300 DPI", width: 2400, height: 3000, category: "Print (300 DPI)" },
  { id: "pod-tshirt", label: "POD Apparel Front (12×16 in)", width: 3600, height: 4800, category: "Print (300 DPI)" },
];

const PRINT_SIZES_INCHES = [
  { label: '5" × 7" Card', w: 5, h: 7 },
  { label: '8" × 10" Frame', w: 8, h: 10 },
  { label: '11" × 14" Poster', w: 11, h: 14 },
  { label: '12" × 16" T-Shirt Print', w: 12, h: 16 },
  { label: '18" × 24" Wall Art', w: 18, h: 24 },
];

export function AspectRatioDpiResizer() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("image");
  const [origW, setOrigW] = useState<number>(0);
  const [origH, setOrigH] = useState<number>(0);
  const [selectedPreset, setSelectedPreset] = useState<PresetSize>(PRESETS[0]);
  const [fitMode, setFitMode] = useState<"cover" | "contain">("cover");
  const [exportFormat, setExportFormat] = useState<"image/png" | "image/webp" | "image/jpeg">(
    "image/webp"
  );
  const fileRef = useRef<HTMLInputElement>(null);

  function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setOrigW(img.naturalWidth);
      setOrigH(img.naturalHeight);
      setImageUrl(url);
      setFileName(file.name.replace(/\.[^/.]+$/, ""));
    };
    img.src = url;
  }

  function handleReset() {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(null);
    setOrigW(0);
    setOrigH(0);
    if (fileRef.current) fileRef.current.value = "";
  }

  function handleDownloadResized() {
    if (!imageUrl) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = selectedPreset.width;
      canvas.height = selectedPreset.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      if (exportFormat === "image/jpeg" || fitMode === "contain") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      const scale =
        fitMode === "cover"
          ? Math.max(canvas.width / img.width, canvas.height / img.height)
          : Math.min(canvas.width / img.width, canvas.height / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      ctx.drawImage(img, (canvas.width - drawW) / 2, (canvas.height - drawH) / 2, drawW, drawH);

      const ext = exportFormat.split("/")[1];
      const link = document.createElement("a");
      link.download = `${fileName}-${selectedPreset.width}x${selectedPreset.height}.${ext}`;
      link.href = canvas.toDataURL(exportFormat, 0.92);
      link.click();
    };
    img.src = imageUrl;
  }

  function gcd(a: number, b: number): number {
    return b === 0 ? a : gcd(b, a % b);
  }

  const ratioStr =
    origW > 0 && origH > 0
      ? `${origW / gcd(origW, origH)}:${origH / gcd(origW, origH)} (${(origW / origH).toFixed(2)})`
      : "—";

  return (
    <div className="space-y-8">
      {/* Upload & Specs Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5">
        <div>
          <p className="text-sm font-bold text-slate-900">
            {imageUrl ? `Loaded: ${fileName}` : "Drop or upload any PNG, JPG, or WebP file"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {origW > 0
              ? `Original: ${origW} × ${origH} px • Aspect Ratio: ${ratioStr} • Max 300 DPI Print: ${(origW / 300).toFixed(1)}" × ${(origH / 300).toFixed(1)}"`
              : "Instant local DPI audit + one-click resize for YouTube, Etsy POD, Instagram & Pinterest."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileRef}
            id="dpi-file-input"
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
          />
          <label
            htmlFor="dpi-file-input"
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Upload className="h-4 w-4" />
            Choose Image
          </label>
          {imageUrl ? (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              Clear
            </button>
          ) : null}
        </div>
      </div>

      {/* Print-on-Demand DPI Readiness Table */}
      {origW > 0 ? (
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Print-on-Demand (Etsy / Printful / Printify) DPI Quality Audit
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {PRINT_SIZES_INCHES.map((ps) => {
              // Match longest side to longest side for best orientation
              const maxPx = Math.max(origW, origH);
              const minPx = Math.min(origW, origH);
              const effDpi = Math.floor(Math.min(maxPx / Math.max(ps.w, ps.h), minPx / Math.min(ps.w, ps.h)));
              const isCrisp = effDpi >= 300;
              const isAcceptable = effDpi >= 150 && effDpi < 300;

              return (
                <div
                  key={ps.label}
                  className={`rounded-xl border p-3.5 ${
                    isCrisp
                      ? "border-emerald-200 bg-emerald-50/60"
                      : isAcceptable
                        ? "border-amber-200 bg-amber-50/60"
                        : "border-rose-200 bg-rose-50/60"
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900">{ps.label}</div>
                  <div className="mt-1 flex items-center gap-1 text-lg font-extrabold">
                    {isCrisp ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <AlertTriangle
                        className={`h-4 w-4 ${isAcceptable ? "text-amber-600" : "text-rose-600"}`}
                      />
                    )}
                    <span>{effDpi} DPI</span>
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-slate-600">
                    {isCrisp
                      ? "Print Ready (300+)"
                      : isAcceptable
                        ? "Acceptable (150–299)"
                        : "Too Blurry (<150)"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Target Preset & Export Controls */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Select Export Target Preset
          </label>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPreset(p)}
                className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                  selectedPreset.id === p.id
                    ? "border-indigo-600 bg-indigo-50 text-indigo-800"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <div className="text-xs font-bold">{p.label}</div>
                <div className="mt-0.5 text-[11px] opacity-75">
                  {p.width} &times; {p.height} px &middot; {p.category}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 lg:col-span-5">
          <div>
            <label className="text-xs font-semibold text-slate-700">Crop / Fit Behavior</label>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFitMode("cover")}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                  fitMode === "cover"
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-slate-200 bg-white text-slate-700"
                }`}
              >
                Fill &amp; Crop (Cover)
              </button>
              <button
                type="button"
                onClick={() => setFitMode("contain")}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                  fitMode === "contain"
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-slate-200 bg-white text-slate-700"
                }`}
              >
                Fit Inside (White Pad)
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Output Format</label>
            <select
              value={exportFormat}
              onChange={(e) =>
                setExportFormat(e.target.value as "image/png" | "image/webp" | "image/jpeg")
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
            >
              <option value="image/webp">WebP (Smallest &amp; SEO Friendly)</option>
              <option value="image/png">PNG (Lossless / Print Ready)</option>
              <option value="image/jpeg">JPG (Universal Photo)</option>
            </select>
          </div>

          <button
            type="button"
            disabled={!imageUrl}
            onClick={handleDownloadResized}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            Export {selectedPreset.width}&times;{selectedPreset.height} Image
          </button>

          {imageUrl ? (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt="Preview"
                className="mx-auto max-h-40 rounded object-contain"
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
