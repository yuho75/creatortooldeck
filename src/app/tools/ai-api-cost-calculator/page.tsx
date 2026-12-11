import type { Metadata } from "next";
import { getToolBySlug } from "@/config/site";
import { ToolPageShell } from "@/components/ToolPageShell";
import { AiApiCostCalculator } from "@/components/tools/AiApiCostCalculator";

const tool = getToolBySlug("ai-api-cost-calculator")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
  keywords: tool.keywords,
};

export default function AiApiCostPage() {
  return (
    <ToolPageShell
      tool={tool}
      howItWorksTitle="How LLM Token Pricing & Prompt Caching Shape Your Monthly AI Bill"
      howItWorksParagraphs={[
        "When building SaaS apps, RAG chatbots, or automated content pipelines, choosing the wrong LLM tier can inflate your monthly cloud bill by 10x to 25x without noticeably improving output quality.",
        "Modern AI providers charge separately for input tokens (your system instructions, user prompt, and retrieved context) and output tokens (the model's generated response), where output tokens typically cost 4x to 8x more than input tokens.",
        "This calculator compares real monthly and annual bills across leading OpenAI, Google Gemini, Anthropic Claude, and DeepSeek models side by side—including prompt-caching discounts for repeated system prompts.",
      ]}
      formulaNotes={[
        "Monthly Requests = Daily API Requests × 30 days.",
        "Uncached Input Cost = (Monthly Input Tokens × (1 − Cache Hit Rate) ÷ 1,000,000) × Input Rate.",
        "Cached Input Cost = (Monthly Input Tokens × Cache Hit Rate ÷ 1,000,000) × Cached Input Rate.",
        "Output Cost = (Monthly Output Tokens ÷ 1,000,000) × Output Rate.",
        "Rough token conversion rule: 1,000 English tokens ≈ 750 words.",
      ]}
      faqs={[
        {
          question: "How can I cut my AI API bill by 70%+ without losing quality?",
          answer:
            "Use model routing: send classification, extraction, and first drafts to fast budget models (like Gemini 2.5 Flash or GPT-4.1 mini), and reserve flagship models (Claude Sonnet 4, Gemini 2.5 Pro, GPT-4.1) strictly for complex reasoning steps.",
        },
        {
          question: "How does prompt caching save money?",
          answer:
            "When your app sends the same long system instructions, schema definitions, or reference documents on every request, prompt caching discounts repeated input tokens by 75% to 90%.",
        },
        {
          question: "Are the pricing rates updated regularly?",
          answer:
            "Yes. Rates reflect standard published pay-as-you-go API list prices per 1 million tokens. Always verify enterprise volume tiers or batch-API 50% discounts on each provider's billing page.",
        },
      ]}
    >
      <AiApiCostCalculator />
    </ToolPageShell>
  );
}
