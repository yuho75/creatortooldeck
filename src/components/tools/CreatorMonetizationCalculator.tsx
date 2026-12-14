"use client";

import { useMemo, useState } from "react";
import { Check, Copy, DollarSign, Sparkles, TrendingUp } from "lucide-react";

type Mode = "sponsorship" | "tiktok_affiliate";

interface Props {
  mode: Mode;
}

const NICHE_CPMS = [
  { id: "finance", label: "Finance / B2B / SaaS / AI", cpm: 38 },
  { id: "tech", label: "Tech / Productivity / Dev", cpm: 28 },
  { id: "ecommerce", label: "E-Commerce / Business / Career", cpm: 30 },
  { id: "beauty", label: "Beauty / Fashion / Fitness", cpm: 22 },
  { id: "lifestyle", label: "Lifestyle / Vlogs / Travel", cpm: 18 },
  { id: "gaming", label: "Gaming / Entertainment / Comedy", cpm: 14 },
];

const PLACEMENT_MULTIPLIERS = [
  { id: "midroll_60", label: "60-Sec Mid-Roll Integration (Standard)", mult: 1.0 },
  { id: "midroll_90", label: "90-Sec Deep Demo + Pinned Link", mult: 1.25 },
  { id: "dedicated", label: "Full Dedicated Video", mult: 2.3 },
  { id: "short_reel", label: "Dedicated Short / TikTok / Reel", mult: 0.65 },
];

export function CreatorMonetizationCalculator({ mode }: Props) {
  // Sponsorship state
  const [avgViews, setAvgViews] = useState<number>(35000);
  const [nicheId, setNicheId] = useState<string>("tech");
  const [placementId, setPlacementId] = useState<string>("midroll_60");
  const [usageRightsMonths, setUsageRightsMonths] = useState<number>(0);
  const [exclusivityMonths, setExclusivityMonths] = useState<number>(0);
  const [copied, setCopied] = useState(false);

  // TikTok Shop Affiliate state
  const [productPrice, setProductPrice] = useState<number>(32);
  const [commissionPct, setCommissionPct] = useState<number>(15);
  const [videoViews, setVideoViews] = useState<number>(50000);
  const [clickRatePct, setClickRatePct] = useState<number>(3.2);
  const [conversionRatePct, setConversionRatePct] = useState<number>(4.5);
  const [returnRatePct, setReturnRatePct] = useState<number>(8);

  const sponsorResult = useMemo(() => {
    const niche = NICHE_CPMS.find((n) => n.id === nicheId) || NICHE_CPMS[1];
    const placement =
      PLACEMENT_MULTIPLIERS.find((p) => p.id === placementId) || PLACEMENT_MULTIPLIERS[0];

    const baseRate = (Math.max(1000, avgViews) / 1000) * niche.cpm * placement.mult;
    const usageAddon = baseRate * (Math.max(0, usageRightsMonths) * 0.2);
    const exclusivityAddon = baseRate * (Math.max(0, exclusivityMonths) * 0.15);

    const fairMarket = baseRate + usageAddon + exclusivityAddon;
    const floorRate = fairMarket * 0.8;
    const anchorQuote = fairMarket * 1.25;
    const effectiveCpm = avgViews > 0 ? (fairMarket / avgViews) * 1000 : 0;

    return {
      niche,
      placement,
      baseRate,
      usageAddon,
      exclusivityAddon,
      floorRate,
      fairMarket,
      anchorQuote,
      effectiveCpm,
    };
  }, [avgViews, nicheId, placementId, usageRightsMonths, exclusivityMonths]);

  const affiliateResult = useMemo(() => {
    const commissionPerSale = Math.max(0, productPrice) * (Math.max(0, commissionPct) / 100);
    const clicks = Math.max(0, videoViews) * (Math.max(0, clickRatePct) / 100);
    const grossOrders = clicks * (Math.max(0, conversionRatePct) / 100);
    const netOrders = grossOrders * (1 - Math.min(80, Math.max(0, returnRatePct)) / 100);
    const netPayout = netOrders * commissionPerSale;
    const effectiveRpm = videoViews > 0 ? (netPayout / videoViews) * 1000 : 0;
    const ordersFor1k = commissionPerSale > 0 ? Math.ceil(1000 / commissionPerSale) : 0;

    return {
      commissionPerSale,
      clicks,
      grossOrders,
      netOrders,
      netPayout,
      effectiveRpm,
      ordersFor1k,
    };
  }, [productPrice, commissionPct, videoViews, clickRatePct, conversionRatePct, returnRatePct]);

  function handleCopySponsorPitch() {
    const text = `Sponsorship Quote Estimate (${sponsorResult.placement.label}):\n- Avg 30-Day Views: ${avgViews.toLocaleString()}\n- Niche: ${sponsorResult.niche.label}\n- Base Integration: $${Math.round(sponsorResult.baseRate).toLocaleString()}\n- Usage Rights (${usageRightsMonths} mo): $${Math.round(sponsorResult.usageAddon).toLocaleString()}\n- Category Exclusivity (${exclusivityMonths} mo): $${Math.round(sponsorResult.exclusivityAddon).toLocaleString()}\n- Recommended Anchor Quote: $${Math.round(sponsorResult.anchorQuote).toLocaleString()} (Fair Target: $${Math.round(sponsorResult.fairMarket).toLocaleString()})`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (mode === "sponsorship") {
    return (
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <div>
            <label className="text-xs font-semibold text-slate-700">
              Average Views per Video (Last 10 Uploads, 30-Day Window)
            </label>
            <input
              type="number"
              min={1000}
              step={1000}
              value={avgViews}
              onChange={(e) => setAvgViews(Number(e.target.value) || 0)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Channel Niche (CPM Tier)</label>
            <select
              value={nicheId}
              onChange={(e) => setNicheId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium"
            >
              {NICHE_CPMS.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label} (~${n.cpm} base CPM)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Deliverable / Placement Type</label>
            <select
              value={placementId}
              onChange={(e) => setPlacementId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium"
            >
              {PLACEMENT_MULTIPLIERS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} ({p.mult}x)
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Paid Ad Usage Rights (Months)
              </label>
              <input
                type="number"
                min={0}
                max={24}
                value={usageRightsMonths}
                onChange={(e) => setUsageRightsMonths(Number(e.target.value) || 0)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <p className="mt-1 text-[11px] text-slate-500">+20% of base per month of whitelisting</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Category Exclusivity (Months)
              </label>
              <input
                type="number"
                min={0}
                max={12}
                value={exclusivityMonths}
                onChange={(e) => setExclusivityMonths(Number(e.target.value) || 0)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <p className="mt-1 text-[11px] text-slate-500">+15% of base per month blocking rivals</p>
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-6">
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700">
                <Sparkles className="h-3.5 w-3.5" />
                Recommended Fair Market Rate
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                ${sponsorResult.effectiveCpm.toFixed(1)} Eff. CPM
              </span>
            </div>
            <p className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900">
              ${Math.round(sponsorResult.fairMarket).toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Base: ${Math.round(sponsorResult.baseRate).toLocaleString()} + Usage: $
              {Math.round(sponsorResult.usageAddon).toLocaleString()} + Exclusivity: $
              {Math.round(sponsorResult.exclusivityAddon).toLocaleString()}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold text-slate-500">Walk-Away Floor (-20%)</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                ${Math.round(sponsorResult.floorRate).toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">Minimum acceptable counteroffer</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
              <p className="text-xs font-semibold text-emerald-800">Opening Pitch Anchor (+25%)</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-900">
                ${Math.round(sponsorResult.anchorQuote).toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] text-emerald-700">Send this first to leave negotiation room</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopySponsorPitch}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied Quote Breakdown!" : "Copy Rate Card Summary for Brand Email"}
          </button>
        </div>
      </div>
    );
  }

  // TikTok Shop Affiliate Calculator
  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-slate-700">Product Retail Price ($)</label>
            <input
              type="number"
              min={1}
              step={1}
              value={productPrice}
              onChange={(e) => setProductPrice(Number(e.target.value) || 0)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Affiliate Commission (%)</label>
            <input
              type="number"
              min={1}
              max={60}
              step={0.5}
              value={commissionPct}
              onChange={(e) => setCommissionPct(Number(e.target.value) || 0)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">Estimated Video Views</label>
          <input
            type="number"
            min={500}
            step={5000}
            value={videoViews}
            onChange={(e) => setVideoViews(Number(e.target.value) || 0)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[10000, 50000, 100000, 500000, 1000000].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVideoViews(v)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {v >= 1000000 ? "1M" : `${v / 1000}K`} views
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Product Link CTR (%)</label>
            <input
              type="number"
              min={0.1}
              max={30}
              step={0.2}
              value={clickRatePct}
              onChange={(e) => setClickRatePct(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Shop Conv. Rate (%)</label>
            <input
              type="number"
              min={0.1}
              max={30}
              step={0.5}
              value={conversionRatePct}
              onChange={(e) => setConversionRatePct(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Returns / Cancels (%)</label>
            <input
              type="number"
              min={0}
              max={50}
              step={1}
              value={returnRatePct}
              onChange={(e) => setReturnRatePct(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4 lg:col-span-6">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
              <DollarSign className="h-4 w-4" />
              Estimated Net Affiliate Payout
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-emerald-700">
              <TrendingUp className="h-3.5 w-3.5" />${affiliateResult.effectiveRpm.toFixed(2)} RPM
            </span>
          </div>
          <p className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900">
            ${affiliateResult.netPayout.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {Math.round(affiliateResult.clicks).toLocaleString()} clicks &rarr;{" "}
            {affiliateResult.grossOrders.toFixed(1)} gross orders &rarr;{" "}
            <strong>{affiliateResult.netOrders.toFixed(1)} settled sales</strong> (after{" "}
            {returnRatePct}% return buffer)
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold text-slate-500">Commission per Sale</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              ${affiliateResult.commissionPerSale.toFixed(2)}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {commissionPct}% of ${productPrice} item
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold text-slate-500">Sales Needed for $1,000</p>
            <p className="mt-1 text-2xl font-extrabold text-indigo-700">
              {affiliateResult.ordersFor1k.toLocaleString()} sales
            </p>
            <p className="mt-1 text-[11px] text-slate-500">Target milestone for this SKU</p>
          </div>
        </div>
      </div>
    </div>
  );
}
