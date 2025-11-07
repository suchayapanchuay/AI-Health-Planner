// src/pages/SetupReview.jsx
import React from "react";
import Header from "./Header";
import { useNavigate } from "react-router-dom";

const THEME = {
  bg: "#FAF7F2",
  card: "#FFFFFF",
  text: "#0B1A2D",
  muted: "#3A4A5E",
  accent: "#1F3A93",
  chipBg: "#EAE3DA",
  stepBody: "#243252",
  stepActivity: "#4A2E1E",
  stepDiet: "#6F5936",
  stepBudget: "#22335B",
  stepHealth: "#4A2E1E",
  stepReview: "#6F5936",
  border: "rgba(0,0,0,0.18)",
  primaryBtn: "#23408E",
  white: "#FFFFFF",
};

// อ่านข้อมูลจาก localStorage (หรือใช้ค่า default)
function getReviewData() {
  try {
    const raw = localStorage.getItem("setupData");
    if (raw) return JSON.parse(raw);
  } catch {}
  // ตัวอย่างค่าเริ่มต้นให้เหมือนภาพ
  return {
    goal: "Lose weight",
    targets: "1800 kcal/day, 110g protein/day",
    mealsPerDay: "3",
    budgetTHB: "300",
    dietPrefs: "No restriction, Mild spice, Other",
  };
}

export default function SetupReview() {
  const navigate = useNavigate();
  const data = getReviewData();

  const goHome = () => navigate("/");
  const generate = () => navigate("/plan"); // ปลายทางหลัง Generate

  return (
    <div
      style={{
        background: THEME.bg,
        width: 1440,
        height: 1024,
        margin: "0 auto",
        fontFamily: "Inter, system-ui, -apple-system, Segoe UI, Roboto",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        position: "relative",
      }}
    >
      <style>{`::selection{background:#C6D8FF;color:#0B1A2D}`}</style>

      <Header />

      <h3 style={{ marginTop: 24, color: THEME.text, fontSize: 22, fontWeight: 800 }}>
        Progress Stepper
      </h3>

      {/* Stepper */}
      <div style={{ display: "flex", gap: 10, marginTop: 12, marginBottom: 28 }}>
        {[
          { label: "Goals" },
          { label: "Body", color: THEME.stepBody },
          { label: "Activity", color: THEME.stepActivity },
          { label: "Diet", color: THEME.stepDiet },
          { label: "Budget/Meals", color: THEME.stepBudget },
          { label: "Health/Safety", color: THEME.stepHealth },
          { label: "Review", active: true, color: THEME.stepReview },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              background: s.active ? s.color : THEME.chipBg,
              color: s.active ? "#fff" : THEME.text,
              padding: "10px 24px",
              borderRadius: 20,
              fontWeight: 700,
              boxShadow: "0 1px 2px rgba(0,0,0,0.15)",
            }}
          >
            {s.label}
          </div>
        ))}
      </div>

      {/* Review Card */}
      <div
        style={{
          width: 720,
          background: THEME.card,
          borderRadius: 12,
          boxShadow: "0 2px 6px rgba(0,0,0,0.18)",
          border: `1px solid ${THEME.border}`,
          padding: "28px 36px 34px",
          textAlign: "left",
        }}
      >
        <h2 style={{ color: THEME.text, fontSize: 22, fontWeight: 800, marginBottom: 20 }}>
          Review your info.
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "160px 1fr", rowGap: 14, columnGap: 18 }}>
          <div style={labelCell}>Goal</div>
          <div style={valueCell}>{data.goal || "-"}</div>

          <div style={labelCell}>Targets</div>
          <div style={valueCell}>{data.targets || "-"}</div>

          <div style={labelCell}>Meals/day</div>
          <div style={valueCell}>{data.mealsPerDay || "-"}</div>

          <div style={labelCell}>Budget</div>
          <div style={valueCell}>
            {data.budgetTHB ? `${data.budgetTHB} THB/day` : "-"}
          </div>

          <div style={labelCell}>Diet prefs</div>
          <div style={valueCell}>{data.dietPrefs || "-"}</div>
        </div>

        {/* Generate Button */}
        <div style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
          <button
            onClick={() => navigate("/generate")}
            style={{
              background: THEME.primaryBtn,
              color: THEME.white,
              padding: "10px 18px",
              border: "none",
              borderRadius: 8,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 2px 6px rgba(0,0,0,0.18)",
              transition: "transform .15s ease, box-shadow .15s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow = "0 4px 10px rgba(0,0,0,0.22)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 2px 6px rgba(0,0,0,0.18)";
            }}
          >
            Generate My Plan
          </button>
        </div>
      </div>

      {/* Bottom Nav */}
      <div
        style={{
          position: "absolute",
          bottom: 40,
          width: "90%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          onClick={() => navigate("/safety")}
          style={{ display: "flex", alignItems: "center", gap: 8, color: THEME.accent, fontWeight: 700, cursor: "pointer" }}
        >
          <span style={{ fontSize: 20 }}>←</span> Back
        </div>

        <div style={{ visibility: "hidden" }}>spacer</div>
      </div>
    </div>
  );
}

const labelCell = { color: THEME.text, fontWeight: 700 };
const valueCell = { color: THEME.text };
