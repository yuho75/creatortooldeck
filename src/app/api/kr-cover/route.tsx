import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

type SceneId =
  | "dark_stopwatch"
  | "pastel_glass_ui"
  | "pearl_app_icon"
  | "tilted_finance_card"
  | "warm_wallet_chart"
  | "mint_shield_savings"
  | "indigo_car_calendar"
  | "studio_purple_ai";

const ALL_SCENES: SceneId[] = [
  "dark_stopwatch",
  "pastel_glass_ui",
  "pearl_app_icon",
  "tilted_finance_card",
  "warm_wallet_chart",
  "mint_shield_savings",
  "indigo_car_calendar",
  "studio_purple_ai",
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function pickScene(title: string, category: string, forcedScene?: string | null): SceneId {
  if (forcedScene && ALL_SCENES.includes(forcedScene as SceneId)) {
    return forcedScene as SceneId;
  }

  const t = title.toLowerCase();
  const c = category.toLowerCase();

  // High-precision keyword routing so adjacent posts in the same category stay visually distinct
  if (t.includes("클라우디너리") || t.includes("cloudinary") || t.includes("로딩") || t.includes("속도") || t.includes("이미지")) {
    return "pastel_glass_ui";
  }
  if (t.includes("supabase") || t.includes("firebase") || t.includes("수파베이스") || t.includes("데이터베이스") || t.includes("백엔드")) {
    return "pearl_app_icon";
  }
  if (t.includes("버셀") || t.includes("vercel") || t.includes("배포") || t.includes("github") || t.includes("깃허브")) {
    return "studio_purple_ai";
  }
  if (t.includes("서버") || t.includes("호스팅") || t.includes("웹사이트") || t.includes("도메인") || t.includes("홈페이지")) {
    return "dark_stopwatch";
  }
  if (t.includes("연말정산") || t.includes("월세") || t.includes("세액공제") || t.includes("신용카드") || t.includes("환급") || t.includes("세금")) {
    return "tilted_finance_card";
  }
  if (t.includes("자동차세") || t.includes("연납") || t.includes("일정") || t.includes("마감") || t.includes("신청 기간")) {
    return "indigo_car_calendar";
  }
  if (t.includes("실업급여") || t.includes("최저임금") || t.includes("연봉") || t.includes("월급") || t.includes("지원금") || t.includes("수당")) {
    return "warm_wallet_chart";
  }
  if (t.includes("구독") || t.includes("절약") || t.includes("할인") || t.includes("통신비") || t.includes("무료") || t.includes("비용")) {
    return "mint_shield_savings";
  }
  if (t.includes("ai") || t.includes("gpt") || t.includes("클로드") || t.includes("자동화") || t.includes("제미나이") || t.includes("프롬프트")) {
    return hashString(title) % 2 === 0 ? "studio_purple_ai" : "pastel_glass_ui";
  }

  // Category fallback mixed with deterministic hash so colors always alternate nicely
  if (c.includes("세금") || c.includes("금융") || c.includes("절약")) {
    const pool: SceneId[] = ["tilted_finance_card", "mint_shield_savings", "indigo_car_calendar"];
    return pool[hashString(title) % pool.length];
  }
  if (c.includes("지원") || c.includes("복지") || c.includes("임금")) {
    const pool: SceneId[] = ["warm_wallet_chart", "mint_shield_savings"];
    return pool[hashString(title) % pool.length];
  }
  if (c.includes("ai") || c.includes("it") || c.includes("자동화")) {
    const pool: SceneId[] = ["dark_stopwatch", "pastel_glass_ui", "pearl_app_icon", "studio_purple_ai"];
    return pool[hashString(title) % pool.length];
  }

  return ALL_SCENES[hashString(title) % ALL_SCENES.length];
}

/* ============================================================================
   SCENE 0: Dark Navy Studio + Glowing Ring + Floating Doc + Stopwatch (Toss #1)
   ============================================================================ */
function renderDarkStopwatch() {
  return (
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #070d1f 0%, #0d1a3a 52%, #091229 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Ambient studio glow */}
      <div
        style={{
          position: "absolute",
          width: "620px",
          height: "620px",
          borderRadius: "999px",
          background: "radial-gradient(circle, rgba(49,130,246,0.34) 0%, rgba(49,130,246,0.06) 52%, rgba(0,0,0,0) 74%)",
          display: "flex",
        }}
      />
      {/* Subtle side accent glow */}
      <div
        style={{
          position: "absolute",
          left: "110px",
          top: "90px",
          width: "180px",
          height: "180px",
          borderRadius: "999px",
          background: "radial-gradient(circle, rgba(56,189,248,0.16) 0%, rgba(0,0,0,0) 70%)",
          display: "flex",
        }}
      />

      {/* Center 520x520 hero composition */}
      <div
        style={{
          width: "520px",
          height: "520px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        {/* Glowing neon orbital ring */}
        <div
          style={{
            position: "absolute",
            width: "340px",
            height: "340px",
            borderRadius: "999px",
            border: "5px solid rgba(59,130,246,0.62)",
            boxShadow: "0 0 42px rgba(49,130,246,0.55)",
            top: "105px",
            left: "115px",
            display: "flex",
          }}
        />

        {/* Tilted crisp document / server card */}
        <div
          style={{
            width: "260px",
            height: "310px",
            borderRadius: "28px",
            background: "linear-gradient(160deg, #ffffff 0%, #e8eff8 100%)",
            boxShadow: "0 28px 60px rgba(0,0,0,0.5)",
            transform: "rotate(-8deg) translateX(-42px) translateY(-10px)",
            padding: "34px 30px",
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            position: "relative",
          }}
        >
          <div style={{ width: "86px", height: "16px", borderRadius: "999px", background: "#3182f6", display: "flex" }} />
          <div style={{ width: "180px", height: "16px", borderRadius: "999px", background: "#cbd5e1", display: "flex" }} />
          <div style={{ width: "150px", height: "16px", borderRadius: "999px", background: "#dbe3ee", display: "flex" }} />
          <div style={{ width: "170px", height: "16px", borderRadius: "999px", background: "#dbe3ee", display: "flex" }} />
          <div
            style={{
              marginTop: "24px",
              width: "100%",
              height: "78px",
              borderRadius: "18px",
              background: "#eff6ff",
              border: "2px solid #dbeafe",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "12px",
            }}
          >
            <div style={{ width: "16px", height: "16px", borderRadius: "999px", background: "#10b981", display: "flex" }} />
            <div style={{ width: "92px", height: "14px", borderRadius: "999px", background: "#93c5fd", display: "flex" }} />
          </div>
        </div>

        {/* Coral-red notification dot */}
        <div
          style={{
            position: "absolute",
            top: "78px",
            left: "278px",
            width: "54px",
            height: "54px",
            borderRadius: "999px",
            background: "linear-gradient(135deg, #ff6b6b 0%, #ef4444 100%)",
            boxShadow: "0 12px 28px rgba(239,68,68,0.55)",
            display: "flex",
          }}
        />

        {/* Overlapping sleek stopwatch / speedometer circle */}
        <div
          style={{
            position: "absolute",
            bottom: "88px",
            right: "54px",
            width: "196px",
            height: "196px",
            borderRadius: "999px",
            background: "linear-gradient(145deg, #ffffff 0%, #e2e8f0 100%)",
            border: "10px solid #dbeafe",
            boxShadow: "0 24px 48px rgba(0,0,0,0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="110" height="110" viewBox="0 0 110 110">
            <circle cx="55" cy="55" r="44" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="4" />
            <path d="M55 55 L55 24" stroke="#1e293b" strokeWidth="7" strokeLinecap="round" />
            <path d="M55 55 L82 40" stroke="#3182f6" strokeWidth="7" strokeLinecap="round" />
            <circle cx="55" cy="55" r="8" fill="#3182f6" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   SCENE 1: Pastel Sky Blue + Floating Glass UI Cards & Calendar Grid (Toss #2)
   ============================================================================ */
function renderPastelGlassUi() {
  return (
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #eef6ff 0%, #e0eeff 48%, #f0f9ff 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Soft pastel orb */}
      <div
        style={{
          position: "absolute",
          width: "680px",
          height: "680px",
          borderRadius: "999px",
          background: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(147,197,253,0.22) 55%, rgba(255,255,255,0) 75%)",
          display: "flex",
        }}
      />

      {/* Side decorative floating glass bars for 1200x630 wide balance */}
      <div
        style={{
          position: "absolute",
          left: "96px",
          top: "190px",
          width: "170px",
          height: "240px",
          borderRadius: "24px",
          background: "rgba(255,255,255,0.62)",
          border: "2px solid rgba(255,255,255,0.9)",
          display: "flex",
          flexDirection: "column",
          padding: "24px",
          gap: "14px",
        }}
      >
        <div style={{ width: "60px", height: "12px", borderRadius: "999px", background: "#bfdbfe", display: "flex" }} />
        <div style={{ width: "110px", height: "12px", borderRadius: "999px", background: "#e2e8f0", display: "flex" }} />
        <div style={{ width: "86px", height: "12px", borderRadius: "999px", background: "#e2e8f0", display: "flex" }} />
      </div>

      <div
        style={{
          position: "absolute",
          right: "96px",
          top: "170px",
          width: "170px",
          height: "260px",
          borderRadius: "24px",
          background: "rgba(255,255,255,0.62)",
          border: "2px solid rgba(255,255,255,0.9)",
          display: "flex",
          flexDirection: "column",
          padding: "24px",
          gap: "14px",
        }}
      >
        <div style={{ width: "44px", height: "44px", borderRadius: "14px", background: "#dbeafe", display: "flex" }} />
        <div style={{ width: "112px", height: "12px", borderRadius: "999px", background: "#e2e8f0", display: "flex" }} />
        <div style={{ width: "84px", height: "12px", borderRadius: "999px", background: "#e2e8f0", display: "flex" }} />
      </div>

      {/* Center 520x520 hero UI composition */}
      <div
        style={{
          width: "520px",
          height: "520px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        {/* Back glass panel */}
        <div
          style={{
            position: "absolute",
            top: "76px",
            left: "44px",
            width: "300px",
            height: "240px",
            borderRadius: "26px",
            background: "rgba(255,255,255,0.92)",
            border: "2px solid #ffffff",
            boxShadow: "0 20px 44px rgba(49,130,246,0.12)",
            padding: "28px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "44px", height: "44px", borderRadius: "14px", background: "#3182f6", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="24" height="24" viewBox="0 0 24 24">
                <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill="#ffffff" />
              </svg>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ width: "110px", height: "14px", borderRadius: "999px", background: "#1e293b", display: "flex" }} />
              <div style={{ width: "76px", height: "10px", borderRadius: "999px", background: "#94a3b8", display: "flex" }} />
            </div>
          </div>
          <div style={{ width: "220px", height: "38px", borderRadius: "14px", background: "#3182f6", display: "flex", alignItems: "center", paddingLeft: "16px" }}>
            <div style={{ width: "120px", height: "12px", borderRadius: "999px", background: "rgba(255,255,255,0.85)", display: "flex" }} />
          </div>
          <div style={{ width: "180px", height: "34px", borderRadius: "14px", background: "#eff6ff", display: "flex", alignItems: "center", paddingLeft: "16px" }}>
            <div style={{ width: "96px", height: "10px", borderRadius: "999px", background: "#60a5fa", display: "flex" }} />
          </div>
        </div>

        {/* Front overlapping white card with dot-matrix UI & speed indicator */}
        <div
          style={{
            position: "absolute",
            bottom: "68px",
            right: "38px",
            width: "290px",
            height: "250px",
            borderRadius: "28px",
            background: "#ffffff",
            border: "2px solid #e2e8f0",
            boxShadow: "0 28px 54px rgba(15,23,42,0.12)",
            padding: "28px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ width: "110px", height: "14px", borderRadius: "999px", background: "#334155", display: "flex" }} />
            <div style={{ width: "44px", height: "24px", borderRadius: "999px", background: "#dcfce7", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: "12px", height: "12px", borderRadius: "999px", background: "#10b981", display: "flex" }} />
            </div>
          </div>

          {/* Crisp 3x4 dot matrix like Toss Tech's calendar UI */}
          <div style={{ display: "flex", flexDirection: "column", gap: "18px", padding: "6px 4px" }}>
            {[0, 1, 2].map((row) => (
              <div key={row} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                {[0, 1, 2, 3, 4].map((col) => {
                  const isHighlight = (row === 1 && col === 2) || (row === 0 && col === 4) || (row === 2 && col === 1);
                  return (
                    <div
                      key={col}
                      style={{
                        width: isHighlight ? "26px" : "18px",
                        height: isHighlight ? "26px" : "18px",
                        borderRadius: "999px",
                        background: isHighlight ? "#3182f6" : "#e2e8f0",
                        display: "flex",
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <div style={{ flex: 1, height: "12px", borderRadius: "999px", background: "#e2e8f0", display: "flex", overflow: "hidden" }}>
              <div style={{ width: "78%", height: "12px", borderRadius: "999px", background: "#3182f6", display: "flex" }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   SCENE 2: Pearl White + Flanking Soft Docs + Center 3D Toss Blue App Icon (Toss #4)
   ============================================================================ */
function renderPearlAppIcon() {
  return (
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(180deg, #f6f8fb 0%, #eef2f7 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Flanking soft white document cards */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "36px" }}>
        {[0, 1].map((idx) => (
          <div
            key={`l-${idx}`}
            style={{
              width: "126px",
              height: "156px",
              borderRadius: "22px",
              background: "#ffffff",
              border: "1px solid #e5e8eb",
              boxShadow: "0 12px 30px rgba(15,23,42,0.05)",
              padding: "22px 18px",
              display: "flex",
              flexDirection: "column",
              gap: "14px",
              opacity: idx === 0 ? 0.55 : 0.92,
            }}
          >
            <div style={{ width: "42px", height: "12px", borderRadius: "999px", background: "#dbeafe", display: "flex" }} />
            <div style={{ width: "84px", height: "10px", borderRadius: "999px", background: "#e5e8eb", display: "flex" }} />
            <div style={{ width: "70px", height: "10px", borderRadius: "999px", background: "#e5e8eb", display: "flex" }} />
            <div style={{ width: "78px", height: "10px", borderRadius: "999px", background: "#f1f5f9", display: "flex" }} />
          </div>
        ))}

        {/* Hero Center 3D Toss Blue App Icon */}
        <div
          style={{
            width: "240px",
            height: "240px",
            borderRadius: "58px",
            background: "linear-gradient(145deg, #4b95ff 0%, #3182f6 52%, #1b64da 100%)",
            boxShadow: "0 30px 64px rgba(49,130,246,0.36)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "4px solid rgba(255,255,255,0.35)",
          }}
        >
          {/* Clean white database/stack vector icon */}
          <svg width="116" height="116" viewBox="0 0 120 120">
            <ellipse cx="60" cy="30" rx="38" ry="15" fill="#ffffff" />
            <path d="M22 36 v22 c0 9 17 16 38 16 s38-7 38-16 V36 c0 9-17 16-38 16 s-38-7-38-16 z" fill="rgba(255,255,255,0.9)" />
            <path d="M22 66 v22 c0 9 17 16 38 16 s38-7 38-16 V66 c0 9-17 16-38 16 s-38-7-38-16 z" fill="rgba(255,255,255,0.78)" />
          </svg>
        </div>

        {[0, 1].map((idx) => (
          <div
            key={`r-${idx}`}
            style={{
              width: "126px",
              height: "156px",
              borderRadius: "22px",
              background: "#ffffff",
              border: "1px solid #e5e8eb",
              boxShadow: "0 12px 30px rgba(15,23,42,0.05)",
              padding: "22px 18px",
              display: "flex",
              flexDirection: "column",
              gap: "14px",
              opacity: idx === 1 ? 0.55 : 0.92,
            }}
          >
            <div style={{ width: "42px", height: "12px", borderRadius: "999px", background: "#dbeafe", display: "flex" }} />
            <div style={{ width: "84px", height: "10px", borderRadius: "999px", background: "#e5e8eb", display: "flex" }} />
            <div style={{ width: "70px", height: "10px", borderRadius: "999px", background: "#e5e8eb", display: "flex" }} />
            <div style={{ width: "78px", height: "10px", borderRadius: "999px", background: "#f1f5f9", display: "flex" }} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   SCENE 3: Cool Frosted Slate + Tilted Toss Bank Refund Card (Toss #3)
   ============================================================================ */
function renderTiltedFinanceCard() {
  return (
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #e7edf5 0%, #dce6f2 52%, #edf2f8 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Soft top-right ambient circle */}
      <div
        style={{
          position: "absolute",
          width: "560px",
          height: "560px",
          borderRadius: "999px",
          background: "radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 70%)",
          display: "flex",
        }}
      />

      {/* Center hero tilted mobile banking UI */}
      <div
        style={{
          width: "520px",
          height: "520px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <div
          style={{
            width: "340px",
            height: "390px",
            borderRadius: "36px",
            background: "#ffffff",
            boxShadow: "0 32px 64px rgba(15,23,42,0.14)",
            border: "2px solid rgba(255,255,255,0.95)",
            transform: "rotate(-7deg)",
            padding: "36px 34px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* Top app pill */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "16px",
                  background: "#eff6ff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width="26" height="26" viewBox="0 0 24 24">
                  <path d="M12 2L3 7v2h18V7l-9-5zm-7 9v7h3v-7H5zm5.5 0v7h3v-7h-3zM16 11v7h3v-7h-3zM3 20v2h18v-2H3z" fill="#3182f6" />
                </svg>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <div style={{ width: "110px", height: "14px", borderRadius: "999px", background: "#191f28", display: "flex" }} />
                <div style={{ width: "72px", height: "10px", borderRadius: "999px", background: "#94a3b8", display: "flex" }} />
              </div>
            </div>
          </div>

          {/* Highlight refund panel */}
          <div
            style={{
              width: "100%",
              padding: "24px 22px",
              borderRadius: "22px",
              background: "#f2f8ff",
              border: "2px solid #dbeafe",
              display: "flex",
              flexDirection: "column",
              gap: "14px",
            }}
          >
            <div style={{ width: "90px", height: "12px", borderRadius: "999px", background: "#3182f6", display: "flex" }} />
            <div style={{ width: "196px", height: "22px", borderRadius: "999px", background: "#1e293b", display: "flex" }} />
            <div style={{ width: "148px", height: "12px", borderRadius: "999px", background: "#94a3b8", display: "flex" }} />
          </div>

          {/* Bottom action bar */}
          <div style={{ display: "flex", gap: "12px" }}>
            <div style={{ flex: 1, height: "48px", borderRadius: "16px", background: "#3182f6", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: "74px", height: "12px", borderRadius: "999px", background: "#ffffff", display: "flex" }} />
            </div>
          </div>
        </div>

        {/* Floating Emerald Check Badge */}
        <div
          style={{
            position: "absolute",
            right: "54px",
            bottom: "82px",
            width: "112px",
            height: "112px",
            borderRadius: "999px",
            background: "linear-gradient(135deg, #34d399 0%, #059669 100%)",
            boxShadow: "0 20px 42px rgba(16,185,129,0.42)",
            border: "6px solid #ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="54" height="54" viewBox="0 0 24 24">
            <path d="M5 13l4 4L19 7" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   SCENE 4: Warm Cream & Peach + Rising Salary/Benefit Chart Card
   ============================================================================ */
function renderWarmWalletChart() {
  return (
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 52%, #fef3c7 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "620px",
          height: "620px",
          borderRadius: "999px",
          background: "radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(251,146,60,0.12) 55%, rgba(255,255,255,0) 75%)",
          display: "flex",
        }}
      />

      <div
        style={{
          width: "520px",
          height: "520px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        {/* Main crisp white analytics card */}
        <div
          style={{
            width: "390px",
            height: "310px",
            borderRadius: "34px",
            background: "#ffffff",
            boxShadow: "0 28px 60px rgba(194,65,12,0.12)",
            border: "2px solid rgba(255,255,255,0.95)",
            padding: "36px 38px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ width: "86px", height: "12px", borderRadius: "999px", background: "#fdba74", display: "flex" }} />
              <div style={{ width: "160px", height: "20px", borderRadius: "999px", background: "#191f28", display: "flex" }} />
            </div>
            <div
              style={{
                width: "54px",
                height: "54px",
                borderRadius: "18px",
                background: "#fff7ed",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24">
                <path d="M5 17l5-5 4 4 6-7" fill="none" stroke="#ea580c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M15 9h5v5" fill="none" stroke="#ea580c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          {/* Rising Bar Chart */}
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", height: "145px", paddingTop: "10px" }}>
            <div style={{ width: "44px", height: "54px", borderRadius: "14px", background: "#f1f5f9", display: "flex" }} />
            <div style={{ width: "44px", height: "78px", borderRadius: "14px", background: "#e2e8f0", display: "flex" }} />
            <div style={{ width: "44px", height: "102px", borderRadius: "14px", background: "#fed7aa", display: "flex" }} />
            <div style={{ width: "44px", height: "124px", borderRadius: "14px", background: "#fb923c", display: "flex" }} />
            <div
              style={{
                width: "44px",
                height: "145px",
                borderRadius: "14px",
                background: "linear-gradient(180deg, #f97316 0%, #ea580c 100%)",
                boxShadow: "0 10px 24px rgba(234,88,12,0.35)",
                display: "flex",
              }}
            />
          </div>
        </div>

        {/* Floating Golden Coin Circle */}
        <div
          style={{
            position: "absolute",
            top: "74px",
            right: "36px",
            width: "96px",
            height: "96px",
            borderRadius: "999px",
            background: "linear-gradient(145deg, #fde047 0%, #f59e0b 100%)",
            boxShadow: "0 18px 36px rgba(245,158,11,0.38)",
            border: "6px solid #ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="46" height="46" viewBox="0 0 24 24">
            <path d="M5 6l3 12 4-9 4 9 3-12" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4 11h16" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   SCENE 5: Fresh Mint Pastel + 3D Emerald Shield/Savings Icon
   ============================================================================ */
function renderMintShieldSavings() {
  return (
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #e0f2fe 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "600px",
          height: "600px",
          borderRadius: "999px",
          background: "radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(16,185,129,0.14) 55%, rgba(255,255,255,0) 76%)",
          display: "flex",
        }}
      />

      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "34px" }}>
        {/* Left mini pill card */}
        <div
          style={{
            width: "148px",
            height: "184px",
            borderRadius: "26px",
            background: "rgba(255,255,255,0.88)",
            border: "2px solid #ffffff",
            boxShadow: "0 16px 36px rgba(5,150,105,0.08)",
            padding: "24px 20px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: "16px",
          }}
        >
          <div style={{ width: "44px", height: "44px", borderRadius: "14px", background: "#d1fae5", display: "flex" }} />
          <div style={{ width: "92px", height: "12px", borderRadius: "999px", background: "#cbd5e1", display: "flex" }} />
          <div style={{ width: "68px", height: "12px", borderRadius: "999px", background: "#e2e8f0", display: "flex" }} />
        </div>

        {/* Center 3D Emerald App Icon */}
        <div
          style={{
            width: "244px",
            height: "244px",
            borderRadius: "60px",
            background: "linear-gradient(145deg, #34d399 0%, #10b981 52%, #059669 100%)",
            boxShadow: "0 30px 64px rgba(16,185,129,0.36)",
            border: "5px solid rgba(255,255,255,0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="118" height="118" viewBox="0 0 120 120">
            <path
              d="M60 14 L98 28 V58 C98 83 80 100 60 108 C40 100 22 83 22 58 V28 L60 14 Z"
              fill="rgba(255,255,255,0.94)"
            />
            <path
              d="M44 60 L55 71 L78 46"
              fill="none"
              stroke="#059669"
              strokeWidth="9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Right mini pill card */}
        <div
          style={{
            width: "148px",
            height: "184px",
            borderRadius: "26px",
            background: "rgba(255,255,255,0.88)",
            border: "2px solid #ffffff",
            boxShadow: "0 16px 36px rgba(5,150,105,0.08)",
            padding: "24px 20px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: "16px",
          }}
        >
          <div style={{ width: "86px", height: "14px", borderRadius: "999px", background: "#10b981", display: "flex" }} />
          <div style={{ width: "96px", height: "12px", borderRadius: "999px", background: "#cbd5e1", display: "flex" }} />
          <div style={{ width: "74px", height: "12px", borderRadius: "999px", background: "#e2e8f0", display: "flex" }} />
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   SCENE 6: Soft Indigo Pastel + Sleek Calendar & Deadline Badge
   ============================================================================ */
function renderIndigoCarCalendar() {
  return (
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #eef2ff 0%, #e0e7ff 54%, #f5f3ff 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "600px",
          height: "600px",
          borderRadius: "999px",
          background: "radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(99,102,241,0.16) 55%, rgba(255,255,255,0) 76%)",
          display: "flex",
        }}
      />

      <div
        style={{
          width: "520px",
          height: "520px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        {/* Sleek Calendar Card */}
        <div
          style={{
            width: "340px",
            height: "330px",
            borderRadius: "36px",
            background: "#ffffff",
            boxShadow: "0 28px 60px rgba(67,56,202,0.16)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            border: "2px solid rgba(255,255,255,0.95)",
          }}
        >
          {/* Indigo Header Strip */}
          <div
            style={{
              width: "100%",
              height: "88px",
              background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 38px",
            }}
          >
            <div style={{ width: "22px", height: "22px", borderRadius: "999px", background: "rgba(255,255,255,0.9)", display: "flex" }} />
            <div style={{ width: "110px", height: "14px", borderRadius: "999px", background: "rgba(255,255,255,0.5)", display: "flex" }} />
            <div style={{ width: "22px", height: "22px", borderRadius: "999px", background: "rgba(255,255,255,0.9)", display: "flex" }} />
          </div>

          {/* Calendar Grid */}
          <div
            style={{
              flex: 1,
              padding: "32px 34px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            {[0, 1, 2].map((r) => (
              <div key={r} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                {[0, 1, 2, 3].map((c) => {
                  const active = r === 1 && c === 2;
                  return (
                    <div
                      key={c}
                      style={{
                        width: "46px",
                        height: "46px",
                        borderRadius: "15px",
                        background: active ? "#4f46e5" : "#f1f5f9",
                        boxShadow: active ? "0 10px 20px rgba(79,70,229,0.35)" : "none",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {active ? (
                        <div style={{ width: "16px", height: "16px", borderRadius: "999px", background: "#ffffff", display: "flex" }} />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Floating Discount / Star Badge */}
        <div
          style={{
            position: "absolute",
            right: "42px",
            bottom: "68px",
            width: "108px",
            height: "108px",
            borderRadius: "30px",
            background: "linear-gradient(135deg, #38bdf8 0%, #3182f6 100%)",
            boxShadow: "0 20px 42px rgba(49,130,246,0.42)",
            border: "6px solid #ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="50" height="50" viewBox="0 0 24 24">
            <path
              d="M12 3l2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5L12 3z"
              fill="#ffffff"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   SCENE 7: Soft Lilac & Sky Studio + Glowing AI Workflow & Sparkle Card
   ============================================================================ */
function renderStudioPurpleAi() {
  return (
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #f5f3ff 0%, #ede9fe 48%, #eff6ff 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "640px",
          height: "640px",
          borderRadius: "999px",
          background: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(139,92,246,0.16) 54%, rgba(255,255,255,0) 76%)",
          display: "flex",
        }}
      />

      <div
        style={{
          width: "520px",
          height: "520px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        {/* Back tilted lavender card */}
        <div
          style={{
            position: "absolute",
            width: "320px",
            height: "280px",
            borderRadius: "34px",
            background: "linear-gradient(135deg, #a78bfa 0%, #6366f1 100%)",
            transform: "rotate(-9deg) translateX(-28px) translateY(14px)",
            opacity: 0.25,
            display: "flex",
          }}
        />

        {/* Center crisp white AI studio card */}
        <div
          style={{
            width: "360px",
            height: "310px",
            borderRadius: "36px",
            background: "#ffffff",
            boxShadow: "0 28px 60px rgba(99,102,241,0.16)",
            border: "2px solid rgba(255,255,255,0.95)",
            padding: "36px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Glowing Gradient AI Orb */}
          <div
            style={{
              width: "136px",
              height: "136px",
              borderRadius: "40px",
              background: "linear-gradient(135deg, #8b5cf6 0%, #6366f1 48%, #3182f6 100%)",
              boxShadow: "0 22px 44px rgba(99,102,241,0.38)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="72" height="72" viewBox="0 0 48 48">
              <path
                d="M24 4 L28.5 18.5 L43 23 L28.5 27.5 L24 42 L19.5 27.5 L5 23 L19.5 18.5 Z"
                fill="#ffffff"
              />
              <circle cx="38" cy="11" r="3.5" fill="rgba(255,255,255,0.85)" />
            </svg>
          </div>

          {/* Clean prompt skeleton pills */}
          <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "12px", alignItems: "center" }}>
            <div style={{ width: "220px", height: "16px", borderRadius: "999px", background: "#1e293b", display: "flex" }} />
            <div style={{ width: "160px", height: "12px", borderRadius: "999px", background: "#cbd5e1", display: "flex" }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function renderScene(scene: SceneId) {
  switch (scene) {
    case "dark_stopwatch":
      return renderDarkStopwatch();
    case "pastel_glass_ui":
      return renderPastelGlassUi();
    case "pearl_app_icon":
      return renderPearlAppIcon();
    case "tilted_finance_card":
      return renderTiltedFinanceCard();
    case "warm_wallet_chart":
      return renderWarmWalletChart();
    case "mint_shield_savings":
      return renderMintShieldSavings();
    case "indigo_car_calendar":
      return renderIndigoCarCalendar();
    case "studio_purple_ai":
    default:
      return renderStudioPurpleAi();
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const rawTitle = (searchParams.get("title") || "실전 가이드").trim();
  const category = (searchParams.get("category") || "실전 가이드").trim();
  const forcedScene = searchParams.get("scene");

  const scene = pickScene(rawTitle, category, forcedScene);

  return new ImageResponse(renderScene(scene), {
    width: 1200,
    height: 630,
    headers: {
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
}
