"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { calculateFreelanceRate } from "@/lib/calculators";

export function FreelanceRateCalculator() {
  const [targetIncome, setTargetIncome] = useState<number>(85000);
  const [taxRate, setTaxRate] = useState<number>(28);
  const [annualExpenses, setAnnualExpenses] = useState<number>(6000);
  const [weeksOff, setWeeksOff] = useState<number>(4);
  const [billableHoursPerWeek, setBillableHoursPerWeek] = useState<number>(25);
  const [projectHours, setProjectHours] = useState<number>(40);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateFreelanceRate({
        targetAnnualNetIncome: targetIncome,
        effectiveTaxRatePct: taxRate,
        annualExpenses,
        weeksOffPerYear: weeksOff,
        billableHoursPerWeek,
        projectHours,
      }),
    [targetIncome, taxRate, annualExpenses, weeksOff, billableHoursPerWeek, projectHours]
  );

  const quoteSummary = `Project Estimate Summary
• Scope: ${projectHours} estimated hours
• Standard Rate: $${Math.round(result.hourlyRate)}/hr ($${Math.round(result.dayRate)}/day)
• Standard Project Quote: $${Math.round(result.projectQuote).toLocaleString()}
• Rush / Priority Quote (+25%): $${Math.round(result.rushProjectQuote).toLocaleString()}`;

  async function handleCopyQuote() {
    try {
      await navigator.clipboard.writeText(quoteSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Inputs */}
      <div className="space-y-5 lg:col-span-6">
        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">
              Target Annual Take-Home Income ($)
            </label>
            <span className="text-sm font-bold text-indigo-700">
              ${targetIncome.toLocaleString()}/yr
            </span>
          </div>
          <input
            type="range"
            min={25000}
            max={300000}
            step={5000}
            value={targetIncome}
            onChange={(e) => setTargetIncome(Number(e.target.value))}
            className="mt-2 w-full accent-indigo-600"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-slate-700">
              Effective Tax + Self-Employment Rate (%)
            </label>
            <input
              type="number"
              min={0}
              max={60}
              value={taxRate}
              onChange={(e) => setTaxRate(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">
              Annual Business Expenses ($)
            </label>
            <input
              type="number"
              min={0}
              step={500}
              value={annualExpenses}
              onChange={(e) => setAnnualExpenses(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">
              Unpaid Vacation / Sick Weeks per Year
            </label>
            <input
              type="number"
              min={0}
              max={30}
              value={weeksOff}
              onChange={(e) => setWeeksOff(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">
              Realistic Billable Hours / Week
            </label>
            <input
              type="number"
              min={5}
              max={60}
              value={billableHoursPerWeek}
              onChange={(e) => setBillableHoursPerWeek(Number(e.target.value) || 1)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Most solo freelancers bill 20–28 hrs/week (rest is sales &amp; admin).
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <label className="text-xs font-semibold text-slate-700">
            Client Project Scope (Estimated Hours)
          </label>
          <input
            type="number"
            min={1}
            max={2000}
            value={projectHours}
            onChange={(e) => setProjectHours(Number(e.target.value) || 1)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold"
          />
        </div>
      </div>

      {/* Results */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:col-span-6">
        <div className="flex items-baseline justify-between border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Minimum Profitable Hourly Rate
            </p>
            <p className="mt-1 text-4xl font-extrabold tracking-tight text-indigo-700">
              ${Math.round(result.hourlyRate)}
              <span className="text-lg font-semibold text-slate-500">/hr</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Day Rate (8h)
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              ${Math.round(result.dayRate).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-white p-3.5 shadow-xs">
            <div className="text-xs text-slate-500">Required Annual Gross</div>
            <div className="mt-1 text-lg font-bold text-slate-900">
              ${Math.round(result.requiredAnnualGross).toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl bg-white p-3.5 shadow-xs">
            <div className="text-xs text-slate-500">Monthly Billing Target</div>
            <div className="mt-1 text-lg font-bold text-slate-900">
              ${Math.round(result.monthlyGrossTarget).toLocaleString()}/mo
            </div>
          </div>
          <div className="rounded-xl bg-white p-3.5 shadow-xs">
            <div className="text-xs text-slate-500">{projectHours}h Standard Quote</div>
            <div className="mt-1 text-lg font-bold text-emerald-600">
              ${Math.round(result.projectQuote).toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl bg-white p-3.5 shadow-xs">
            <div className="text-xs text-slate-500">{projectHours}h Rush Quote (+25%)</div>
            <div className="mt-1 text-lg font-bold text-amber-600">
              ${Math.round(result.rushProjectQuote).toLocaleString()}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Copy-Ready Client Proposal Block
            </span>
            <button
              type="button"
              onClick={handleCopyQuote}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied!" : "Copy Quote"}
            </button>
          </div>
          <pre className="mt-2.5 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-700">
            {quoteSummary}
          </pre>
        </div>
      </div>
    </div>
  );
}
