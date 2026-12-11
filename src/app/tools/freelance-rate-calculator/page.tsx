import type { Metadata } from "next";
import { getToolBySlug } from "@/config/site";
import { ToolPageShell } from "@/components/ToolPageShell";
import { FreelanceRateCalculator } from "@/components/tools/FreelanceRateCalculator";

const tool = getToolBySlug("freelance-rate-calculator")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
  keywords: tool.keywords,
};

export default function FreelanceRatePage() {
  return (
    <ToolPageShell
      tool={tool}
      howItWorksTitle="Why Dividing a Full-Time Salary by 2,080 Hours Underprices Your Freelance Work"
      howItWorksParagraphs={[
        "The single biggest pricing mistake new freelancers and consultants make is dividing their desired salary by 2,080 hours (40 hours × 52 weeks). Full-time employees receive employer-paid payroll taxes, health insurance, software licenses, and paid vacation—while independent contractors cover all of those out of gross revenue.",
        "On top of taxes and overhead, solo freelancers rarely bill 40 hours per week. Lead generation, writing proposals, invoicing, bookkeeping, and client discovery calls typically consume 30% to 40% of your workweek, leaving roughly 22 to 28 true billable hours.",
        "This calculator reverse-engineers your minimum sustainable hourly rate, day rate, and fixed-fee project quote from your desired net take-home pay so you never accidentally work below minimum profit.",
      ]}
      formulaNotes={[
        "Required Pre-Tax Profit = Target Net Take-Home Income ÷ (1 − Effective Tax Rate).",
        "Required Annual Gross Revenue = Required Pre-Tax Profit + Annual Business Expenses.",
        "Annual Billable Hours = (52 − Weeks Off) × Realistic Billable Hours per Week.",
        "Minimum Hourly Rate = Required Annual Gross Revenue ÷ Annual Billable Hours.",
        "Rush / Priority Quote adds a standard 25% expedited-delivery buffer.",
      ]}
      faqs={[
        {
          question: "How many billable hours per week should a solo freelancer expect?",
          answer:
            "For most independent designers, developers, writers, and consultants, 25 billable hours per week is a realistic long-term average. Using 35–40 hours usually leads to burnout or chronic undercharging.",
        },
        {
          question: "Should I quote clients hourly or by fixed project fee?",
          answer:
            "Calculate your internal baseline using this hourly formula, then present a fixed project quote (with a 15–25% scope buffer) to clients whenever deliverables are well-defined. Fixed quotes reward efficiency as you get faster.",
        },
        {
          question: "What should I include in Annual Business Expenses?",
          answer:
            "Include software subscriptions (Figma, Adobe, AI tools, hosting), health insurance, accounting/bookkeeping fees, laptop depreciation, coworking or home-office costs, and professional liability insurance.",
        },
      ]}
    >
      <FreelanceRateCalculator />
    </ToolPageShell>
  );
}
