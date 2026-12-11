import type { Metadata } from "next";
import { getToolBySlug } from "@/config/site";
import { ToolPageShell } from "@/components/ToolPageShell";
import { EcommerceMarginCalculator } from "@/components/tools/EcommerceMarginCalculator";

const tool = getToolBySlug("ecommerce-margin-calculator")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
  keywords: tool.keywords,
};

export default function EcommerceMarginPage() {
  return (
    <ToolPageShell
      tool={tool}
      howItWorksTitle="How to Calculate True E-Commerce Profit Margins & Break-Even ROAS"
      howItWorksParagraphs={[
        "Many online sellers underestimate how quickly marketplace fees, payment processing rates, shipping subsidies, and customer acquisition costs eat into top-line revenue. A $35 product with $11 COGS looks like a 68% gross margin on paper—until 15% referral fees, fulfillment charges, and $4 ad spend shrink net profit below 20%.",
        "This calculator computes both your real net profit per order and your Break-Even ROAS (Return on Ad Spend). Break-Even ROAS tells you the exact minimum ad return you must hit on Meta, TikTok, or Google Ads before every additional sale starts losing money.",
        "Use the cross-platform comparison table below the calculator to instantly see whether selling the same SKU on Shopify, Etsy US/UK, eBay, or Amazon FBA leaves more profit in your pocket.",
      ]}
      formulaNotes={[
        "Gross Revenue = Selling Price + Shipping Charged to Buyer (most marketplaces charge percentage fees on both item price and shipping).",
        "Net Profit = Gross Revenue − Platform & Payment Fees − COGS − Actual Shipping Cost − Fulfillment Fee − Ad Spend.",
        "Net Profit Margin (%) = (Net Profit ÷ Gross Revenue) × 100.",
        "Break-Even ROAS = Gross Revenue ÷ (Net Profit + Ad Spend per Order).",
      ]}
      faqs={[
        {
          question: "Does Etsy charge its 6.5% transaction fee on shipping too?",
          answer:
            "Yes. Etsy applies its 6.5% transaction fee and Etsy Payments processing percentage to the total order amount, including the shipping price charged to the buyer.",
        },
        {
          question: "What is a healthy net profit margin for Etsy or Shopify stores?",
          answer:
            "Most sustainable independent e-commerce stores target at least a 20% to 35% net profit margin after all fees, shipping, and ad costs. Below 15%, small swings in ad CPC or shipping rates can quickly turn orders unprofitable.",
        },
        {
          question: "How do I use Break-Even ROAS when running Meta or TikTok Ads?",
          answer:
            "If your Break-Even ROAS is 2.50x, your ad campaigns must generate more than $2.50 in gross revenue for every $1.00 spent on ads to produce net profit.",
        },
      ]}
    >
      <EcommerceMarginCalculator />
    </ToolPageShell>
  );
}
