import React, { useEffect, useMemo, useState } from "react";
import Header from "./Header";
import { useNavigate } from "react-router-dom";

const THEME = {
  bg: "#FAF7F2",
  text: "#0B1A2D",
  muted: "#3A4A5E",
  barTrack: "#D9DCE2",
  barFill: "#23408E",
  icon: "#23408E",
  btn: "#3B5DD9",
  btnText: "#FFFFFF",
};

export default function GeneratePlanLoading() {
  const navigate = useNavigate();

  // จำลองความคืบหน้า 0 → 100
  const [progress, setProgress] = useState(0);

  // รายการขั้นตอน (เรียงตามที่แสดงในภาพ)
  const steps = useMemo(
    () => [
      { key: "analyze", label: "Analyzing your personal data ...", icon: "✔" },
      { key: "calc", label: "Calculating your calorie and nutrition needs ...", icon: "⚙️" },
      { key: "meal", label: "Creating your meal plan ...", icon: "🍽️" },
      { key: "workout", label: "Designing your workout plan ...", icon: "💪" },
      { key: "schedule", label: "Aligning plan with your work & sleep schedule ...", icon: "🕒" },
      { key: "dashboard", label: "Preparing your personalized dashboard ...", icon: "📊" },
    ],
    []
  );

  // map progress → index ของ step ที่ทำเสร็จ
  const completedIdx = Math.floor((progress / 100) * steps.length) - 1;

  useEffect(() => {
    // เร่งให้เสร็จใน ~6–8 วินาทีแบบเนียน ๆ
    let t = 0;
    const id = setInterval(() => {
      t += 1;
      setProgress((p) => {
        // เพิ่มแบบ non-linear เล็กน้อย
        const next = p + Math.max(1, 4 - Math.floor(p / 25));
        return Math.min(next, 100);
      });
    }, 180);
    return () => clearInterval(id);
  }, []);

  const goPlan = () => navigate("/plan"); // ปรับปลายทางตามจริง

  return (
    <div
      style={{
        background: THEME.bg,
        width: 1440,
        height: 1024,
        margin: "0 auto",
        fontFamily: "Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <style>{`::selection{background:#C6D8FF;color:#0B1A2D}`}</style>

      <Header />

      {/* Title */}
      <div style={{ marginTop: 72, textAlign: "center" }}>
        <h1 style={{ color: THEME.text, fontSize: 36, fontWeight: 800, marginBottom: 10 }}>
          Generate your 7-days plan
        </h1>
        <p style={{ color: THEME.muted, maxWidth: 520, lineHeight: 1.6, margin: "0 auto" }}>
          Please wait while our AI analyzes your lifestyle
          <br />
          and creates a plan just for you.
        </p>
      </div>

      {/* Progress bar */}
      <div style={{ width: 680, marginTop: 36 }}>
        <div
          style={{
            width: "100%",
            height: 10,
            background: THEME.barTrack,
            borderRadius: 6,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: "100%",
              background: THEME.barFill,
              transition: "width .18s ease",
            }}
          />
        </div>
      </div>

      {/* Steps */}
      <div style={{ marginTop: 28, width: 680 }}>
        {steps.map((s, idx) => {
          const done = idx <= completedIdx;
          return (
            <div
              key={s.key}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "10px 0",
              }}
            >
              <span
                aria-hidden
                style={{
                  width: 22,
                  textAlign: "center",
                  color: THEME.icon,
                  fontSize: 18,
                }}
              >
                {done ? "✔" : s.icon}
              </span>
              <span
                style={{
                  color: done ? THEME.text : THEME.muted,
                  fontWeight: done ? 600 : 500,
                }}
              >
                {s.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Quote */}
      <div style={{ marginTop: 28, color: THEME.muted, textAlign: "center" }}>
        Every healthy change starts with one small step.
      </div>

      {/* CTA */}
      <button
        onClick={() => navigate("/plan")}
        disabled={progress < 100}
        style={{
          marginTop: 28,
          background: progress < 100 ? "#98AFE8" : THEME.btn,
          color: THEME.btnText,
          padding: "12px 22px",
          border: "none",
          borderRadius: 10,
          fontWeight: 700,
          cursor: progress < 100 ? "not-allowed" : "pointer",
          boxShadow: "0 2px 6px rgba(0,0,0,0.18)",
          transition: "transform .15s ease, box-shadow .15s ease, background .15s ease",
        }}
        onMouseOver={(e) => {
          if (progress >= 100) {
            e.currentTarget.style.transform = "translateY(-1px)";
            e.currentTarget.style.boxShadow = "0 4px 10px rgba(0,0,0,0.22)";
          }
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.boxShadow = "0 2px 6px rgba(0,0,0,0.18)";
        }}
      >
        View My Plan
      </button>
    </div>
  );
}
