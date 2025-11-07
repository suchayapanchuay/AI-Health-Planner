// src/pages/SetupHealthSafety.jsx
import React, { useState } from "react";
import Header from "./Header";
import { useNavigate } from "react-router-dom";

const THEME = {
  bg: "#FAF7F2",
  card: "#FFFFFF",
  text: "#0B1A2D",
  muted: "#3A4A5E",
  accent: "#1F3A93",
  chipBg: "#EAE3DA",
  activeChip: "#4A2E1E",     // Health/Safety tab (น้ำตาลเข้ม)
  inputBg: "#EDE3D6",
  inputText: "#0B1A2D",
  border: "rgba(0,0,0,0.18)",
};

export default function SetupHealthSafety() {
  const navigate = useNavigate();

  // Medical conditions
  const [condition, setCondition] = useState("");
  const [otherText, setOtherText] = useState("");

  // Notifications
  const [weeklySummary, setWeeklySummary] = useState(false);
  const [dailyReminders, setDailyReminders] = useState(false);

  const goNext  = () => navigate("/setup/review");
  const goHome  = () => navigate("/");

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
      {/* สีตอนคลุมข้อความ (ไม่เป็นสีขาว) */}
      <style>{`::selection{background:#C6D8FF;color:#0B1A2D}`}</style>

      <Header />

      <h3 style={{ marginTop: 24, color: THEME.text, fontSize: 22, fontWeight: 800 }}>
        Progress Stepper
      </h3>

      {/* Stepper */}
      <div style={{ display: "flex", gap: 10, marginTop: 12, marginBottom: 28 }}>
        {[
          { label: "Goals" },
          { label: "Body", color: "#243252" },
          { label: "Activity", color: "#4A2E1E" },
          { label: "Diet", color: "#6F5936" },
          { label: "Budget/Meals", color: "#22335B" },
          { label: "Health/Safety", active: true, color: THEME.activeChip },
          { label: "Review" },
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

      {/* Card */}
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
        {/* NOTE: ภาพตัวอย่างเขียนหัวข้อเป็น Budget & daily meals.
            ถ้าต้องการเปลี่ยนเป็น Health & safety ให้แก้ข้อความบรรทัดล่างนี้ได้เลย */}
        <h2 style={{ color: THEME.text, fontSize: 22, fontWeight: 800, marginBottom: 18 }}>
          Budget & daily meals.
        </h2>

        {/* Medical conditions */}
        <div style={{ color: THEME.text, marginBottom: 18 }}>
          <div style={{ fontWeight: 700, marginBottom: 12 }}>Medical conditions</div>

          {[
            { key: "diabetes", label: "Diabetes" },
            { key: "hypertension", label: "Hypertension" },
            { key: "pregnancy", label: "Pregnancy" },
            { key: "none", label: "None" },
            { key: "other", label: "Other" },
          ].map((opt) => (
            <div key={opt.key} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <input
                type="radio"
                name="condition"
                value={opt.key}
                checked={condition === opt.key}
                onChange={(e) => setCondition(e.target.value)}
                style={{ accentColor: "#1F3A93" }}
              />
              <span>{opt.label}</span>

              {opt.key === "other" && condition === "other" && (
                <input
                  type="text"
                  value={otherText}
                  onChange={(e) => setOtherText(e.target.value)}
                  placeholder="e.g., gout, thyroid"
                  style={inputStyle(200)}
                />
              )}
            </div>
          ))}
        </div>

        {/* Notifications opt-in */}
        <div style={{ color: THEME.text }}>
          <div style={{ fontWeight: 700, marginBottom: 12 }}>Notifications opt-in</div>

          <label style={checkRowStyle}>
            <input
              type="checkbox"
              checked={weeklySummary}
              onChange={(e) => setWeeklySummary(e.target.checked)}
              style={{ accentColor: "#1F3A93" }}
            />
            <span>Weekly summary</span>
          </label>

          <label style={checkRowStyle}>
            <input
              type="checkbox"
              checked={dailyReminders}
              onChange={(e) => setDailyReminders(e.target.checked)}
              style={{ accentColor: "#1F3A93" }}
            />
            <span>Daily reminders (email/push)</span>
          </label>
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
          onClick={() => navigate("/budget")}
          style={{ display: "flex", alignItems: "center", gap: 8, color: THEME.accent, fontWeight: 700, cursor: "pointer" }}
        >
          <span style={{ fontSize: 20 }}>←</span> Back
        </div>

        <div
          onClick={() => navigate("/review")}
          style={{ display: "flex", alignItems: "center", gap: 8, color: THEME.accent, fontWeight: 700, cursor: "pointer" }}
        >
          Next / <span style={{ color: "#3B5DD9" }}>Generate Plan</span> <span style={{ fontSize: 20 }}>→</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- styles (JSX) ---------- */
const inputStyle = (width = 180) => ({
  width,
  background: THEME.inputBg,
  color: THEME.inputText,
  borderRadius: 10,
  border: `1px solid ${THEME.border}`,
  padding: "8px 12px",
  outline: "none",
  boxShadow: "inset 0 1px 2px rgba(0,0,0,0.12)",
});

const checkRowStyle = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  marginBottom: 10,
};
