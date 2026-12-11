import { getSupabaseServerClient } from "@/lib/supabase";

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  relatedToolSlug?: string;
  publishedAt: string;
  readingTime: string;
  contentHtml: string;
  coverImageUrl?: string;
}

const STARTER_POSTS: BlogPost[] = [
  {
    id: "starter-1",
    slug: "etsy-vs-shopify-vs-amazon-fba-true-profit-margin-breakdown",
    title: "Etsy vs. Shopify vs. Amazon FBA: Real Profit Margin Breakdown on a $35 Product",
    excerpt:
      "We ran the exact same $35 physical product across Etsy US, Shopify Basic, eBay, and Amazon FBA to see how referral fees, fulfillment, and Break-Even ROAS change your take-home profit.",
    category: "E-Commerce",
    relatedToolSlug: "ecommerce-margin-calculator",
    publishedAt: "2026-12-10",
    readingTime: "6 min read",
    contentHtml: `
      <p>Choosing between <strong>Etsy, Shopify, eBay, and Amazon FBA</strong> is rarely about monthly subscription fees—it comes down to per-order fee drag and how much room you have left to run paid ads profitably.</p>
      <h2>The Exact Benchmark Scenario</h2>
      <p>To make an apples-to-apples comparison, we ran the exact same SKU through our E-Commerce Profit &amp; Fee Margin Calculator using these numbers:</p>
      <ul>
        <li><strong>Selling Price:</strong> $35.00 + $5.00 buyer shipping ($40.00 gross order)</li>
        <li><strong>Product Cost (COGS):</strong> $11.00</li>
        <li><strong>Actual Shipping &amp; Packaging:</strong> $4.50</li>
        <li><strong>Paid Ad Spend (CPA):</strong> $4.00 per order</li>
      </ul>
      <h2>Side-by-Side Net Profit Comparison</h2>
      <table>
        <thead>
          <tr><th>Marketplace</th><th>Platform Fees</th><th>Net Profit</th><th>Net Margin</th><th>Break-Even ROAS</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Shopify (Basic)</strong></td><td>$1.46</td><td>$19.04</td><td>47.6%</td><td>1.74x</td></tr>
          <tr><td><strong>Etsy (US Seller)</strong></td><td>$4.25</td><td>$16.25</td><td>40.6%</td><td>1.98x</td></tr>
          <tr><td><strong>eBay (US Standard)</strong></td><td>$5.70</td><td>$14.80</td><td>37.0%</td><td>2.13x</td></tr>
          <tr><td><strong>Amazon FBA</strong></td><td>$10.25</td><td>$10.25</td><td>25.6%</td><td>2.81x</td></tr>
        </tbody>
      </table>
      <h2>Key Takeaways for Solo Sellers</h2>
      <p><strong>1. Shopify keeps the highest margin per sale</strong>, which makes paid social acquisition (Meta/TikTok ads) significantly easier because your Break-Even ROAS sits at just 1.74x. However, you must drive your own traffic.</p>
      <p><strong>2. Etsy sits in the sweet spot for early organic discovery</strong>—you give up roughly $2.79 more per order than Shopify, but built-in marketplace search intent often reduces your initial ad spend to zero. Watch out for mandatory 12%–15% Offsite Ads fees once your shop crosses $10,000 in annual revenue.</p>
      <p><strong>3. Amazon FBA demands higher pricing or lower COGS.</strong> With 15% referral plus FBA pick-and-pack fees, a $35 item needs nearly a 2.81x ROAS just to break even on ads.</p>
    `,
  },
  {
    id: "starter-2",
    slug: "openai-vs-gemini-vs-claude-monthly-api-cost-benchmark",
    title: "OpenAI vs. Gemini vs. Claude API Pricing: Real Monthly Cost for 1,000 Requests/Day",
    excerpt:
      "A side-by-side token cost analysis showing how model routing and 20% prompt caching can slash your SaaS or content automation API bill by over 90%.",
    category: "AI & Tech",
    relatedToolSlug: "ai-api-cost-calculator",
    publishedAt: "2026-12-09",
    readingTime: "5 min read",
    contentHtml: `
      <p>When solo developers launch an AI-powered SaaS tool or automated content pipeline, default API choices often silently destroy unit economics. Choosing a flagship reasoning model for routine structured tasks can cost <strong>20x more</strong> than necessary.</p>
      <h2>Benchmark Workload (30,000 Monthly Calls)</h2>
      <p>Using our AI API Cost Calculator, we modeled a realistic production SaaS or editorial workflow: <strong>1,000 requests per day</strong>, <strong>1,500 input tokens</strong>, <strong>600 output tokens</strong>, and a modest <strong>20% prompt cache hit rate</strong>.</p>
      <table>
        <thead>
          <tr><th>Model</th><th>Input / 1M</th><th>Output / 1M</th><th>Monthly Bill</th><th>Annual Bill</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Gemini 2.5 Flash</strong></td><td>$0.15</td><td>$0.60</td><td>$16.54</td><td>$198</td></tr>
          <tr><td><strong>DeepSeek Chat (V3)</strong></td><td>$0.27</td><td>$1.10</td><td>$30.15</td><td>$362</td></tr>
          <tr><td><strong>GPT-4.1 mini</strong></td><td>$0.40</td><td>$1.60</td><td>$44.10</td><td>$529</td></tr>
          <tr><td><strong>Claude Haiku 3.5</strong></td><td>$0.80</td><td>$4.00</td><td>$101.52</td><td>$1,218</td></tr>
          <tr><td><strong>GPT-4.1</strong></td><td>$2.00</td><td>$8.00</td><td>$220.50</td><td>$2,646</td></tr>
          <tr><td><strong>Gemini 2.5 Pro</strong></td><td>$1.25</td><td>$10.00</td><td>$227.81</td><td>$2,734</td></tr>
          <tr><td><strong>Claude Sonnet 4</strong></td><td>$3.00</td><td>$15.00</td><td>$380.70</td><td>$4,568</td></tr>
        </tbody>
      </table>
      <h2>The 80/20 Model Routing Strategy</h2>
      <p>Instead of paying $380/month for every single call, route 80% of tasks (JSON formatting, meta tags, FAQ drafting, classification) to <strong>Gemini 2.5 Flash</strong> or <strong>GPT-4.1 mini</strong>, and escalate only the 20% high-nuance tasks to flagship models. Most solo builders immediately cut monthly LLM spend by 75% to 85%.</p>
    `,
  },
  {
    id: "starter-3",
    slug: "tiktok-reels-shorts-safe-zone-guide-1080x1920",
    title: "TikTok, Instagram Reels & YouTube Shorts Safe-Zone Cheat Sheet (1080×1920)",
    excerpt:
      "Exact pixel margins for vertical video hooks and subtitles so platform buttons and captions never cover your message.",
    category: "Creators",
    relatedToolSlug: "safe-zone-tester",
    publishedAt: "2026-12-08",
    readingTime: "4 min read",
    contentHtml: `
      <p>If your viewer cannot read the first line of your hook because TikTok's caption block or YouTube's subscribe button sits right on top of it, your retention graph drops off a cliff inside two seconds.</p>
      <h2>Universal Cross-Platform Safe Margins (1080×1920)</h2>
      <p>Rather than exporting three separate video edits for TikTok, Instagram Reels, and YouTube Shorts, use this universal overlap safe box inside CapCut, Premiere Pro, or DaVinci Resolve:</p>
      <ul>
        <li><strong>Top Margin:</strong> Keep at least <strong>250px (13%)</strong> clear of status bars and search tabs.</li>
        <li><strong>Bottom Margin:</strong> Keep at least <strong>470px (24.5%)</strong> clear for captions, hashtags, and CTA bars.</li>
        <li><strong>Right Margin:</strong> Keep at least <strong>180px (16.5%)</strong> clear for Like, Comment, Save, and Share icons.</li>
        <li><strong>Left Margin:</strong> Keep at least <strong>60px (5.5%)</strong> of breathing room so text never touches rounded phone bezels.</li>
      </ul>
      <h2>Quick Pre-Export Checklist</h2>
      <p>Before publishing, export a single frame (JPG/PNG) from your timeline and drop it into our Safe-Zone Overlay Tester above. You will spot overlapping captions in 5 seconds flat—before the algorithm tests your video.</p>
    `,
  },
];

export async function getAllPosts(): Promise<BlogPost[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return STARTER_POSTS;

  try {
    const { data, error } = await supabase
      .from("blog_posts")
      .select("id, slug, title, excerpt, category, related_tool_slug, published_at, reading_time, content_html, cover_image_url")
      .eq("target_site", "site2_main")
      .eq("status", "published")
      .order("published_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return STARTER_POSTS;
    }

    const dbPosts: BlogPost[] = data.map((row) => ({
      id: String(row.id),
      slug: row.slug,
      title: row.title,
      excerpt: row.excerpt || "",
      category: row.category || "Guides",
      relatedToolSlug: row.related_tool_slug || undefined,
      publishedAt: row.published_at ? String(row.published_at).slice(0, 10) : "2026-12-11",
      readingTime: row.reading_time || "5 min read",
      contentHtml: row.content_html || "",
      coverImageUrl: row.cover_image_url || undefined,
    }));

    // Merge DB posts + non-duplicate starter posts
    const dbSlugs = new Set(dbPosts.map((p) => p.slug));
    return [...dbPosts, ...STARTER_POSTS.filter((p) => !dbSlugs.has(p.slug))];
  } catch {
    return STARTER_POSTS;
  }
}

export async function getPostBySlug(slug: string): Promise<BlogPost | undefined> {
  const posts = await getAllPosts();
  return posts.find((p) => p.slug === slug);
}
