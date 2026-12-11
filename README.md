# CreatorToolDeck (Site 2) + Dual-Site AI Content Studio

Next.js (App Router) + Tailwind CSS + Supabase + Vercel 기반 **글로벌 마이크로 웹 도구 허브(Site 2)** 및 **Site 1(`yuho75.blogspot.com`) 통합 AI 반자동 발행 스튜디오**입니다.

## 포함된 기능
- **5개 100% 브라우저 연산 MVP 도구** (각 도구 하단 SEO 설명/공식/FAQ + JSON-LD 스키마 포함):
  1. `/tools/safe-zone-tester` — TikTok / Reels / YouTube Shorts Safe-Zone Overlay Tester
  2. `/tools/ecommerce-margin-calculator` — Etsy / Shopify / Amazon FBA / eBay Profit & Break-Even ROAS Calculator
  3. `/tools/freelance-rate-calculator` — Freelance Hourly Rate & Client Quote Calculator
  4. `/tools/ai-api-cost-calculator` — OpenAI / Gemini / Claude / DeepSeek API Monthly Cost Calculator
  5. `/tools/aspect-ratio-dpi-resizer` — Print-on-Demand 300 DPI Audit & Social Aspect Ratio Resizer
- **데이터 기반 가이드 블로그 (`/blog`)** — Supabase `blog_posts` 테이블 연동 + 초기 고품질 영문 스타터 글 3편 내장
- **통합 AI 콘텐츠 스튜디오 (`/admin`)** — Site 2(Supabase) + Site 1(`yuho75.blogspot.com` Google Blogger API v3) 초안 생성·검수·원클릭 발행
- **애드센스 & SEO 필수 구조** — `robots.txt`, `sitemap.xml`, `public/ads.txt`, `/about`, `/privacy-policy`, `/terms`, `/contact`

## 사이트 이름/도메인 1줄로 바꾸기
`.env.local` (또는 Vercel Environment Variables)에서 아래 값만 수정하면 사이트 전체 로고, 메타태그, 사이트맵, 정책 페이지가 한 번에 변경됩니다.
```env
NEXT_PUBLIC_SITE_NAME=내최종브랜드명
NEXT_PUBLIC_SITE_URL=https://내도메인.com
NEXT_PUBLIC_CONTACT_EMAIL=hello@내도메인.com
NEXT_PUBLIC_ADSENSE_PUBLISHER_ID=ca-pub-XXXXXXXXXXXXXXXX
```

## 로컬 실행
```powershell
npm.cmd run dev
```

## Vercel 배포 및 연동 순서
1. 이 폴더를 GitHub 레포지토리에 푸시 → Vercel에서 Import & Deploy
2. Supabase 프로젝트 생성 → `supabase/schema.sql` 실행 → `.env`에 Supabase URL/Service Role Key 입력
3. Google AI Studio에서 `GEMINI_API_KEY` 발급 후 Vercel 환경변수 등록
4. Google Cloud Console에서 Blogger API v3 활성화 후 OAuth 키 입력 → `/admin`에서 `yuho75.blogspot.com` 원클릭 발행 연동
5. 개인 도메인 연결 후 `public/ads.txt`에 본인 애드센스 ID 입력 → 애드센스 신규 사이트 승인 신청
