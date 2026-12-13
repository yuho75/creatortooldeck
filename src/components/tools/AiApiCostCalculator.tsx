"use client";

import { useMemo, useState } from "react";
import { calculateAiApiCosts } from "@/lib/calculators";

const WORKLOAD_PRESETS = [
  { label: "Solo Blog Auto-Draft (50/day)", reqs: 50, inTok: 2000, outTok: 1500, cache: 25 },
  { label: "SaaS Chatbot MVP (1,000/day)", reqs: 1000, inTok: 1500, outTok: 500, cache: 30 },
  { label: "RAG Document Search (5,000/day)", reqs: 5000, inTok: 6000, outTok: 700, cache: 50 },
  { label: "Coding Agent / Heavy (500/day)", reqs: 500, inTok: 12000, outTok: 2500, cache: 60 },
];

interface AiApiCostCalculatorProps {
  highlightProvider?: "OpenAI" | "Google" | "Anthropic" | "DeepSeek";
}

export function AiApiCostCalculator({ highlightProvider }: AiApiCostCalculatorProps = {}) {
  const [requestsPerDay, setRequestsPerDay] = useState<number>(1000);
  const [avgInputTokens, setAvgInputTokens] = useState<number>(1500);
  const [avgOutputTokens, setAvgOutputTokens] = useState<number>(600);
  const [cacheHitRatePct, setCacheHitRatePct] = useState<number>(20);

  const rows = useMemo(
    () =>
      calculateAiApiCosts({
        requestsPerDay,
        avgInputTokens,
        avgOutputTokens,
        cacheHitRatePct,
      }),
    [requestsPerDay, avgInputTokens, avgOutputTokens, cacheHitRatePct]
  );

  const cheapest = rows[0];
  const mostExpensive = rows[rows.length - 1];
  const maxCost = Math.max(0.01, mostExpensive?.monthlyCost || 1);

  return (
    <div className="space-y-8">
      {/* Workload Presets */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
          Quick Workload Presets
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {WORKLOAD_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setRequestsPerDay(p.reqs);
                setAvgInputTokens(p.inTok);
                setAvgOutputTokens(p.outTok);
                setCacheHitRatePct(p.cache);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <label className="text-xs font-semibold text-slate-700">API Requests / Day</label>
          <input
            type="number"
            min={1}
            value={requestsPerDay}
            onChange={(e) => setRequestsPerDay(Number(e.target.value) || 1)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            {(requestsPerDay * 30).toLocaleString()} calls / month
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <label className="text-xs font-semibold text-slate-700">Avg Input Tokens / Call</label>
          <input
            type="number"
            min={10}
            step={100}
            value={avgInputTokens}
            onChange={(e) => setAvgInputTokens(Number(e.target.value) || 0)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            ~{Math.round(avgInputTokens * 0.75).toLocaleString()} English words
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <label className="text-xs font-semibold text-slate-700">Avg Output Tokens / Call</label>
          <input
            type="number"
            min={10}
            step={100}
            value={avgOutputTokens}
            onChange={(e) => setAvgOutputTokens(Number(e.target.value) || 0)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            ~{Math.round(avgOutputTokens * 0.75).toLocaleString()} English words
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">Prompt Cache Hit (%)</label>
            <span className="text-xs font-bold text-indigo-700">{cacheHitRatePct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={90}
            step={5}
            value={cacheHitRatePct}
            onChange={(e) => setCacheHitRatePct(Number(e.target.value))}
            className="mt-3 w-full accent-indigo-600"
          />
          <p className="mt-1 text-[11px] text-slate-500">Repeated system prompt savings</p>
        </div>
      </div>

      {/* Top Savings Callout */}
      {cheapest && mostExpensive ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="text-xs font-semibold text-emerald-800">Most Cost-Efficient Model</div>
            <div className="mt-1 text-lg font-extrabold text-emerald-900">
              {cheapest.model.name}
            </div>
            <div className="mt-0.5 text-sm font-bold text-emerald-700">
              ${cheapest.monthlyCost.toFixed(2)} / month
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-semibold text-slate-500">Monthly Token Volume</div>
            <div className="mt-1 text-lg font-extrabold text-slate-900">
              {((cheapest.monthlyInputTokens + cheapest.monthlyOutputTokens) / 1_000_000).toFixed(2)}M
            </div>
            <div className="mt-0.5 text-xs text-slate-500">
              {(cheapest.monthlyInputTokens / 1_000_000).toFixed(1)}M in /{" "}
              {(cheapest.monthlyOutputTokens / 1_000_000).toFixed(1)}M out
            </div>
          </div>
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4">
            <div className="text-xs font-semibold text-indigo-800">
              Potential Savings vs Top Tier
            </div>
            <div className="mt-1 text-lg font-extrabold text-indigo-900">
              ${(mostExpensive.monthlyCost - cheapest.monthlyCost).toFixed(2)}/mo
            </div>
            <div className="mt-0.5 text-xs text-indigo-700">
              Up to{" "}
              {mostExpensive.monthlyCost > 0
                ? Math.round((1 - cheapest.monthlyCost / mostExpensive.monthlyCost) * 100)
                : 0}
              % lower API spend
            </div>
          </div>
        </div>
      ) : null}

      {/* Ranked Cost Comparison Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Model</th>
              <th className="px-4 py-3">Tier</th>
              <th className="px-4 py-3 text-right">In / Out ($ per 1M)</th>
              <th className="px-4 py-3 text-right">Monthly Cost</th>
              <th className="px-4 py-3 text-right">Annual Cost</th>
              <th className="hidden px-4 py-3 md:table-cell">Relative Spend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {rows.map((row, index) => {
              const barWidth = Math.max(4, Math.round((row.monthlyCost / maxCost) * 100));
              const isHighlighted = highlightProvider
                ? row.model.provider === highlightProvider
                : index === 0;
              return (
                <tr
                  key={row.model.id}
                  className={isHighlighted ? "bg-indigo-50/50" : ""}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 font-bold text-slate-900">
                      <span>{row.model.name}</span>
                      {highlightProvider && row.model.provider === highlightProvider ? (
                        <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                          Selected
                        </span>
                      ) : null}
                    </div>
                    <div className="text-xs text-slate-500">{row.model.provider}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {row.model.tier}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs text-slate-600">
                    ${row.model.inputPer1M.toFixed(2)} / ${row.model.outputPer1M.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900">
                    ${row.monthlyCost.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600">
                    ${row.annualCost.toFixed(0)}
                  </td>
                  <td className="hidden w-40 px-4 py-3 md:table-cell">
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          index === 0 ? "bg-emerald-500" : "bg-indigo-500"
                        }`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
