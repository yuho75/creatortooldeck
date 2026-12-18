// Pure calculation logic shared between live browser tools AND the /admin AI simulation generator
// This guarantees 0% hallucinated math in generated blog posts!

export type EcommercePlatformKey =
  | "etsy_us"
  | "etsy_uk"
  | "shopify_basic"
  | "amazon_fba"
  | "ebay_us"
  | "tiktok_shop"
  | "depop_us"
  | "poshmark_us"
  | "whatnot_us"
  | "mercari_us"
  | "vinted_us"
  | "gumroad_direct"
  | "paddle_mor";

export interface PlatformFeePreset {
  key: EcommercePlatformKey;
  label: string;
  referralPct: number; // % of order total
  paymentPct: number; // % payment processing
  paymentFixed: number; // fixed $ per order
  listingFee: number; // fixed $ listing fee
  defaultFulfillmentFee: number; // FBA/pick-pack estimate
  notes: string;
}

export const ECOMMERCE_PLATFORMS: Record<EcommercePlatformKey, PlatformFeePreset> = {
  etsy_us: {
    key: "etsy_us",
    label: "Etsy (US Seller)",
    referralPct: 6.5,
    paymentPct: 3.0,
    paymentFixed: 0.25,
    listingFee: 0.2,
    defaultFulfillmentFee: 0,
    notes: "6.5% transaction fee + 3% + $0.25 Etsy Payments + $0.20 listing fee.",
  },
  etsy_uk: {
    key: "etsy_uk",
    label: "Etsy (UK Seller)",
    referralPct: 6.5,
    paymentPct: 4.0,
    paymentFixed: 0.25,
    listingFee: 0.2,
    defaultFulfillmentFee: 0,
    notes: "6.5% transaction fee + 4% + £0.20 (~$0.25) payment processing + $0.20 listing.",
  },
  shopify_basic: {
    key: "shopify_basic",
    label: "Shopify (Basic Plan)",
    referralPct: 0,
    paymentPct: 2.9,
    paymentFixed: 0.3,
    listingFee: 0,
    defaultFulfillmentFee: 0,
    notes: "0% transaction fee with Shopify Payments + 2.9% + $0.30 online card rate.",
  },
  amazon_fba: {
    key: "amazon_fba",
    label: "Amazon FBA (Standard)",
    referralPct: 15.0,
    paymentPct: 0,
    paymentFixed: 0,
    listingFee: 0,
    defaultFulfillmentFee: 4.25,
    notes: "15% standard referral fee + estimated $4.25 small/standard FBA fulfillment fee.",
  },
  ebay_us: {
    key: "ebay_us",
    label: "eBay (US Standard)",
    referralPct: 13.25,
    paymentPct: 0,
    paymentFixed: 0.4,
    listingFee: 0,
    defaultFulfillmentFee: 0,
    notes: "13.25% final value fee + $0.40 per-order fee (most categories).",
  },
  tiktok_shop: {
    key: "tiktok_shop",
    label: "TikTok Shop (US)",
    referralPct: 6.0,
    paymentPct: 0,
    paymentFixed: 0,
    listingFee: 0,
    defaultFulfillmentFee: 0,
    notes: "6% standard TikTok Shop US referral fee (excludes optional creator affiliate commission).",
  },
  depop_us: {
    key: "depop_us",
    label: "Depop (US Seller)",
    referralPct: 0,
    paymentPct: 3.3,
    paymentFixed: 0.45,
    listingFee: 0,
    defaultFulfillmentFee: 0,
    notes: "0% Depop selling fee (US update) + 3.3% + $0.45 Depop Payments processing fee.",
  },
  poshmark_us: {
    key: "poshmark_us",
    label: "Poshmark (US)",
    referralPct: 20.0,
    paymentPct: 0,
    paymentFixed: 0,
    listingFee: 0,
    defaultFulfillmentFee: 0,
    notes: "Flat 20% commission on sales of $15+ (flat $2.95 fee on orders under $15).",
  },
  whatnot_us: {
    key: "whatnot_us",
    label: "Whatnot (US Seller)",
    referralPct: 8.0,
    paymentPct: 2.9,
    paymentFixed: 0.3,
    listingFee: 0,
    defaultFulfillmentFee: 0,
    notes: "8% commission on item price only (0% over $1,500 on select categories) + 2.9% + $0.30 payment processing on total order.",
  },
  mercari_us: {
    key: "mercari_us",
    label: "Mercari (US Seller)",
    referralPct: 10.0,
    paymentPct: 0,
    paymentFixed: 0,
    listingFee: 0,
    defaultFulfillmentFee: 0,
    notes: "Flat 10% selling fee on item price + buyer-paid shipping; $0 payment processing fee (buyers pay separate 3.6% protection fee).",
  },
  vinted_us: {
    key: "vinted_us",
    label: "Vinted (Private Seller)",
    referralPct: 0,
    paymentPct: 0,
    paymentFixed: 0,
    listingFee: 0,
    defaultFulfillmentFee: 0,
    notes: "0% seller commission and $0 payment processing fee — private sellers keep 100% of item price (buyer pays Buyer Protection fee).",
  },
  gumroad_direct: {
    key: "gumroad_direct",
    label: "Gumroad (Direct Sales)",
    referralPct: 10.0,
    paymentPct: 2.9,
    paymentFixed: 0.8,
    listingFee: 0,
    defaultFulfillmentFee: 0,
    notes: "10% + $0.50 Gumroad fee + ~2.9% + $0.30 card processing on direct links (Merchant of Record tax/VAT included; Discover sales are 30%).",
  },
  paddle_mor: {
    key: "paddle_mor",
    label: "Paddle / MoR (Digital)",
    referralPct: 5.0,
    paymentPct: 0,
    paymentFixed: 0.5,
    listingFee: 0,
    defaultFulfillmentFee: 0,
    notes: "5% + $0.50 all-in Merchant of Record fee (payment processing & global VAT/sales tax included — top Lemon Squeezy migration alternative).",
  },
};

export interface EcommerceMarginInput {
  platform: EcommercePlatformKey;
  sellingPrice: number;
  shippingCharged: number;
  productCost: number;
  shippingCost: number;
  adCostPerOrder: number;
  fulfillmentFee: number;
  offsiteAdsPct?: number; // optional Etsy offsite ads 12% or 15%
}

export interface EcommerceMarginResult {
  grossRevenue: number;
  platformFees: number;
  totalCosts: number;
  netProfit: number;
  profitMarginPct: number;
  roiPct: number;
  breakEvenRoas: number;
  breakEvenPrice: number;
}

export function calculateEcommerceMargin(input: EcommerceMarginInput): EcommerceMarginResult {
  const preset = ECOMMERCE_PLATFORMS[input.platform];
  const grossRevenue = Math.max(0, input.sellingPrice + input.shippingCharged);
  const variableFeeRate =
    (preset.referralPct + preset.paymentPct + (input.offsiteAdsPct || 0)) / 100;
  const fixedPlatformFees =
    preset.paymentFixed + preset.listingFee + Math.max(0, input.fulfillmentFee);

  // Platform-specific verified fee rules:
  // - Poshmark: flat $2.95 under $15, 20% at $15+
  // - Whatnot: 8% commission on item price ONLY (capped at $1,500 item portion for eligible categories) + 2.9% + $0.30 processing on total order
  let platformFees: number;
  if (input.platform === "poshmark_us" && input.sellingPrice < 15 && input.sellingPrice > 0) {
    platformFees = 2.95 + Math.max(0, input.fulfillmentFee);
  } else if (input.platform === "whatnot_us") {
    const commissionableItem = Math.min(Math.max(0, input.sellingPrice), 1500);
    const commission = commissionableItem * (preset.referralPct / 100);
    const processing = grossRevenue * (preset.paymentPct / 100) + preset.paymentFixed;
    platformFees = commission + processing + Math.max(0, input.fulfillmentFee);
  } else {
    platformFees = grossRevenue * variableFeeRate + fixedPlatformFees;
  }
  const baseCosts =
    Math.max(0, input.productCost) +
    Math.max(0, input.shippingCost) +
    Math.max(0, input.adCostPerOrder);

  const totalCosts = platformFees + baseCosts;
  const netProfit = grossRevenue - totalCosts;
  const profitMarginPct = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : 0;
  const investedCost = Math.max(0.01, input.productCost + input.shippingCost + input.adCostPerOrder);
  const roiPct = (netProfit / investedCost) * 100;

  // Profit before ad spend determines Break-Even ROAS
  const profitBeforeAds = netProfit + Math.max(0, input.adCostPerOrder);
  const breakEvenRoas = profitBeforeAds > 0 ? grossRevenue / profitBeforeAds : 0;

  // Break-even selling price (keeping shippingCharged constant)
  const denominator = Math.max(0.05, 1 - variableFeeRate);
  const requiredGross = (fixedPlatformFees + baseCosts) / denominator;
  const breakEvenPrice = Math.max(0, requiredGross - input.shippingCharged);

  return {
    grossRevenue,
    platformFees,
    totalCosts,
    netProfit,
    profitMarginPct,
    roiPct,
    breakEvenRoas,
    breakEvenPrice,
  };
}

// ==========================================
// 2. Freelance Hourly Rate & Project Quote
// ==========================================
export interface FreelanceRateInput {
  targetAnnualNetIncome: number;
  effectiveTaxRatePct: number;
  annualExpenses: number;
  weeksOffPerYear: number;
  billableHoursPerWeek: number;
  projectHours: number;
}

export interface FreelanceRateResult {
  requiredAnnualGross: number;
  billableWeeks: number;
  annualBillableHours: number;
  hourlyRate: number;
  dayRate: number;
  monthlyGrossTarget: number;
  projectQuote: number;
  rushProjectQuote: number;
}

export function calculateFreelanceRate(input: FreelanceRateInput): FreelanceRateResult {
  const taxMultiplier = Math.max(0.2, 1 - Math.min(70, Math.max(0, input.effectiveTaxRatePct)) / 100);
  const requiredPreTaxProfit = input.targetAnnualNetIncome / taxMultiplier;
  const requiredAnnualGross = requiredPreTaxProfit + Math.max(0, input.annualExpenses);
  const billableWeeks = Math.max(1, 52 - Math.min(40, Math.max(0, input.weeksOffPerYear)));
  const annualBillableHours = Math.max(1, billableWeeks * Math.max(1, input.billableHoursPerWeek));

  const hourlyRate = requiredAnnualGross / annualBillableHours;
  const dayRate = hourlyRate * 8;
  const monthlyGrossTarget = requiredAnnualGross / 12;
  const projectQuote = hourlyRate * Math.max(1, input.projectHours);
  const rushProjectQuote = projectQuote * 1.25;

  return {
    requiredAnnualGross,
    billableWeeks,
    annualBillableHours,
    hourlyRate,
    dayRate,
    monthlyGrossTarget,
    projectQuote,
    rushProjectQuote,
  };
}

// ==========================================
// 3. AI API Token & Monthly Cost Comparison
// ==========================================
export interface AiModelPricing {
  id: string;
  provider: "OpenAI" | "Google" | "Anthropic" | "DeepSeek";
  name: string;
  tier: "Flagship" | "Balanced" | "Budget";
  inputPer1M: number; // USD per 1M input tokens
  outputPer1M: number; // USD per 1M output tokens
  cachedInputPer1M: number; // USD per 1M cached input tokens
}

export const AI_MODEL_PRICING: AiModelPricing[] = [
  {
    id: "gemini-2.5-flash",
    provider: "Google",
    name: "Gemini 2.5 Flash",
    tier: "Budget",
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    cachedInputPer1M: 0.0375,
  },
  {
    id: "gemini-2.5-pro",
    provider: "Google",
    name: "Gemini 2.5 Pro",
    tier: "Flagship",
    inputPer1M: 1.25,
    outputPer1M: 10.0,
    cachedInputPer1M: 0.3125,
  },
  {
    id: "gpt-4.1-mini",
    provider: "OpenAI",
    name: "GPT-4.1 mini",
    tier: "Budget",
    inputPer1M: 0.4,
    outputPer1M: 1.6,
    cachedInputPer1M: 0.1,
  },
  {
    id: "gpt-4.1",
    provider: "OpenAI",
    name: "GPT-4.1",
    tier: "Flagship",
    inputPer1M: 2.0,
    outputPer1M: 8.0,
    cachedInputPer1M: 0.5,
  },
  {
    id: "claude-sonnet-4",
    provider: "Anthropic",
    name: "Claude Sonnet 4",
    tier: "Flagship",
    inputPer1M: 3.0,
    outputPer1M: 15.0,
    cachedInputPer1M: 0.3,
  },
  {
    id: "claude-haiku-3.5",
    provider: "Anthropic",
    name: "Claude Haiku 3.5",
    tier: "Balanced",
    inputPer1M: 0.8,
    outputPer1M: 4.0,
    cachedInputPer1M: 0.08,
  },
  {
    id: "deepseek-v3",
    provider: "DeepSeek",
    name: "DeepSeek Chat (V3)",
    tier: "Budget",
    inputPer1M: 0.27,
    outputPer1M: 1.1,
    cachedInputPer1M: 0.07,
  },
];

export interface AiCostInput {
  requestsPerDay: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  cacheHitRatePct: number;
}

export interface AiModelCostRow {
  model: AiModelPricing;
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  costPerRequest: number;
  monthlyCost: number;
  annualCost: number;
}

export function calculateAiApiCosts(input: AiCostInput): AiModelCostRow[] {
  const monthlyRequests = Math.max(1, input.requestsPerDay) * 30;
  const monthlyInputTokens = monthlyRequests * Math.max(0, input.avgInputTokens);
  const monthlyOutputTokens = monthlyRequests * Math.max(0, input.avgOutputTokens);
  const cacheFraction = Math.min(100, Math.max(0, input.cacheHitRatePct)) / 100;

  return AI_MODEL_PRICING.map((model) => {
    const uncachedInputCost =
      ((monthlyInputTokens * (1 - cacheFraction)) / 1_000_000) * model.inputPer1M;
    const cachedInputCost =
      ((monthlyInputTokens * cacheFraction) / 1_000_000) * model.cachedInputPer1M;
    const outputCost = (monthlyOutputTokens / 1_000_000) * model.outputPer1M;

    const monthlyCost = uncachedInputCost + cachedInputCost + outputCost;
    const costPerRequest = monthlyCost / monthlyRequests;

    return {
      model,
      monthlyInputTokens,
      monthlyOutputTokens,
      costPerRequest,
      monthlyCost,
      annualCost: monthlyCost * 12,
    };
  }).sort((a, b) => a.monthlyCost - b.monthlyCost);
}

/**
 * Generates deterministic Markdown simulation tables from our TypeScript calculators
 * dynamically matched to numbers mentioned in the target keyword (e.g. "$50", "$25", "$75,000", "5,000")
 * so the /admin AI draft engine NEVER produces mismatched title vs table numbers.
 */
export function buildVerifiedSimulationMarkdown(toolSlug: string, keyword = ""): string {
  const ecomSlugMap: Record<string, EcommercePlatformKey[]> = {
    "ecommerce-margin-calculator": ["shopify_basic", "etsy_us", "ebay_us", "amazon_fba"],
    "mercari-fee-calculator": ["mercari_us", "depop_us", "vinted_us", "poshmark_us", "ebay_us"],
    "whatnot-fee-calculator": ["whatnot_us", "ebay_us", "mercari_us", "poshmark_us", "shopify_basic"],
    "vinted-seller-profit-calculator": ["vinted_us", "depop_us", "mercari_us", "poshmark_us", "ebay_us"],
    "gumroad-vs-paddle-fee-calculator": ["paddle_mor", "gumroad_direct", "shopify_basic"],
    "etsy-fee-calculator": ["etsy_us", "shopify_basic", "ebay_us", "amazon_fba"],
    "ebay-fee-calculator": ["ebay_us", "mercari_us", "whatnot_us", "poshmark_us", "shopify_basic"],
    "depop-fee-calculator": ["depop_us", "vinted_us", "mercari_us", "poshmark_us"],
    "poshmark-fee-calculator": ["poshmark_us", "depop_us", "mercari_us", "vinted_us", "ebay_us"],
    "shopify-profit-calculator": ["shopify_basic", "etsy_us", "ebay_us", "amazon_fba"],
    "amazon-fba-margin-calculator": ["amazon_fba", "shopify_basic", "etsy_us", "ebay_us"],
  };

  if (ecomSlugMap[toolSlug]) {
    const priceMatch = keyword.match(/\$\s*(\d+(?:\.\d+)?)/);
    const sellingPrice = priceMatch ? Math.max(5, Number(priceMatch[1])) : 40;
    const isDigital = toolSlug === "gumroad-vs-paddle-fee-calculator";
    const isResale = ["mercari-fee-calculator", "whatnot-fee-calculator", "vinted-seller-profit-calculator", "depop-fee-calculator", "poshmark-fee-calculator"].includes(toolSlug);
    const shippingCharged = isDigital ? 0 : isResale ? 0 : 5;
    const productCost = isDigital ? 0 : Number((sellingPrice * 0.3).toFixed(2));
    const shippingCost = isDigital ? 0 : isResale ? 0 : 4.5;
    const adMatch = keyword.match(/\$(\d+(?:\.\d+)?)\s*ad/i);
    const adCostPerOrder = adMatch ? Number(adMatch[1]) : isResale || isDigital ? 0 : Number((sellingPrice * 0.12).toFixed(2));

    const scenarios = ecomSlugMap[toolSlug];
    const rows = scenarios.map((platform) => {
      const r = calculateEcommerceMargin({
        platform,
        sellingPrice,
        shippingCharged,
        productCost,
        shippingCost,
        adCostPerOrder,
        fulfillmentFee: ECOMMERCE_PLATFORMS[platform].defaultFulfillmentFee,
      });
      return `| ${ECOMMERCE_PLATFORMS[platform].label} | $${r.grossRevenue.toFixed(2)} | $${r.platformFees.toFixed(2)} | $${r.netProfit.toFixed(2)} | ${r.profitMarginPct.toFixed(1)}% | ${r.breakEvenRoas.toFixed(2)}x |`;
    });
    return [
      `Verified Simulation ($${sellingPrice} item, $${shippingCharged} buyer-paid shipping included in gross, $${productCost} sourcing/COGS, $${shippingCost.toFixed(2)} seller shipping subsidy, $${adCostPerOrder} ad spend):`,
      "| Platform | Gross Revenue | Platform Fees | Net Profit | Net Margin | Break-Even ROAS |",
      "| --- | ---: | ---: | ---: | ---: | ---: |",
      ...rows,
    ].join("\n");
  }

  if (toolSlug === "freelance-rate-calculator" || toolSlug.includes("freelance") || toolSlug.includes("consultant")) {
    const incomeMatch = keyword.match(/\$\s*(\d{2,3}),?(\d{3})/);
    const extracted = incomeMatch ? Number(`${incomeMatch[1]}${incomeMatch[2]}`) : null;
    const baseIncomes = [60000, 85000, 110000, 150000];
    const incomes =
      extracted && !baseIncomes.includes(extracted)
        ? [...baseIncomes.slice(0, 3), extracted].sort((a, b) => a - b)
        : baseIncomes;

    const rows = incomes.map((income) => {
      const r = calculateFreelanceRate({
        targetAnnualNetIncome: income,
        effectiveTaxRatePct: 28,
        annualExpenses: 6000,
        weeksOffPerYear: 4,
        billableHoursPerWeek: 25,
        projectHours: 40,
      });
      return `| $${income.toLocaleString()} | $${Math.round(r.requiredAnnualGross).toLocaleString()} | $${r.hourlyRate.toFixed(0)}/hr | $${r.dayRate.toFixed(0)}/day | $${Math.round(r.projectQuote).toLocaleString()} |`;
    });
    return [
      "Verified Simulation (28% tax, $6,000 expenses, 4 weeks off, 25 billable hrs/week, 40-hr project):",
      "| Target Net Income | Required Gross | Hourly Rate | Day Rate | 40-Hr Project Quote |",
      "| ---: | ---: | ---: | ---: | ---: |",
      ...rows,
    ].join("\n");
  }

  if (toolSlug === "ai-api-cost-calculator") {
    const reqMatch = keyword.match(/(\d{1,3}),?(\d{3})\s*(?:user|request|call)/i);
    const requestsPerDay = reqMatch ? Number(`${reqMatch[1]}${reqMatch[2]}`) : 1000;
    const cacheMatch = keyword.match(/(\d{1,2})%\s*cache/i);
    const cacheHitRatePct = cacheMatch ? Number(cacheMatch[1]) : 25;

    const rows = calculateAiApiCosts({
      requestsPerDay,
      avgInputTokens: 1500,
      avgOutputTokens: 600,
      cacheHitRatePct,
    }).map(
      (r) =>
        `| ${r.model.name} (${r.model.provider}) | $${r.model.inputPer1M.toFixed(2)} | $${r.model.outputPer1M.toFixed(2)} | $${r.monthlyCost.toFixed(2)} | $${r.annualCost.toFixed(0)} |`
    );
    return [
      `Verified Simulation (${requestsPerDay.toLocaleString()} requests/day, 1,500 input tokens, 600 output tokens, ${cacheHitRatePct}% cache hit):`,
      "| Model | Input / 1M | Output / 1M | Monthly Cost | Annual Cost |",
      "| --- | ---: | ---: | ---: | ---: |",
      ...rows,
    ].join("\n");
  }

  return "Browser-local visual utility simulation: 1080x1920px (9:16 vertical HD) standard safe-zone margins and 300 DPI print thresholds.";
}
