// src/pages/SetupDiet.jsx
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
  activeChip: "#6F5936",    // สีของแท็บ Diet
  activeChip2: "#243252",   // สีของแท็บ Goals/Body ที่เคย active
  inputBg: "#EDE3D6",
  inputText: "#0B1A2D",
  border: "rgba(0,0,0,0.18)",
};

export default function SetupDiet() {
  const navigate = useNavigate();

  const [dietPref, setDietPref] = useState("");
  const [allergies, setAllergies] = useState("");
  const [spice, setSpice] = useState("");
  const [thaiRegion, setThaiRegion] = useState("");
  const [proteinPriority, setProteinPriority] = useState("");

  const goNext = () => navigate("/setup/budget"); // หน้าถัดไปตามสเต็ป Budget/Meals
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
      {/* สีตอนคลุมข้อความให้ชัด ไม่เป็นสีขาว */}
      <style>{`::selection{background:#C6D8FF;color:#0B1A2D}`}</style>

      <Header />

      <h3 style={{ marginTop: 24, color: THEME.text, fontSize: 22, fontWeight: 800 }}>
        Progress Stepper
      </h3>

      {/* Stepper */}
      <div style={{ display: "flex", gap: 10, marginTop: 12, marginBottom: 28 }}>
        {[
          { label: "Goals", active: false, color: THEME.activeChip2 },
          { label: "Body", active: false, color: THEME.activeChip2 },
          { label: "Activity", active: false, color: "#4A2E1E" },
          { label: "Diet", active: true, color: THEME.activeChip },
          { label: "Budget/Meals", active: false },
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
      <div style={cardStyle}>
        <h2 style={h2Style}>Your eating style.</h2>

        <FormRow label="Dietary preference">
          <Select
            value={dietPref}
            onChange={setDietPref}
            placeholder="Balanced / Keto / Vegan / etc."
            width={220}
          />
        </FormRow>

        <FormRow label="Allergies / avoid">
          <Input
            value={allergies}
            onChange={setAllergies}
            placeholder="e.g., peanuts, shellfish, lactose"
            width={220}
          />
        </FormRow>

        <FormRow label="Spice level">
          <Select
            value={spice}
            onChange={setSpice}
            placeholder="Mild / Medium / Hot"
            width={220}
          />
        </FormRow>

        <FormRow label="Thai regional preference">
          <Select
            value={thaiRegion}
            onChange={setThaiRegion}
            placeholder="Central / Isan / North / South"
            width={220}
          />
        </FormRow>

        <FormRow label="Protein priority">
          <Select
            value={proteinPriority}
            onChange={setProteinPriority}
            placeholder="High / Medium / Low"
            width={220}
          />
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
          onClick={() => navigate("/activity")}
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
          onClick={() => navigate("/budget")}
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

/* ---------- Reusable JSX bits ---------- */
const cardStyle = {
  width: 700,
  background: THEME.card,
  borderRadius: 12,
  boxShadow: "0 2px 6px rgba(0,0,0,0.18)",
  border: `1px solid ${THEME.border}`,
  padding: "30px 36px 34px",
  textAlign: "left",
};

const h2Style = {
  color: THEME.text,
  fontSize: 22,
  fontWeight: 800,
  marginBottom: 22,
};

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

function Input({ value, onChange, placeholder, width = 180 }) {
  return (
    <input
      type="text"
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

function Select({ value, onChange, placeholder, width = 180 }) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder || "Select"}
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
