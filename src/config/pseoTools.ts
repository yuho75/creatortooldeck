import type { EcommercePlatformKey } from "@/lib/calculators";
import type { FaqItem } from "@/components/ToolPageShell";
import type { ToolMeta } from "@/config/site";

export type PseoToolKind =
  | { kind: "ecommerce"; platform: EcommercePlatformKey; defaultPrice: number }
  | { kind: "safezone"; platform: "tiktok" | "reels" | "shorts" }
  | { kind: "ai_api"; provider: "OpenAI" | "Google" | "Anthropic" | "DeepSeek" }
  | { kind: "sponsorship" }
  | { kind: "tiktok_affiliate" };

export interface PseoToolSpec extends ToolMeta {
  config: PseoToolKind;
  howItWorksTitle: string;
  howItWorksParagraphs: string[];
  formulaNotes: string[];
  faqs: FaqItem[];
}

export const pseoTools: PseoToolSpec[] = [
  // ================= E-COMMERCE & RESELLER (8) =================
  {
    slug: "etsy-us-fee-calculator",
    name: "Etsy Fee & Profit Calculator (US Sellers, 2026)",
    shortName: "Etsy US Fee Calc",
    category: "E-Commerce",
    badge: "Etsy US",
    tagline:
      "Calculate exact 2026 Etsy US transaction, listing, payment processing, and Offsite Ads fees plus Break-Even ROAS.",
    description:
      "Free 2026 Etsy US seller fee calculator. Instantly compute 6.5% transaction fees, 3% + $0.25 Etsy Payments, $0.20 listing fees, optional 12%/15% Offsite Ads, net profit, and Break-Even ROAS.",
    keywords: [
      "etsy fee calculator 2026",
      "etsy us profit calculator",
      "etsy offsite ads fee calculator",
      "how much does etsy take per sale",
    ],
    config: { kind: "ecommerce", platform: "etsy_us", defaultPrice: 40 },
    howItWorksTitle: "How Etsy US Seller Fees Work in 2026",
    howItWorksParagraphs: [
      "Every US Etsy order triggers three separate fees: a $0.20 listing fee, a 6.5% transaction fee applied to both item price and buyer-paid shipping, and a 3% + $0.25 Etsy Payments processing fee. When sellers forget that percentage fees apply to shipping too, actual take-home margin routinely drops 3% to 6% below expectations.",
      "If a sale arrives through Etsy Offsite Ads, Etsy deducts an additional 15% (for shops under $10,000/year, optional) or 12% (mandatory once annual revenue passes $10,000). Use the Offsite Ads toggle above to stress-test whether your pricing still stays profitable on attributed orders.",
      "Compare your exact SKU side by side against Shopify, TikTok Shop, Depop, eBay, and Amazon FBA in the live table below the calculator to see if multi-channel pricing adjustments are warranted.",
    ],
    formulaNotes: [
      "Etsy US Transaction Fee = 6.5% × (Selling Price + Buyer Shipping).",
      "Etsy Payments Processing Fee = (3.0% × Gross Order) + $0.25.",
      "Listing Fee = $0.20 per item sold (renews automatically on multi-quantity listings).",
      "Optional Offsite Ads Fee = 12% or 15% of gross order total when attributed.",
    ],
    faqs: [
      {
        question: "What total percentage does Etsy US take on a $40 order?",
        answer:
          "Without Offsite Ads, Etsy US takes 9.5% plus $0.45 in fixed fees ($0.20 listing + $0.25 payment processing). On a $40 gross order, total Etsy fees equal $4.25, or about 10.6%.",
      },
      {
        question: "Should I offer free shipping on Etsy US?",
        answer:
          "Because Etsy charges its 9.5% combined percentage fee on both item price and shipping, rolling a $5 shipping cost into your item price results in the exact same Etsy fee while often lifting conversion rate in Etsy search.",
      },
      {
        question: "When do Etsy Offsite Ads become mandatory?",
        answer:
          "Once your shop exceeds $10,000 USD in sales over any rolling 12-month period, Etsy automatically enrolls your shop at the discounted 12% Offsite Ads rate on ad-attributed orders only.",
      },
    ],
  },
  {
    slug: "etsy-uk-fee-calculator",
    name: "Etsy UK Fee & Profit Margin Calculator (2026)",
    shortName: "Etsy UK Fee Calc",
    category: "E-Commerce",
    badge: "Etsy UK",
    tagline:
      "Calculate Etsy UK 6.5% transaction fees, 4% payment processing, listing charges, and real net profit per order.",
    description:
      "Free 2026 Etsy UK seller fee calculator with 6.5% transaction fee, 4% + £0.20 payment processing, listing fee, and Offsite Ads margin stress testing.",
    keywords: [
      "etsy uk fee calculator",
      "etsy uk seller fees 2026",
      "etsy uk profit margin calculator",
      "etsy payment processing fee uk",
    ],
    config: { kind: "ecommerce", platform: "etsy_uk", defaultPrice: 35 },
    howItWorksTitle: "Why Etsy UK Payment Processing Costs Slightly More Than Etsy US",
    howItWorksParagraphs: [
      "UK-based Etsy sellers pay the same 6.5% transaction fee and $0.20 listing charge as US sellers, but Etsy Payments in the United Kingdom carries a 4% + £0.20 payment processing rate rather than the US 3% rate. That extra 1% adds up quickly on high-volume handmade or print-on-demand stores.",
      "Additionally, if you list in GBP while sourcing blanks in USD or selling internationally to US buyers, currency conversion spreads (2.5% when listing and bank currencies differ) can silently compress margins further.",
      "Plug your item price, Royal Mail postage cost, and ad spend above to see your real take-home margin and minimum Break-Even ROAS before launching Etsy Ads.",
    ],
    formulaNotes: [
      "Etsy UK Transaction Fee = 6.5% of item price plus buyer postage.",
      "Etsy UK Payment Processing = 4.0% + fixed per-order payment fee (~£0.20 / $0.25 equivalent).",
      "Listing Fee = $0.20 USD equivalent per sale (billed in GBP at checkout exchange rate).",
      "Offsite Ads = Optional 15% under $10k/yr or mandatory 12% above $10k/yr.",
    ],
    faqs: [
      {
        question: "Why is Etsy's UK payment processing fee 4%?",
        answer:
          "Etsy sets regional Etsy Payments rates by country banking infrastructure. UK sellers are billed 4% + £0.20 per transaction plus VAT on seller fees if not VAT-registered with a valid UK VAT ID.",
      },
      {
        question: "Does Etsy UK charge VAT on seller fees?",
        answer:
          "If you are not VAT registered, Etsy adds 20% UK VAT on top of its seller fees (not the whole order—only on the fee amount), which adds roughly an extra 2% of total order value.",
      },
      {
        question: "How do I protect margins when shipping from the UK to US buyers?",
        answer:
          "Always include Royal Mail International Tracked postage and packaging materials inside your actual shipping cost field above so you can verify your true post-fee margin.",
      },
    ],
  },
  {
    slug: "tiktok-shop-profit-calculator",
    name: "TikTok Shop Fee & Profit Margin Calculator (2026)",
    shortName: "TikTok Shop Calc",
    category: "E-Commerce",
    badge: "TikTok Shop",
    tagline:
      "Model TikTok Shop US 6% referral fees, creator affiliate commissions, shipping subsidies, and Break-Even ROAS.",
    description:
      "Free 2026 TikTok Shop profit calculator. Estimate net profit, 6% platform referral fees, creator affiliate CPA, shipping costs, and ad break-even ROAS.",
    keywords: [
      "tiktok shop fee calculator",
      "tiktok shop profit margin calculator",
      "tiktok shop seller fees 2026",
      "tiktok shop break even roas",
    ],
    config: { kind: "ecommerce", platform: "tiktok_shop", defaultPrice: 29 },
    howItWorksTitle: "Understanding TikTok Shop Margins: Referral Fees vs. Creator Commissions",
    howItWorksParagraphs: [
      "TikTok Shop US charges a standard 6% referral fee across most product categories—making its base platform take-rate noticeably lower than Amazon FBA (15%) or eBay (13.25%).",
      "However, real TikTok Shop profitability hinges on two extra variables: creator affiliate commissions (commonly 10% to 20% per attributed sale) and TikTok Shop Ads CPA. Put your expected affiliate payout or ad CPA into the 'Ad Spend / CPA per Order' box above to see your real bottom line.",
      "Because impulse products priced between $19 and $39 convert fastest on TikTok Shop, verifying that at least $6 to $10 net profit remains after shipping and creator payouts prevents viral videos from draining your cash flow.",
    ],
    formulaNotes: [
      "TikTok Shop US Referral Fee = 6.0% of total customer payment (product + buyer shipping).",
      "Enter creator affiliate commission ($ per order) or paid ad CPA inside 'Ad Spend / CPA per Order'.",
      "If using Fulfilled by TikTok (FBT), enter your FBT pick-and-pack rate inside 'Fulfillment Fee'.",
      "Break-Even ROAS = Gross Order Revenue ÷ (Net Profit + Ad/Affiliate Spend).",
    ],
    faqs: [
      {
        question: "How much is the TikTok Shop referral fee in 2026?",
        answer:
          "Most standard consumer categories on TikTok Shop US carry a 6% referral fee, which includes payment processing. Select electronics or specialty categories may carry slightly different rates.",
      },
      {
        question: "How should I model a 15% TikTok creator affiliate commission?",
        answer:
          "Multiply your selling price by 0.15 (for example, $4.50 on a $30 item) and type that amount into the 'Ad Spend / CPA per Order' input to immediately see your net margin on creator-driven sales.",
      },
      {
        question: "Is TikTok Shop more profitable than Amazon FBA?",
        answer:
          "On organic self-produced videos, TikTok Shop's 6% fee beats Amazon FBA's 15% referral fee by 9 full percentage points. Once you add 15% creator commissions, both channels have very similar unit economics.",
      },
    ],
  },
  {
    slug: "depop-fee-calculator",
    name: "Depop Fee & Seller Profit Calculator (0% Selling Fee Update)",
    shortName: "Depop Fee Calc",
    category: "E-Commerce",
    badge: "Depop US",
    tagline:
      "Calculate your exact Depop US payout with 0% selling fees, 3.3% + $0.45 payment processing, and Boosted Listing costs.",
    description:
      "Updated Depop US fee calculator reflecting Depop's 0% selling fee policy. Compute 3.3% + $0.45 Depop Payments processing, shipping, COGS, and net reseller profit.",
    keywords: [
      "depop fee calculator",
      "depop seller fees 2026",
      "depop 0 percent fee calculator",
      "depop profit calculator us",
    ],
    config: { kind: "ecommerce", platform: "depop_us", defaultPrice: 32 },
    howItWorksTitle: "How Depop's 0% Selling Fee Policy Changes Reseller Profit",
    howItWorksParagraphs: [
      "Depop eliminated its traditional 10% selling fee for US sellers, shifting to a small buyer marketplace fee instead. As a US Depop seller today, you only pay the Depop Payments processing rate of 3.3% + $0.45 on the total transaction amount.",
      "That fee cut makes Depop dramatically more profitable for vintage, streetwear, and thrift resellers compared to Poshmark's flat 20% commission or eBay's 13.25% final value fee—saving you $5 to $6 on a typical $32 hoodie or pair of jeans.",
      "If you use Depop Boosted Listings (which adds an 8% boosting fee on promoted sales), enter 8% of your selling price into the 'Ad Spend / CPA per Order' field above to verify your boosted profit margin.",
    ],
    formulaNotes: [
      "Depop US Selling Commission = 0% (for eligible US listings).",
      "Depop Payments Processing Fee = (3.3% × Gross Order Total) + $0.45.",
      "Optional Boosted Listing Fee = 8% of sale price (enter as $ amount in Ad Spend box).",
      "Net Profit = Gross Revenue − Depop Payments Fee − Item Sourcing Cost − Packaging/Shipping.",
    ],
    faqs: [
      {
        question: "Does Depop really charge 0% selling fees in the US?",
        answer:
          "Yes. Depop removed the 10% selling fee for US listings. Sellers now only pay the standard 3.3% + $0.45 payment processing fee (plus an optional 8% fee only if the item sells through a Boosted Listing).",
      },
      {
        question: "How much do I keep on a $30 Depop sale?",
        answer:
          "On a $30 item where the buyer pays shipping separately, Depop Payments deducts roughly $1.44 (3.3% + $0.45), leaving you approximately $28.56 before your item sourcing cost.",
      },
      {
        question: "Is Depop cheaper to sell on than Poshmark?",
        answer:
          "Yes—by a wide margin. On a $40 clothing sale, Poshmark takes $8.00 (20%), whereas Depop takes under $1.80 in processing fees, letting you keep over $6 more per order.",
      },
    ],
  },
  {
    slug: "poshmark-fee-calculator",
    name: "Poshmark Fee & Reseller Profit Calculator (20% / $2.95 Rule)",
    shortName: "Poshmark Fee Calc",
    category: "E-Commerce",
    badge: "Poshmark US",
    tagline:
      "Instantly calculate Poshmark's flat $2.95 fee under $15, 20% commission at $15+, shipping discounts, and true sourcing ROI.",
    description:
      "Free Poshmark seller fee calculator. Automatically applies the $2.95 flat fee under $15 or 20% commission at $15+ so resellers know their exact payout before accepting offers.",
    keywords: [
      "poshmark fee calculator",
      "poshmark profit calculator",
      "poshmark 20 percent fee calculator",
      "poshmark payout calculator",
    ],
    config: { kind: "ecommerce", platform: "poshmark_us", defaultPrice: 38 },
    howItWorksTitle: "Mastering Poshmark's Simple (But Steep) Fee Structure Before Accepting Offers",
    howItWorksParagraphs: [
      "Poshmark keeps its fee schedule dead simple: any sale under $15 incurs a flat $2.95 commission, while every sale of $15 or more incurs a flat 20% fee. No separate payment processing fee is charged, and buyers typically cover the prepaid Priority Mail shipping label.",
      "The hidden margin killer on Poshmark is sending 'Offer to Likers' discounts combined with a $2.00 to $3.00 shipping discount. Because Poshmark deducts 20% first and then subtracts your offered shipping subsidy from your net payout, accepting a $16 offer with discounted shipping can leave you with less than $10.",
      "Use the calculator above before countering any buyer offer—and compare the exact same item against Depop and eBay in the table below.",
    ],
    formulaNotes: [
      "Orders under $15: Flat $2.95 Poshmark commission.",
      "Orders $15 and above: Flat 20% Poshmark commission (no extra credit card fee).",
      "If you offer a shipping discount to buyers, enter your subsidy ($1.80–$7.97) into 'Your Actual Shipping'.",
      "Set 'Shipping Charged to Buyer' to $0 if the buyer pays Poshmark's prepaid label directly.",
    ],
    faqs: [
      {
        question: "Why is selling an item for $14 on Poshmark sometimes almost identical to $15?",
        answer:
          "At $14, the flat $2.95 fee leaves you $11.05. At $15, the 20% fee ($3.00) leaves you $12.00. Always check the fee threshold when pricing low-ticket closet items.",
      },
      {
        question: "Does Poshmark take 20% from the buyer's shipping payment?",
        answer:
          "No. Poshmark handles the shipping label directly and applies its 20% fee only to your item's accepted sale price—so set 'Shipping Charged to Buyer' to $0 when modeling standard Poshmark orders.",
      },
      {
        question: "What profit margin should Poshmark resellers target?",
        answer:
          "Because Poshmark's 20% commission is higher than Depop or Shopify, full-time resellers typically aim to source items at 20% to 30% of expected resale value so net margin stays above 45%.",
      },
    ],
  },
  {
    slug: "shopify-profit-calculator",
    name: "Shopify Profit Margin & Break-Even ROAS Calculator (2026)",
    shortName: "Shopify Margin Calc",
    category: "E-Commerce",
    badge: "Shopify",
    tagline:
      "Calculate Shopify Payments 2.9% + $0.30 processing fees, net profit per order, and exact Break-Even ROAS for Meta & TikTok Ads.",
    description:
      "Free 2026 Shopify profit margin and Break-Even ROAS calculator. Model Shopify Basic 2.9% + $0.30 card rates, COGS, shipping, 3PL costs, and paid ad CPA.",
    keywords: [
      "shopify profit calculator",
      "shopify break even roas calculator",
      "shopify fee calculator 2026",
      "shopify margin calculator",
    ],
    config: { kind: "ecommerce", platform: "shopify_basic", defaultPrice: 45 },
    howItWorksTitle: "Why Shopify Gives DTC Brands the Lowest Break-Even ROAS",
    howItWorksParagraphs: [
      "Unlike Amazon (15%) or Etsy (9.5%+), Shopify charges 0% marketplace referral fees when you use Shopify Payments—leaving only the 2.9% + $0.30 online credit card processing fee on the Basic plan (and even lower on Grow/Advanced plans).",
      "That 6% to 12% fee advantage goes straight into your paid acquisition budget. Lower platform fees dramatically reduce your Break-Even ROAS, allowing DTC brands to profitably scale Meta Ads, TikTok Ads, and Google Shopping campaigns that would lose money on marketplaces.",
      "Plug your Average Order Value (AOV), landed COGS, 3PL pick-and-pack fee, and current CPA above to see your exact contribution margin per order.",
    ],
    formulaNotes: [
      "Shopify Payments (Basic Plan) = 2.9% of order total + $0.30 fixed per transaction.",
      "Third-Party Gateway Note: Using an external processor adds a 2% Shopify transaction fee on Basic.",
      "Contribution Margin = Gross Order − Payment Fee − COGS − Shipping − 3PL − Ad CPA.",
      "Break-Even ROAS = Gross Order ÷ (Contribution Margin + Ad CPA).",
    ],
    faqs: [
      {
        question: "What is a good Break-Even ROAS for a Shopify DTC store?",
        answer:
          "Most scalable Shopify brands aim for a Break-Even ROAS under 2.0x (which corresponds to a 50%+ pre-ad gross margin). Below 1.7x gives you comfortable room to test paid ads profitably.",
      },
      {
        question: "Does Shopify charge extra fees if I use PayPal Express?",
        answer:
          "If Shopify Payments is active on your store, Shopify waives its extra transaction fee on PayPal orders—though PayPal still charges its own standard merchant processing rate (typically 3.49% + $0.49).",
      },
      {
        question: "How can I improve my Shopify net margin without raising prices?",
        answer:
          "Increasing Average Order Value (AOV) with 'Buy 2 Save 10%' bundles spreads your fixed shipping cost ($4.50–$6.00) and ad CPA across multiple units, often lifting net margin by 10 to 15 percentage points.",
      },
    ],
  },
  {
    slug: "amazon-fba-margin-calculator",
    name: "Amazon FBA Profit, Referral & Fulfillment Fee Calculator (2026)",
    shortName: "Amazon FBA Calc",
    category: "E-Commerce",
    badge: "Amazon FBA",
    tagline:
      "Calculate Amazon's 15% referral fee, FBA fulfillment pick-and-pack charges, PPC ACOS impact, and real net margin.",
    description:
      "Free 2026 Amazon FBA margin calculator. Factor in 15% referral fees, customizable FBA fulfillment fees, landed COGS, and Amazon PPC ad spend per unit.",
    keywords: [
      "amazon fba profit calculator",
      "amazon fba fee calculator 2026",
      "amazon seller margin calculator",
      "amazon fba break even acos",
    ],
    config: { kind: "ecommerce", platform: "amazon_fba", defaultPrice: 35 },
    howItWorksTitle: "Surviving Amazon FBA's 15% Referral + Fulfillment Fee Stack",
    howItWorksParagraphs: [
      "Amazon FBA delivers unmatched buyer intent and Prime conversion rates, but carries one of the heaviest per-unit fee stacks in e-commerce: a 15% referral fee on most categories plus size- and weight-based FBA fulfillment fees (typically $3.22 to $6.50+ for standard-size units).",
      "On items priced under $20, fixed FBA fulfillment fees alone can swallow 20% to 25% of revenue before you even pay for manufacturing or Amazon Sponsored Products PPC. That is why experienced private-label sellers prefer $28 to $60 retail price points.",
      "Adjust the 'FBA / 3PL Fulfillment Fee' field above to match your exact Amazon size tier, then check your Break-Even ROAS (1 ÷ Break-Even ACOS) before launching PPC campaigns.",
    ],
    formulaNotes: [
      "Amazon Standard Referral Fee = 15.0% of total customer price (most consumer categories).",
      "FBA Fulfillment Fee = Customizable per-unit rate (pre-filled at $4.25 small/standard estimate).",
      "Break-Even ACOS (%) = (1 ÷ Break-Even ROAS) × 100.",
      "Note: Add monthly FBA storage & inbound placement costs into your landed COGS for maximum accuracy.",
    ],
    faqs: [
      {
        question: "How do I convert Break-Even ROAS into Amazon Break-Even ACOS?",
        answer:
          "Simply divide 100 by your Break-Even ROAS. For example, a 2.50x Break-Even ROAS equals a 40% Break-Even ACOS—meaning any Amazon PPC campaign running under 40% ACOS generates net profit.",
      },
      {
        question: "What is the 1/3 Rule for Amazon FBA private label pricing?",
        answer:
          "A classic FBA benchmark is: 1/3 of retail price covers landed COGS + shipping to Amazon, 1/3 covers Amazon referral + FBA fees, and 1/3 remains for PPC advertising and net profit.",
      },
      {
        question: "Can I use this calculator for Low-Price FBA items under $10?",
        answer:
          "Yes. Lower the Selling Price below $10 and adjust the FBA Fulfillment Fee down by ~$0.77 to reflect Amazon's discounted Low-Price FBA fulfillment tier.",
      },
    ],
  },
  {
    slug: "ebay-fee-calculator",
    name: "eBay Seller Fee & Net Profit Calculator (US Standard, 2026)",
    shortName: "eBay Fee Calc",
    category: "E-Commerce",
    badge: "eBay US",
    tagline:
      "Calculate eBay's 13.25% final value fee, $0.40 per-order fee, Promoted Listings ad cost, and real take-home payout.",
    description:
      "Free 2026 eBay US fee calculator. Compute 13.25% final value fees (on item + shipping), $0.40 fixed order fee, shipping costs, and net reseller profit.",
    keywords: [
      "ebay fee calculator 2026",
      "ebay seller profit calculator",
      "ebay final value fee calculator",
      "how much does ebay take",
    ],
    config: { kind: "ecommerce", platform: "ebay_us", defaultPrice: 45 },
    howItWorksTitle: "How eBay Calculates Final Value Fees on Total Order Amount",
    howItWorksParagraphs: [
      "Most standard US eBay categories charge a 13.25% Final Value Fee plus a $0.40 per-order fee ($0.30 on orders $10 or under). Crucially, eBay calculates its 13.25% percentage on the entire amount the buyer pays—including item price, shipping charged, and sales tax.",
      "If you turn on eBay Promoted Listings Standard (often 2% to 12% ad rate), that extra percentage is billed on top of the 13.25% final value fee when a buyer clicks your promoted ad. Enter your expected promoted ad dollar cost in the 'Ad Spend / CPA' field above to see your real margin.",
      "Compare your eBay net payout directly against Depop, Poshmark, Etsy, and Shopify in the cross-platform table below.",
    ],
    formulaNotes: [
      "eBay US Final Value Fee = 13.25% × (Selling Price + Shipping Charged to Buyer).",
      "Per-Order Fixed Fee = $0.40 (for orders over $10; $0.30 for orders $10 or less).",
      "Note: Sales tax collected by eBay adds roughly 0.8%–1.1% extra effective fee depending on buyer state.",
      "Net Payout = Gross Revenue − eBay Fees − Item Cost − Actual Shipping − Promoted Ads.",
    ],
    faqs: [
      {
        question: "Does eBay charge final value fees on shipping?",
        answer:
          "Yes. eBay applies its 13.25% final value fee to the total sale amount including shipping charged to the buyer, so splitting a $50 item into $35 + $15 shipping does not reduce eBay fees.",
      },
      {
        question: "What if I have an eBay Store subscription?",
        answer:
          "eBay Store subscribers receive discounted final value fees (often 12.35% instead of 13.25% in many categories) plus more free monthly listings, making a Basic Store profitable once you pass ~$2,500/month in sales.",
      },
      {
        question: "Should I use Promoted Listings on every eBay item?",
        answer:
          "For commodity items with many identical listings, a modest 2%–5% Promoted Listings rate boosts sell-through rate. For rare vintage or unique collectibles, organic eBay search often sells them with 0% ad spend.",
      },
    ],
  },

  // ================= SHORT-FORM SAFE-ZONE CHECKERS (3) =================
  {
    slug: "tiktok-safe-zone-checker",
    name: "TikTok Safe Zone Checker & 1080×1920 Overlay Template (2026)",
    shortName: "TikTok Safe Zone",
    category: "Creators",
    badge: "TikTok 9:16",
    tagline:
      "Upload your TikTok frame to check right-column icon overlap and bottom 24% caption danger zones before exporting.",
    description:
      "Free browser-local TikTok safe zone tester. Preview where TikTok's like, comment, share buttons, and bottom caption ticker cover your 1080×1920 video and download a PNG guide.",
    keywords: [
      "tiktok safe zone checker",
      "tiktok safe zone template 2026",
      "tiktok 1080x1920 safe area",
      "tiktok ui overlay preview",
    ],
    config: { kind: "safezone", platform: "tiktok" },
    howItWorksTitle: "Exact TikTok UI Overlay Margins on a 1080×1920 Canvas",
    howItWorksParagraphs: [
      "TikTok's mobile feed overlays a top tab bar (Following / For You / Search), a vertical engagement column on the right edge (Creator Avatar, Like, Comment, Bookmark, Share, Spinning Audio), and a heavy bottom block for your handle, multi-line description, location tag, and TikTok Shop anchor.",
      "On a standard 1080×1920 vertical video, the bottom 24% (461px) and right 16% (173px) are high-risk overlap areas. Placing captions or product prices inside those regions causes viewers to swipe away before finishing your opening hook.",
      "Upload a screenshot from CapCut or Premiere Pro above to verify legibility instantly, or export the 1080×1920 PNG safe-zone overlay directly onto your editing timeline.",
    ],
    formulaNotes: [
      "TikTok Top Blocked Margin: 11% (211px from top on 1080×1920).",
      "TikTok Bottom Blocked Margin: 24% (461px from bottom — extends higher with TikTok Shop links).",
      "TikTok Right Blocked Column: 16% (173px from right edge for action buttons).",
      "Recommended TikTok Safe Box: 853px × 1248px centered slightly left and upward.",
    ],
    faqs: [
      {
        question: "Why do my TikTok captions look fine in CapCut but get covered after posting?",
        answer:
          "Long captions, hashtags, or attached TikTok Shop product cards expand upward from the bottom edge. Keeping burned-in subtitles at least 470px above the bottom edge prevents overlap even on 3-line descriptions.",
      },
      {
        question: "Do TikTok Ads have a larger bottom danger zone than organic TikToks?",
        answer:
          "Yes. Spark Ads and In-Feed TikTok Ads add a full-width Shop Now / Learn More CTA bar that pushes the bottom blocked zone closer to 28%–30% (around 540px from the bottom).",
      },
      {
        question: "Is my uploaded frame stored anywhere?",
        answer:
          "Never. Your image is processed 100% locally in your browser memory via HTML5 Canvas.",
      },
    ],
  },
  {
    slug: "instagram-reels-safe-zone-checker",
    name: "Instagram Reels Safe Zone Checker & 4:5 Profile Grid Guide (2026)",
    shortName: "Reels Safe Zone",
    category: "Creators",
    badge: "IG Reels",
    tagline:
      "Verify Instagram Reels UI button clearance and keep cover titles inside the center 4:5 profile grid crop.",
    description:
      "Free Instagram Reels safe zone overlay tester. Check top 13%, bottom 23%, and right 15% Reels UI overlap on 1080×1920 frames locally in your browser.",
    keywords: [
      "instagram reels safe zone checker",
      "instagram reels safe zone template 2026",
      "reels cover 4:5 crop guide",
      "instagram reels ui overlay",
    ],
    config: { kind: "safezone", platform: "reels" },
    howItWorksTitle: "Protecting Both In-Feed Reels Playback & Your Instagram Profile Grid",
    howItWorksParagraphs: [
      "Instagram Reels creators face a two-layer framing challenge: during full-screen playback, Instagram overlays the camera/Reels header at the top (13%), engagement icons along the right edge (15%), and account name, caption, and audio bar across the bottom (23%).",
      "On top of that, when someone visits your Instagram profile grid, Instagram crops your 9:16 Reels cover thumbnail vertically—cutting off top and bottom text if your title sits outside the center zone.",
      "Drop your Reels thumbnail or video frame above to verify that faces, hooks, and lower-thirds stay cleanly inside the green safe area.",
    ],
    formulaNotes: [
      "Instagram Reels Top Blocked Margin: 13% (250px on 1080×1920).",
      "Instagram Reels Bottom Blocked Margin: 23% (442px on 1080×1920).",
      "Instagram Reels Right Action Column: 15% (162px on 1080×1920).",
      "Profile Grid Tip: Keep cover headline text strictly inside the middle 1080×1350 (4:5) band.",
    ],
    faqs: [
      {
        question: "What size should an Instagram Reels cover photo be in 2026?",
        answer:
          "Export your Reels cover at 1080×1920 pixels (9:16), but keep all headline text and key visual subjects centered inside the middle 1080×1350 (4:5) region so nothing gets cut off on your profile grid.",
      },
      {
        question: "Where should I place subtitles on Instagram Reels?",
        answer:
          "Place subtitles roughly 30% to 35% up from the bottom edge (just above the bottom green dashed border) and centered horizontally so neither the bottom caption nor the right Like/Share stack clips the last words.",
      },
      {
        question: "Can I export the Instagram Reels safe-zone guide as a PNG?",
        answer:
          "Yes—click 'Download 1080×1920 Safe-Zone Guide PNG' to save a ready-to-use overlay for CapCut, Canva, or Premiere Pro.",
      },
    ],
  },
  {
    slug: "youtube-shorts-safe-zone-checker",
    name: "YouTube Shorts Safe Zone Checker & Subtitle Overlay (1080×1920)",
    shortName: "Shorts Safe Zone",
    category: "Creators",
    badge: "YT Shorts",
    tagline:
      "Check YouTube Shorts Subscribe CTA, title block, and right-side button overlap on your 1080×1920 vertical videos.",
    description:
      "Free YouTube Shorts safe zone overlay tester. Preview exact 1080×1920 pixel margins for YouTube Shorts UI elements, subtitles, and channel buttons in your browser.",
    keywords: [
      "youtube shorts safe zone checker",
      "youtube shorts safe area 1080x1920",
      "youtube shorts subtitle placement",
      "youtube shorts overlay template",
    ],
    config: { kind: "safezone", platform: "shorts" },
    howItWorksTitle: "How to Keep YouTube Shorts Subtitles Clear of the Subscribe & Remix UI",
    howItWorksParagraphs: [
      "YouTube Shorts gives creators slightly more bottom vertical breathing room than TikTok (21% blocked vs. 24%), but places a high-contrast white Subscribe button, linked long-form video pill, and channel title across the lower fifth of the screen.",
      "Meanwhile, the right-hand vertical stack (Thumbs Up, Dislike, Comments, Share, Remix, and Sound Square) covers the rightmost 16% (173px). Long subtitles that span edge-to-edge almost always collide with the thumbs-up and comment counters.",
      "Use the live preview above to inspect your YouTube Shorts frame before uploading and download the 1080×1920 guide PNG for your editing template.",
    ],
    formulaNotes: [
      "YouTube Shorts Top Blocked Margin: 12% (230px for search/menu header).",
      "YouTube Shorts Bottom Blocked Margin: 21% (403px for channel handle, Subscribe CTA & linked video).",
      "YouTube Shorts Right Column: 16% (173px for Like, Dislike, Comment, Share & Remix).",
      "Safe Text Width: Keep subtitle lines under 850px wide with generous right padding.",
    ],
    faqs: [
      {
        question: "Does linking a related long-form video on a YouTube Short raise the bottom UI?",
        answer:
          "Yes. Adding a 'Related Video' link pill raises the bottom overlay by roughly 50–70px, so leave an extra buffer above the bottom 403px line when promoting long-form YouTube uploads.",
      },
      {
        question: "What font size works best for YouTube Shorts captions inside the safe zone?",
        answer:
          "Use bold sans-serif typography sized around 60–75px on a 1080×1920 canvas, limited to 2–4 words per line so every line stays comfortably inside the center safe box.",
      },
      {
        question: "Can I reuse one safe-zone edit for both YouTube Shorts and TikTok?",
        answer:
          "Yes—switch between TikTok and YouTube Shorts presets above. If your text clears TikTok's slightly taller 24% bottom zone, it is automatically safe on YouTube Shorts as well.",
      },
    ],
  },

  // ================= AI PROVIDER API COST CALCULATORS (4) =================
  {
    slug: "openai-api-cost-calculator",
    name: "OpenAI API Cost Calculator (GPT-4.1 & GPT-4.1 mini, 2026)",
    shortName: "OpenAI Cost Calc",
    category: "AI & Tech",
    badge: "OpenAI API",
    tagline:
      "Estimate monthly and annual OpenAI GPT-4.1 and GPT-4.1 mini API bills with prompt caching and side-by-side competitor benchmarks.",
    description:
      "Free 2026 OpenAI API token and monthly budget calculator. Compare GPT-4.1 ($2/$8 per 1M) and GPT-4.1 mini ($0.40/$1.60) against Gemini, Claude, and DeepSeek.",
    keywords: [
      "openai api cost calculator",
      "gpt 4.1 api pricing calculator",
      "gpt 4.1 mini monthly cost",
      "openai token cost estimator",
    ],
    config: { kind: "ai_api", provider: "OpenAI" },
    howItWorksTitle: "Budgeting OpenAI GPT-4.1 vs. GPT-4.1 mini in Production",
    howItWorksParagraphs: [
      "OpenAI's GPT-4.1 ($2.00 input / $8.00 output per 1M tokens) and GPT-4.1 mini ($0.40 input / $1.60 output per 1M tokens) sit at a 5x price gap. For SaaS features like customer support bots, structured JSON extraction, or automated tagging, routing routine calls to GPT-4.1 mini immediately cuts monthly bills by 80%.",
      "OpenAI also applies automatic 75% prompt caching discounts on repeated system instructions and long shared contexts—meaning a well-structured system prompt dramatically slashes input token spend at scale.",
      "Adjust your daily request count, average input/output tokens, and cache hit rate above to see exact OpenAI costs alongside Google Gemini, Anthropic Claude, and DeepSeek.",
    ],
    formulaNotes: [
      "GPT-4.1 Pricing: $2.00 / 1M input tokens ($0.50 cached) • $8.00 / 1M output tokens.",
      "GPT-4.1 mini Pricing: $0.40 / 1M input tokens ($0.10 cached) • $1.60 / 1M output tokens.",
      "Token Rule of Thumb: 1,000 English tokens ≈ 750 words (or ~4,000 characters).",
      "OpenAI Batch API offers an additional 50% discount for asynchronous non-real-time workloads.",
    ],
    faqs: [
      {
        question: "How much does 1,000 OpenAI API calls per day cost per month?",
        answer:
          "At 1,500 input tokens and 600 output tokens per call (20% cache hit), GPT-4.1 mini costs roughly $44/month while flagship GPT-4.1 costs roughly $220/month.",
      },
      {
        question: "Does OpenAI prompt caching require extra code?",
        answer:
          "No. OpenAI automatically applies prompt caching to repeated prompt prefixes over 1,024 tokens—just keep your static system instructions and examples at the very top of your prompt.",
      },
      {
        question: "When should I switch from GPT-4.1 to Gemini 2.5 Flash or DeepSeek?",
        answer:
          "Check the live comparison table above: if your workload processes high volumes of summarization or drafting where budget models perform equally well, switching can cut API spend by 60% to 90%.",
      },
    ],
  },
  {
    slug: "gemini-api-cost-calculator",
    name: "Google Gemini API Cost Calculator (Gemini 2.5 Flash & Pro, 2026)",
    shortName: "Gemini Cost Calc",
    category: "AI & Tech",
    badge: "Gemini API",
    tagline:
      "Calculate exact monthly bills for Gemini 2.5 Flash ($0.15/$0.60) and Gemini 2.5 Pro ($1.25/$10) with context caching.",
    description:
      "Free 2026 Google Gemini API pricing calculator. Model Gemini 2.5 Flash and Gemini 2.5 Pro token costs, context caching discounts, and savings vs OpenAI and Claude.",
    keywords: [
      "gemini api cost calculator",
      "gemini 2.5 flash pricing calculator",
      "gemini 2.5 pro monthly cost",
      "google ai studio api pricing",
    ],
    config: { kind: "ai_api", provider: "Google" },
    howItWorksTitle: "Why Gemini 2.5 Flash Is a Go-To Engine for High-Volume Automation",
    howItWorksParagraphs: [
      "Google's Gemini 2.5 Flash ($0.15 input / $0.60 output per 1M tokens) delivers one of the lowest cost-per-token ratios among major cloud providers—making it a favorite for blog automation pipelines, document extraction, RAG pipelines, and high-frequency SaaS apps.",
      "For complex reasoning, coding, and deep multi-document analysis, Gemini 2.5 Pro ($1.25 input / $10.00 output per 1M tokens under 200K context) undercuts comparable flagship competitors on input tokens while offering a massive context window.",
      "Plug your daily call volume above to compare Gemini 2.5 Flash and Pro directly against OpenAI GPT-4.1 and Anthropic Claude Sonnet 4.",
    ],
    formulaNotes: [
      "Gemini 2.5 Flash: $0.15 / 1M input ($0.0375 cached) • $0.60 / 1M output tokens.",
      "Gemini 2.5 Pro (≤200K context): $1.25 / 1M input ($0.3125 cached) • $10.00 / 1M output tokens.",
      "Context Caching cuts repeated system/document input token fees by ~75%.",
      "Google AI Studio also provides a generous free rate-limited tier for prototyping.",
    ],
    faqs: [
      {
        question: "How much does generating 100 long-form blog posts with Gemini 2.5 Flash cost?",
        answer:
          "Even at 2,500 input tokens and 2,500 output tokens per article, 100 full articles consume just 0.25M input and 0.25M output tokens—costing under $0.20 total on Gemini 2.5 Flash.",
      },
      {
        question: "How much cheaper is Gemini 2.5 Flash than GPT-4.1 mini?",
        answer:
          "At published standard list rates, Gemini 2.5 Flash ($0.15/$0.60) is roughly 62% cheaper than GPT-4.1 mini ($0.40/$1.60) for identical token volumes.",
      },
      {
        question: "Does Gemini 2.5 Pro pricing change over 200K tokens?",
        answer:
          "Yes. Prompts exceeding 200K input tokens move to Google's higher long-context tier, so keeping prompts concise or using context caching saves substantially on huge documents.",
      },
    ],
  },
  {
    slug: "claude-api-cost-calculator",
    name: "Anthropic Claude API Cost Calculator (Sonnet 4 & Haiku 3.5, 2026)",
    shortName: "Claude Cost Calc",
    category: "AI & Tech",
    badge: "Claude API",
    tagline:
      "Calculate monthly Anthropic Claude Sonnet 4 and Haiku 3.5 API costs including 90% prompt caching discounts.",
    description:
      "Free 2026 Anthropic Claude API cost estimator. Model Claude Sonnet 4 ($3/$15 per 1M) and Haiku 3.5 ($0.80/$4) token spend with up to 90% prompt caching savings.",
    keywords: [
      "claude api cost calculator",
      "claude sonnet 4 pricing calculator",
      "anthropic api monthly budget",
      "claude prompt caching savings calculator",
    ],
    config: { kind: "ai_api", provider: "Anthropic" },
    howItWorksTitle: "Controlling Anthropic Claude API Costs With Prompt Caching & Model Routing",
    howItWorksParagraphs: [
      "Anthropic's Claude Sonnet 4 ($3.00 input / $15.00 output per 1M tokens) is widely praised for coding quality and natural human-sounding writing, but its $15/1M output rate means unoptimized apps can rack up high monthly bills quickly.",
      "The secret to running Claude affordably in production is Anthropic's aggressive 90% prompt caching discount ($0.30/1M cached input on Sonnet 4) combined with routing lightweight classification and formatting steps to Claude Haiku 3.5 ($0.80/$4.00) or Gemini Flash.",
      "Drag the Prompt Cache Hit (%) slider above from 0% to 75% to watch how drastically caching lowers your monthly Claude invoice.",
    ],
    formulaNotes: [
      "Claude Sonnet 4: $3.00 / 1M input ($0.30 cached — 90% off!) • $15.00 / 1M output tokens.",
      "Claude Haiku 3.5: $0.80 / 1M input ($0.08 cached) • $4.00 / 1M output tokens.",
      "Output tokens cost 5x more than input tokens on Claude—keep max_tokens tightly bounded.",
      "Anthropic Message Batches API cuts offline processing costs by an extra 50%.",
    ],
    faqs: [
      {
        question: "Why is my Claude API bill much higher than expected?",
        answer:
          "Almost always because of output tokens ($15 per 1M on Sonnet 4) or re-sending massive uncached conversation histories on every turn. Enabling prompt caching on system prompts and trimming chat history fixes 80% of bill spikes.",
      },
      {
        question: "How much can Anthropic prompt caching save?",
        answer:
          "Cache reads cost 90% less than standard input tokens. For coding agents or RAG apps that reuse long context across multiple turns, total monthly spend often drops by 50% to 75%.",
      },
      {
        question: "When should I use Claude Haiku 3.5 instead of Sonnet 4?",
        answer:
          "Haiku 3.5 is roughly 3.75x cheaper than Sonnet 4 and noticeably faster, making it ideal for real-time chat routing, moderation, metadata extraction, and quick summaries.",
      },
    ],
  },
  {
    slug: "deepseek-api-cost-calculator",
    name: "DeepSeek API Cost Calculator (DeepSeek V3 vs OpenAI & Gemini)",
    shortName: "DeepSeek Cost Calc",
    category: "AI & Tech",
    badge: "DeepSeek API",
    tagline:
      "Calculate monthly DeepSeek Chat (V3) API costs and see exact dollar savings compared to OpenAI GPT-4.1 and Claude Sonnet 4.",
    description:
      "Free DeepSeek V3 API pricing and token cost calculator. Compare DeepSeek's $0.27/$1.10 per 1M token pricing and cache savings against OpenAI, Gemini, and Claude.",
    keywords: [
      "deepseek api cost calculator",
      "deepseek v3 pricing calculator",
      "deepseek vs openai api cost",
      "deepseek monthly token calculator",
    ],
    config: { kind: "ai_api", provider: "DeepSeek" },
    howItWorksTitle: "How DeepSeek V3 Pricing Compares Against Frontier Cloud APIs",
    howItWorksParagraphs: [
      "DeepSeek Chat (V3) offers strong coding, translation, and structured reasoning capabilities at a fraction of legacy frontier pricing—listed around $0.27 per 1M input tokens ($0.07 cache hit) and $1.10 per 1M output tokens.",
      "For bootstrapped solo developers, indie SaaS founders, and high-volume automation pipelines, DeepSeek V3 often reduces monthly LLM API expenses by 85% to 92% compared to flagship models like GPT-4.1 or Claude Sonnet 4.",
      "Enter your real workload above to inspect exact monthly and annual cost differences across all seven leading models.",
    ],
    formulaNotes: [
      "DeepSeek V3 Standard Rate: $0.27 / 1M input ($0.07 cached) • $1.10 / 1M output tokens.",
      "Automatic Context Caching applies automatically to repeated prompt prefixes with ~74% input discount.",
      "DeepSeek uses an OpenAI-compatible SDK format, making migration from OpenAI a 2-line baseURL change.",
    ],
    faqs: [
      {
        question: "How much cheaper is DeepSeek V3 than OpenAI GPT-4.1?",
        answer:
          "On a 1,000-request/day workload (1,500 input / 600 output tokens), DeepSeek V3 costs roughly $30/month versus ~$220/month on GPT-4.1—an ~86% cost reduction.",
      },
      {
        question: "Is DeepSeek cheaper than Gemini 2.5 Flash?",
        answer:
          "Gemini 2.5 Flash ($0.15/$0.60) is slightly cheaper per token than DeepSeek V3 ($0.27/$1.10), while both sit far below GPT-4.1 and Claude Sonnet 4.",
      },
      {
        question: "What should developers consider besides raw token price?",
        answer:
          "Evaluate latency, uptime SLAs, data residency requirements (US/EU enterprise compliance), and structured JSON reliability alongside raw token cost.",
      },
    ],
  },

  // ================= 2026 EMERGING PLATFORMS & CREATOR MONETIZATION (6) =================
  {
    slug: "whatnot-fee-calculator",
    name: "Whatnot Seller Fee & Live Auction Profit Calculator (2026)",
    shortName: "Whatnot Fee Calc",
    category: "E-Commerce",
    badge: "Whatnot US",
    tagline:
      "Calculate Whatnot's 8% item-only commission (0% over $1,500 on select categories), 2.9% + $0.30 processing, and real live-show profit.",
    description:
      "Free 2026 Whatnot seller fee calculator. Accurately splits Whatnot's 8% item-only commission from 2.9% + $0.30 total-order payment processing to show your exact payout.",
    keywords: [
      "whatnot fee calculator 2026",
      "whatnot seller fees calculator",
      "whatnot commission and processing fee",
      "whatnot profit calculator",
    ],
    config: { kind: "ecommerce", platform: "whatnot_us", defaultPrice: 45 },
    howItWorksTitle: "How Whatnot Calculates Seller Fees (And Why Shipping Matters)",
    howItWorksParagraphs: [
      "Whatnot charges US sellers two separate fees on every completed auction or Buy It Now order: an 8% standard commission applied ONLY to the item sale price (excluding buyer-paid shipping and sales tax), plus a 2.9% + $0.30 payment processing fee applied to the total order amount (item + buyer shipping + tax).",
      "For high-ticket trading cards, comics, toys, coins, jewelry, and luxury bags, Whatnot also caps its 8% commission at $1,500 per item (0% commission on the portion above $1,500—our calculator automatically models this cap!). Coins & Money carry a reduced 4% commission and Electronics 5%.",
      "Because Whatnot charges $0 listing fees and is often cheaper than eBay (13.25%) and Poshmark (20%), live sellers can price auctions aggressively while checking their true break-even floor above.",
    ],
    formulaNotes: [
      "Whatnot US Standard Commission = 8.0% of item sale price only (0% on portion above $1,500 for eligible categories).",
      "Payment Processing Fee = 2.9% × (Item Price + Buyer Shipping) + $0.30.",
      "Listing Fee = $0.00 (you only pay when an item sells).",
      "Note: Coins & Money (4%) and Electronics (5%) enjoy lower category commission rates.",
    ],
    faqs: [
      {
        question: "How much does Whatnot take on a $50 sale?",
        answer:
          "On a $50 item plus $5 buyer shipping ($55 gross), Whatnot charges $4.00 commission (8% of $50) plus $1.90 processing (2.9% of $55 + $0.30) = $5.90 total fees (about 11.8% of the item price).",
      },
      {
        question: "Does Whatnot charge its 8% commission on shipping?",
        answer:
          "No. Unlike eBay or Etsy, Whatnot applies its 8% commission only to the item sale price. Only the 2.9% + $0.30 payment processing fee applies to shipping and sales tax.",
      },
      {
        question: "Is Whatnot cheaper for resellers than eBay or Poshmark?",
        answer:
          "Yes. Whatnot's ~10.9% + $0.30 effective fee beats eBay's 13.25% + $0.40 and Poshmark's flat 20% commission, especially on high-value collectibles above $1,500.",
      },
    ],
  },
  {
    slug: "mercari-fee-calculator",
    name: "Mercari Seller Fee & Net Payout Calculator (Flat 10% Update, 2026)",
    shortName: "Mercari Fee Calc",
    category: "E-Commerce",
    badge: "Mercari US",
    tagline:
      "Calculate your exact Mercari payout under the flat 10% selling fee (0% payment processing) plus shipping and sourcing profit.",
    description:
      "Updated 2026 Mercari US fee calculator. Models Mercari's flat 10% selling fee on item price + buyer shipping with $0 extra payment processing fees.",
    keywords: [
      "mercari fee calculator 2026",
      "mercari 10 percent fee calculator",
      "mercari seller payout calculator",
      "mercari vs poshmark vs depop fees",
    ],
    config: { kind: "ecommerce", platform: "mercari_us", defaultPrice: 35 },
    howItWorksTitle: "Mercari's 2026 Flat 10% Seller Fee Explained",
    howItWorksParagraphs: [
      "After multiple fee structure shifts, Mercari US settled on a straightforward flat 10% selling fee calculated on the completed item price plus buyer-paid shipping—with zero additional payment processing fee for sellers.",
      "Buyers separately pay a 3.6% Buyer Protection fee at checkout, while standard ACH direct deposit withdrawals to your bank account are free (Instant Pay carries a $3 fee).",
      "That flat 10% structure places Mercari squarely in the middle of US resale apps: half the cost of Poshmark (20%), slightly cheaper than eBay (13.25% + $0.40), and more expensive than Depop's 0% selling fee (3.3% + $0.45 processing) or Vinted (0%).",
    ],
    formulaNotes: [
      "Mercari US Selling Fee = 10.0% × (Item Sale Price + Buyer-Paid Shipping).",
      "Payment Processing Fee = $0.00 (no separate 2.9% card surcharge).",
      "Bank Payout = $0 for standard ACH direct deposit ($3 optional Instant Pay).",
      "Tip: Offer buyer-paid Mercari prepaid labels and set 'Shipping Charged to Buyer' to $0 if buyer pays label separately.",
    ],
    faqs: [
      {
        question: "How much does Mercari take out of a $40 sale?",
        answer:
          "On a $40 item (where the buyer buys a Mercari shipping label separately), Mercari takes a flat 10% ($4.00) with no payment processing fee, leaving you exactly $36.00.",
      },
      {
        question: "Does Mercari still charge a $2 direct deposit withdrawal fee?",
        answer:
          "No. Standard ACH direct deposit withdrawals to your bank account are free (up to one per day), while Instant Pay to a debit card incurs a $3 fee.",
      },
      {
        question: "Should I cross-list my Mercari items to Depop or Vinted?",
        answer:
          "Use the cross-platform comparison table below the calculator: on fashion and streetwear items, Depop (3.3% + $0.45) and Vinted (0%) let you keep $2 to $6 more per order than Mercari.",
      },
    ],
  },
  {
    slug: "vinted-seller-profit-calculator",
    name: "Vinted Seller Profit & Resale Margin Calculator (0% Seller Fee, 2026)",
    shortName: "Vinted Profit Calc",
    category: "E-Commerce",
    badge: "Vinted 0%",
    tagline:
      "Calculate your 100% take-home Vinted payout (0% seller fee), packaging & sourcing costs, and compare against Depop, Mercari & Poshmark.",
    description:
      "Free 2026 Vinted seller profit calculator. Models Vinted's 0% seller fee policy, optional Bump promotion costs, item sourcing ROI, and side-by-side platform comparisons.",
    keywords: [
      "vinted profit calculator",
      "vinted seller fee calculator",
      "does vinted charge seller fees",
      "vinted vs depop profit comparison",
    ],
    config: { kind: "ecommerce", platform: "vinted_us", defaultPrice: 28 },
    howItWorksTitle: "Why Vinted's 0% Seller Fee Beats Every Major Resale App on Margin",
    howItWorksParagraphs: [
      "Unlike eBay (13.25%), Poshmark (20%), or Mercari (10%), Vinted charges private sellers 0% selling commission and $0 payment processing fees. If you sell a jacket for $28, the entire $28 lands in your Vinted balance.",
      "Vinted funds its platform by charging the buyer a mandatory Buyer Protection fee at checkout (roughly 5% + $0.70 / £0.70 / €0.70) plus the prepaid shipping label. Because buyers factor that checkout fee into their total budget, slightly sharper listing prices often sell much faster on Vinted while still netting you more cash than high-fee apps.",
      "Enter your sourcing cost, polymailer packaging cost, and any optional Vinted Bump spend (in the Ad Spend box) above to calculate real ROI and compare instantly against Depop, Mercari, and Poshmark.",
    ],
    formulaNotes: [
      "Vinted Private Seller Commission = 0% ($0 listing fee, $0 card processing).",
      "Buyer Protection Fee = Paid directly by buyer at checkout (~5% + $0.70).",
      "Optional Vinted Bump / Wardrobe Showcase cost: enter in 'Ad Spend / CPA per Order' to model promoted sales.",
      "Set 'Shipping Charged to Buyer' and 'Your Actual Shipping' to $0 for buyer-paid Vinted prepaid labels.",
    ],
    faqs: [
      {
        question: "Do sellers really pay $0 in fees on Vinted?",
        answer:
          "Yes. Private sellers keep 100% of their accepted sale price on Vinted. Only optional paid promotions (like Bumps or Wardrobe Spotlight) cost money.",
      },
      {
        question: "Why did my buyer offer less than my listing price on Vinted?",
        answer:
          "Because buyers pay both shipping and Vinted's Buyer Protection fee (~5% + $0.70) on top of your listing price, they frequently send offers to keep their all-in checkout total under a round budget.",
      },
      {
        question: "How much more do I keep selling a $30 item on Vinted vs Poshmark?",
        answer:
          "On a $30 sale, Vinted lets you keep the full $30.00 (before sourcing cost), whereas Poshmark deducts $6.00 (20%)—giving you $6.00 extra profit per order on Vinted.",
      },
    ],
  },
  {
    slug: "gumroad-vs-paddle-fee-calculator",
    name: "Gumroad vs. Paddle (MoR) Digital Product Fee Calculator (2026)",
    shortName: "Gumroad vs Paddle",
    category: "E-Commerce",
    badge: "Digital Goods",
    tagline:
      "Compare Gumroad's 10% + $0.50 + processing fees against Paddle's 5% + $0.50 all-in Merchant of Record pricing for digital products.",
    description:
      "Free 2026 digital product fee calculator comparing Gumroad direct sales (10% + $0.50 + card fee) vs Paddle Merchant of Record (5% + $0.50) and Shopify for ebooks, templates & SaaS.",
    keywords: [
      "gumroad fee calculator 2026",
      "gumroad vs paddle fee calculator",
      "lemon squeezy alternative fee calculator",
      "digital product profit calculator",
    ],
    config: { kind: "ecommerce", platform: "gumroad_direct", defaultPrice: 29 },
    howItWorksTitle: "Gumroad vs. Paddle vs. Stripe: Choosing the Right Merchant of Record in 2026",
    howItWorksParagraphs: [
      "Selling ebooks, Notion templates, UI kits, or micro-SaaS globally triggers complex EU VAT, UK VAT, and US state sales tax rules. Merchant of Record (MoR) platforms handle all global tax compliance for you automatically—at very different fee rates.",
      "On direct sales from your own audience, Gumroad charges 10% + $0.50 PLUS standard payment processing (~2.9% + $0.30), totaling roughly 12.9% + $0.80 per sale (and 30% flat on Gumroad Discover marketplace sales). By contrast, Paddle charges 5% + $0.50 all-in (processing included)—making it a leading migration target as Lemon Squeezy winds down toward its March 31, 2027 shutdown.",
      "Set Product COGS and Shipping to $0 above to model pure digital goods, and inspect the exact dollar savings per sale between Gumroad Direct, Paddle MoR, and Shopify in the live table below.",
    ],
    formulaNotes: [
      "Gumroad Direct Sales = 10% + $0.50 platform fee + ~2.9% + $0.30 card processing (global MoR tax included).",
      "Gumroad Discover Marketplace = 30% flat all-in.",
      "Paddle Merchant of Record = 5.0% + $0.50 all-in (payment processing & global VAT/sales tax included).",
      "For digital downloads, set 'Product Cost' and 'Shipping' to $0 to see true digital net margin.",
    ],
    faqs: [
      {
        question: "How much does Gumroad actually take on a $29 digital product?",
        answer:
          "On a $29 direct sale, Gumroad's 10% + $0.50 fee ($3.40) plus ~2.9% + $0.30 card processing ($1.14) totals roughly $4.54—leaving about $24.46 (84.3% net). On Paddle (5% + $0.50), total fees are just $1.95—saving $2.59 per sale.",
      },
      {
        question: "Why did Lemon Squeezy sellers start migrating to Paddle or Stripe?",
        answer:
          "Following its acquisition by Stripe, Lemon Squeezy announced a wind-down halting new store sign-ups with payment processing ending March 31, 2027, prompting creators to move to Paddle (5% + $0.50) or Stripe Managed Payments.",
      },
      {
        question: "When is Gumroad still worth the higher 10% fee?",
        answer:
          "When you are launching your very first $9–$29 digital product and want zero approval wait time, built-in file hosting, license keys, and access to Gumroad Discover audience traffic.",
      },
    ],
  },
  {
    slug: "tiktok-shop-affiliate-calculator",
    name: "TikTok Shop Affiliate Commission & Video Earnings Calculator (2026)",
    shortName: "TikTok Affiliate Calc",
    category: "Creators",
    badge: "TT Affiliate",
    tagline:
      "Estimate net TikTok Shop affiliate payouts, settled sales after returns, and effective RPM per 1,000 views before filming a product.",
    description:
      "Free 2026 TikTok Shop Affiliate earnings calculator. Input product price, commission %, video views, CTR, conversion rate, and return buffer to project real creator payouts and RPM.",
    keywords: [
      "tiktok shop affiliate calculator",
      "tiktok shop commission calculator",
      "how much do tiktok shop affiliates make",
      "tiktok shop rpm calculator",
    ],
    config: { kind: "tiktok_affiliate" },
    howItWorksTitle: "How to Pick Winning TikTok Shop Affiliate Products Using Effective RPM",
    howItWorksParagraphs: [
      "Top TikTok Shop affiliate creators don't just chase high-commission percentages—they evaluate Effective RPM (net commission earned per 1,000 video views) after accounting for product link CTR, checkout conversion rate, and customer returns.",
      "For example, a $32 impulse beauty or kitchen product paying a 15% commission ($4.80/sale) with a 3.2% product-card CTR and 4.5% checkout conversion yields an Effective RPM of ~$6.35 per 1,000 views—roughly 10x to 20x higher than standard TikTok Creator Rewards ad payouts!",
      "Use the calculator above before requesting free samples so you can verify how many sales it takes to clear $1,000 and whether a product's price × commission rate is worth your filming time.",
    ],
    formulaNotes: [
      "Commission per Sale = Retail Product Price × Affiliate Commission %.",
      "Settled Orders = Views × Product CTR % × Conversion Rate % × (1 − Return Rate %).",
      "Effective Video RPM = (Net Commission Payout ÷ Total Video Views) × 1,000.",
      "Benchmark: Typical strong TikTok Shop affiliate videos see 2%–5% CTR and 3%–8% conversion on $15–$45 impulse items.",
    ],
    faqs: [
      {
        question: "What is a good commission rate on TikTok Shop Affiliate in 2026?",
        answer:
          "Most competitive brands offer 10% to 20% open-plan commissions, while targeted creator collaborations and beauty/supplement launches frequently offer 20% to 30% plus free samples.",
      },
      {
        question: "Why should I include an 8% to 10% return buffer in my estimate?",
        answer:
          "TikTok Shop only settles your affiliate commission after the customer receives the package and the return/refund window closes. Canceled orders and returns are automatically deducted from pending payouts.",
      },
      {
        question: "How many views does it take to make $1,000 on TikTok Shop Affiliate?",
        answer:
          "At a realistic $6–$10 Effective RPM on a $30 product with 15% commission, roughly 100,000 to 165,000 targeted buyer-intent views (often spread across 5 to 10 short videos) can generate $1,000 in settled commissions.",
      },
    ],
  },
  {
    slug: "youtube-sponsorship-rate-calculator",
    name: "YouTube & Creator Sponsorship Rate Calculator (Brand Deal Pricing, 2026)",
    shortName: "Sponsor Rate Calc",
    category: "Creators",
    badge: "Brand Deals",
    tagline:
      "Calculate your fair market YouTube, TikTok & Reels sponsorship rate with niche CPMs, usage rights, exclusivity add-ons, and a pitch quote.",
    description:
      "Free 2026 YouTube sponsorship & brand deal rate calculator. Compute fair market rate, walk-away floor, opening anchor quote, paid ad usage rights, and exclusivity fees.",
    keywords: [
      "youtube sponsorship rate calculator",
      "creator brand deal pricing calculator",
      "how much to charge for youtube sponsorship 2026",
      "influencer sponsorship cpm calculator",
    ],
    config: { kind: "sponsorship" },
    howItWorksTitle: "Stop Undercharging Brands: How Professional Creator Sponsorship Pricing Works",
    howItWorksParagraphs: [
      "Brands do not pay for subscriber count—they pay for predictable 30-day views in a high-intent niche. A 25,000-view B2B software or personal finance channel routinely commands $35 to $45 CPM ($875–$1,125+ per 60-second integration), whereas broad entertainment channels typically price around $12 to $18 CPM.",
      "The biggest mistake creators make is giving away Paid Ad Usage Rights (letting the brand run your video clip as a Meta/YouTube ad) and Category Exclusivity (blocking you from working with competitors for 30–90 days) for free. Industry standard adds +20% of your base rate per month of ad whitelisting and +15% per month of exclusivity.",
      "Plug in your 10-video average views above, select your niche and add-ons, and click 'Copy Rate Card Summary' to send a confident, professional anchor quote to your next brand inquiry.",
    ],
    formulaNotes: [
      "Base Sponsorship Rate = (Average 30-Day Views ÷ 1,000) × Niche CPM × Placement Multiplier.",
      "Paid Ad Usage Rights (Whitelisting) = +20% of base rate per licensed month.",
      "Category Exclusivity = +15% of base rate per locked month.",
      "Negotiation Strategy: Send the Opening Pitch Anchor (+25%) first so counteroffers settle near your Fair Market Rate.",
    ],
    faqs: [
      {
        question: "How much should a YouTube channel with 30,000 average views charge for a sponsorship?",
        answer:
          "For a standard 60-second mid-roll integration, a 30,000-view tech or business channel typically prices around $840 to $1,150 fair market value (and pitches $1,050–$1,400 initially), before adding usage rights or exclusivity.",
      },
      {
        question: "How much extra should I charge for a Dedicated Video vs a 60-second integration?",
        answer:
          "Dedicated videos typically cost 2.0x to 2.5x your standard 60-second integration rate because your entire upload slot, production time, and organic reach are devoted exclusively to one sponsor.",
      },
      {
        question: "Should I base my quote on subscriber count or average views?",
        answer:
          "Always use your average 30-day views across your last 10 non-outlier uploads. Agencies and performance brands evaluate sponsorships on expected Cost Per Thousand Views (CPM), not raw subscriber totals.",
      },
    ],
  },
];

export function getPseoToolBySlug(slug: string): PseoToolSpec | undefined {
  return pseoTools.find((t) => t.slug === slug);
}
