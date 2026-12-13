"use client";

import { useMemo, useState } from "react";
import {
  calculateEcommerceMargin,
  ECOMMERCE_PLATFORMS,
  EcommercePlatformKey,
} from "@/lib/calculators";

interface EcommerceMarginCalculatorProps {
  initialPlatform?: EcommercePlatformKey;
  initialPrice?: number;
}

export function EcommerceMarginCalculator({
  initialPlatform = "etsy_us",
  initialPrice = 35,
}: EcommerceMarginCalculatorProps = {}) {
  const [platform, setPlatform] = useState<EcommercePlatformKey>(initialPlatform);
  const [sellingPrice, setSellingPrice] = useState<number>(initialPrice);
  const [shippingCharged, setShippingCharged] = useState<number>(5);
  const [productCost, setProductCost] = useState<number>(Math.round(initialPrice * 0.3));
  const [shippingCost, setShippingCost] = useState<number>(4.5);
  const [adCostPerOrder, setAdCostPerOrder] = useState<number>(4);
  const [fulfillmentFee, setFulfillmentFee] = useState<number>(
    ECOMMERCE_PLATFORMS[initialPlatform].defaultFulfillmentFee
  );
  const [offsiteAdsPct, setOffsiteAdsPct] = useState<number>(0);

  const preset = ECOMMERCE_PLATFORMS[platform];

  function handlePlatformChange(next: EcommercePlatformKey) {
    setPlatform(next);
    setFulfillmentFee(ECOMMERCE_PLATFORMS[next].defaultFulfillmentFee);
    if (!next.startsWith("etsy")) setOffsiteAdsPct(0);
  }

  const result = useMemo(
    () =>
      calculateEcommerceMargin({
        platform,
        sellingPrice,
        shippingCharged,
        productCost,
        shippingCost,
        adCostPerOrder,
        fulfillmentFee,
        offsiteAdsPct,
      }),
    [
      platform,
      sellingPrice,
      shippingCharged,
      productCost,
      shippingCost,
      adCostPerOrder,
      fulfillmentFee,
      offsiteAdsPct,
    ]
  );

  // Side-by-side comparison across all 5 platforms with the user's exact numbers
  const crossPlatform = useMemo(
    () =>
      (Object.keys(ECOMMERCE_PLATFORMS) as EcommercePlatformKey[]).map((key) => ({
        preset: ECOMMERCE_PLATFORMS[key],
        res: calculateEcommerceMargin({
          platform: key,
          sellingPrice,
          shippingCharged,
          productCost,
          shippingCost,
          adCostPerOrder,
          fulfillmentFee:
            key === platform ? fulfillmentFee : ECOMMERCE_PLATFORMS[key].defaultFulfillmentFee,
          offsiteAdsPct: key === platform ? offsiteAdsPct : 0,
        }),
      })),
    [
      platform,
      sellingPrice,
      shippingCharged,
      productCost,
      shippingCost,
      adCostPerOrder,
      fulfillmentFee,
      offsiteAdsPct,
    ]
  );

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Inputs */}
        <div className="space-y-5 lg:col-span-6">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Marketplace / Platform
            </label>
            <select
              value={platform}
              onChange={(e) => handlePlatformChange(e.target.value as EcommercePlatformKey)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
            >
              {Object.values(ECOMMERCE_PLATFORMS).map((p) => (
                <option key={p.key} value={p.key}>
                  {p.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-slate-500">{preset.notes}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">Selling Price ($)</label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={sellingPrice}
                onChange={(e) => setSellingPrice(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Shipping Charged to Buyer ($)
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={shippingCharged}
                onChange={(e) => setShippingCharged(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Product Cost / COGS ($)
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={productCost}
                onChange={(e) => setProductCost(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Your Actual Shipping &amp; Packaging ($)
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={shippingCost}
                onChange={(e) => setShippingCost(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Ad Spend / CPA per Order ($)
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={adCostPerOrder}
                onChange={(e) => setAdCostPerOrder(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">
                FBA / 3PL Fulfillment Fee ($)
              </label>
              <input
                type="number"
                min={0}
                step={0.25}
                value={fulfillmentFee}
                onChange={(e) => setFulfillmentFee(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold"
              />
            </div>
          </div>

          {platform.startsWith("etsy") ? (
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Etsy Offsite Ads Attribution Fee (Optional)
              </label>
              <div className="mt-1.5 flex gap-2">
                {[0, 12, 15].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setOffsiteAdsPct(pct)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      offsiteAdsPct === pct
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {pct === 0 ? "None (0%)" : `${pct}% Offsite Ads`}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Live KPI Dashboard */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:col-span-6">
          <div className="flex items-baseline justify-between border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Net Profit Per Order
              </p>
              <p
                className={`mt-1 text-4xl font-extrabold tracking-tight ${
                  result.netProfit >= 0 ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {result.netProfit < 0 ? "-" : ""}${Math.abs(result.netProfit).toFixed(2)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Net Margin
              </p>
              <p
                className={`mt-1 text-2xl font-bold ${
                  result.profitMarginPct >= 20
                    ? "text-emerald-600"
                    : result.profitMarginPct >= 0
                      ? "text-amber-600"
                      : "text-rose-600"
                }`}
              >
                {result.profitMarginPct.toFixed(1)}%
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white p-3.5 shadow-xs">
              <div className="text-xs text-slate-500">Gross Revenue</div>
              <div className="mt-1 text-lg font-bold text-slate-900">
                ${result.grossRevenue.toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl bg-white p-3.5 shadow-xs">
              <div className="text-xs text-slate-500">Total Platform Fees</div>
              <div className="mt-1 text-lg font-bold text-rose-600">
                -${result.platformFees.toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl bg-white p-3.5 shadow-xs">
              <div className="text-xs text-slate-500">Break-Even ROAS</div>
              <div className="mt-1 text-lg font-bold text-indigo-700">
                {result.breakEvenRoas > 0 ? `${result.breakEvenRoas.toFixed(2)}x` : "N/A"}
              </div>
            </div>
            <div className="rounded-xl bg-white p-3.5 shadow-xs">
              <div className="text-xs text-slate-500">Break-Even Price</div>
              <div className="mt-1 text-lg font-bold text-slate-900">
                ${result.breakEvenPrice.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 text-xs leading-5 text-indigo-900">
            <strong>Margin Insight:</strong>{" "}
            {result.profitMarginPct >= 25
              ? "Healthy margin (25%+). You have room to scale paid ads or offer free-shipping bundles."
              : result.profitMarginPct >= 10
                ? "Moderate margin (10–24%). Watch paid ad CPA carefully—your break-even ROAS is " +
                  result.breakEvenRoas.toFixed(2) +
                  "x."
                : "Tight or negative margin (<10%). Consider raising your selling price above $" +
                  (result.breakEvenPrice * 1.25).toFixed(2) +
                  " or cutting COGS/shipping."}
          </div>
        </div>
      </div>

      {/* Cross-Platform Comparison Table */}
      <div>
        <h3 className="text-base font-bold text-slate-900">
          Same Product Compared Across All {Object.keys(ECOMMERCE_PLATFORMS).length} Marketplaces
        </h3>
        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Platform</th>
                <th className="px-4 py-3 text-right">Platform Fees</th>
                <th className="px-4 py-3 text-right">Net Profit</th>
                <th className="px-4 py-3 text-right">Net Margin</th>
                <th className="px-4 py-3 text-right">Break-Even ROAS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {crossPlatform.map(({ preset: p, res }) => (
                <tr
                  key={p.key}
                  className={p.key === platform ? "bg-indigo-50/50 font-semibold" : ""}
                >
                  <td className="px-4 py-3 text-slate-900">{p.label}</td>
                  <td className="px-4 py-3 text-right text-rose-600">
                    ${res.platformFees.toFixed(2)}
                  </td>
                  <td
                    className={`px-4 py-3 text-right ${
                      res.netProfit >= 0 ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    ${res.netProfit.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right">{res.profitMarginPct.toFixed(1)}%</td>
                  <td className="px-4 py-3 text-right text-indigo-700">
                    {res.breakEvenRoas > 0 ? `${res.breakEvenRoas.toFixed(2)}x` : "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
