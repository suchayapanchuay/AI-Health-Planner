// src/pages/SetupBudgetMeals.jsx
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
  activeChip: "#22335B",     // Budget/Meals tab (น้ำเงินเข้ม)
  inputBg: "#EDE3D6",
  inputText: "#0B1A2D",
  border: "rgba(0,0,0,0.18)",
};

export default function SetupBudgetMeals() {
  const navigate = useNavigate();

  const [budget, setBudget] = useState("");
  const [mealsPerDay, setMealsPerDay] = useState("");
  const [snackPolicy, setSnackPolicy] = useState("");
  const [eatOutRatio, setEatOutRatio] = useState("");

  const goNext = () => navigate("/setup/health");
  const goHome = () => navigate("/");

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
      {/* selection color */}
      <style>{`::selection{background:#C6D8FF;color:#0B1A2D}`}</style>

      <Header />

      <h3 style={{ marginTop: 24, color: THEME.text, fontSize: 22, fontWeight: 800 }}>
        Progress Stepper
      </h3>

      {/* Stepper */}
      <div style={{ display: "flex", gap: 10, marginTop: 12, marginBottom: 28 }}>
        {[
          { label: "Goals", active: false, color: "#6F5936" },
          { label: "Body", active: false, color: "#243252" },
          { label: "Activity", active: false, color: "#4A2E1E" },
          { label: "Diet", active: false, color: "#6F5936" },
          { label: "Budget/Meals", active: true, color: THEME.activeChip },
          { label: "Health/Safety", active: false },
          { label: "Review", active: false },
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
          width: 700,
          background: THEME.card,
          borderRadius: 12,
          boxShadow: "0 2px 6px rgba(0,0,0,0.18)",
          border: `1px solid ${THEME.border}`,
          padding: "30px 36px 34px",
          textAlign: "left",
        }}
      >
        <h2 style={{ color: THEME.text, fontSize: 22, fontWeight: 800, marginBottom: 22 }}>
          Budget & daily meals.
        </h2>

        <FormRow label="Daily budget">
          <NumberInput value={budget} onChange={setBudget} placeholder="200" width={160} />
          <span style={{ marginLeft: 12, color: THEME.muted, fontWeight: 600 }}>THB</span>
        </FormRow>

        <FormRow label="Meals per day">
          <Select value={mealsPerDay} onChange={setMealsPerDay} width={160}>
            <option value="">Select…</option>
            {[2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Select>
        </FormRow>

        <FormRow label="Snack policy">
          <Select value={snackPolicy} onChange={setSnackPolicy} width={200}>
            <option value="">Select…</option>
            <option>None</option>
            <option>Light snack (1/day)</option>
            <option>Allow 2/day</option>
            <option>Flexible</option>
          </Select>
        </FormRow>

        <FormRow label="Eat out vs home">
          <Select value={eatOutRatio} onChange={setEatOutRatio} width={240}>
            <option value="">Select…</option>
            <option>Mostly home-cooked</option>
            <option>Balanced (50/50)</option>
            <option>Mostly eat out</option>
            <option>Office canteen</option>
          </Select>
        </FormRow>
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
          onClick={() => navigate("/diet")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            color: THEME.accent,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <span style={{ fontSize: 20 }}>←</span> Back
        </div>

        <div
          onClick={() => navigate("/safety")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            color: THEME.accent,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Next / <span style={{ color: "#3B5DD9" }}>Generate Plan</span>{" "}
          <span style={{ fontSize: 20 }}>→</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Reusable bits ---------- */
function FormRow({ label, children }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "260px 1fr",
        alignItems: "center",
        gap: 16,
        marginBottom: 16,
      }}
    >
      <div style={{ color: THEME.text, fontWeight: 600 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center" }}>{children}</div>
    </div>
  );
}

function NumberInput({ value, onChange, placeholder, width = 160 }) {
  return (
    <input
      type="number"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        width,
        background: THEME.inputBg,
        color: THEME.inputText,
        borderRadius: 10,
        border: `1px solid ${THEME.border}`,
        padding: "8px 12px",
        outline: "none",
        boxShadow: "inset 0 1px 2px rgba(0,0,0,0.12)",
      }}
    />
  );
}

function Select({ value, onChange, children, width = 180 }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        width,
        background: THEME.inputBg,
        color: THEME.inputText,
        borderRadius: 10,
        border: `1px solid ${THEME.border}`,
        padding: "8px 12px",
        outline: "none",
        boxShadow: "inset 0 1px 2px rgba(0,0,0,0.12)",
        appearance: "none",
        backgroundImage:
          "linear-gradient(45deg, transparent 50%, #3a4a5e 50%), linear-gradient(135deg, #3a4a5e 50%, transparent 50%)",
        backgroundPosition: "calc(100% - 18px) 50%, calc(100% - 12px) 50%",
        backgroundSize: "6px 6px, 6px 6px",
        backgroundRepeat: "no-repeat",
      }}
    >
      {children}
    </select>
  );
}
