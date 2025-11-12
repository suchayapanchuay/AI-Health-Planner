// src/pages/SetupDiet.jsx
import React, { useEffect, useState } from "react";
import Header from "./Header";
import { useNavigate } from "react-router-dom";
import { api, loadToken, saveToken } from "./api";

const THEME = {
  bg: "#FAF7F2",
  card: "#FFFFFF",
  text: "#0B1A2D",
  muted: "#3A4A5E",
  accent: "#1F3A93",
  chipBg: "#EAE3DA",
  activeChip: "#6F5936",    // Diet tab
  activeChip2: "#243252",   // past active tabs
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

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  // เตรียม session token ถ้ายังไม่มี
  useEffect(() => {
    (async () => {
      try {
        let token = loadToken?.();
        if (!token) {
          const { token: t } = await api.startAnonSession();
          saveToken?.(t);
        }
      } catch (e) {
        setStatusMsg("Cannot start session: " + (e?.message || "unknown error"));
      }
    })();
  }, []);

  const validate = () => {
    // อย่างน้อยควรเลือก dietPref เพื่อให้คำนวณเมนูได้เหมาะสม
    if (!dietPref) return "Please select a dietary preference.";
    return "";
  };

  const goNext = async () => {
    const err = validate();
    if (err) {
      setStatusMsg(err);
      return;
    }
    setSaving(true);
    setStatusMsg("Saving your diet preferences...");

    try {
      const token = loadToken?.();
      const payload = {
        diet_preference: dietPref,           // "Balanced" | "Keto" | "Vegan" | ...
        allergies: allergies || null,        // ข้อความคั่นด้วย comma ได้
        spice_level: spice || null,          // "Mild" | "Medium" | "Hot"
        thai_region: thaiRegion || null,     // "Central" | "Isan" | "North" | "South"
        protein_priority: proteinPriority || null, // "High" | "Medium" | "Low"
      };

      await api.saveDiet(payload, token);    // ⬅️ POST /onboarding/diet
      localStorage.setItem("onboarding_diet", JSON.stringify({
        diet_preference: dietPref, allergies, spice_level: spice, thai_region: thaiRegion, protein_priority: proteinPriority,
      }));

      setStatusMsg("Saved. Redirecting...");
      navigate("/budget");             // ไปหน้าถัดไป (Budget/Meals)
    } catch (e) {
      setStatusMsg("Save failed: " + (e?.message || "unknown error"));
    } finally {
      setSaving(false);
    }
  };

  const goBack = () => navigate("/activity");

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
      {/* สีตอนคลุมข้อความให้ชัด */}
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

      {/* bubble สถานะด้านบนขวา */}
      {statusMsg && (
        <div
          style={{
            position: "fixed",
            top: 16,
            right: 16,
            fontSize: 12,
            fontWeight: 700,
            color: "#374151",
            background: "rgba(0,0,0,0.04)",
            border: `1px solid ${THEME.border}`,
            borderRadius: 999,
            padding: "6px 12px",
            maxWidth: 360,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
          title={statusMsg}
        >
          {statusMsg}
        </div>
      )}

      {/* Card */}
      <div style={cardStyle}>
        <h2 style={h2Style}>Your eating style.</h2>

        <FormRow label="Dietary preference">
          <Select
            value={dietPref}
            onChange={setDietPref}
            placeholder="Balanced / Keto / Vegan / etc."
            width={220}
            disabled={saving}
          />
        </FormRow>

        <FormRow label="Allergies / avoid">
          <Input
            value={allergies}
            onChange={setAllergies}
            placeholder="e.g., peanuts, shellfish, lactose"
            width={260}
            disabled={saving}
          />
        </FormRow>

        <FormRow label="Spice level">
          <Select
            value={spice}
            onChange={setSpice}
            placeholder="Mild / Medium / Hot"
            width={220}
            disabled={saving}
          />
        </FormRow>

        <FormRow label="Thai regional preference">
          <Select
            value={thaiRegion}
            onChange={setThaiRegion}
            placeholder="Central / Isan / North / South"
            width={260}
            disabled={saving}
          />
        </FormRow>

        <FormRow label="Protein priority">
          <Select
            value={proteinPriority}
            onChange={setProteinPriority}
            placeholder="High / Medium / Low"
            width={220}
            disabled={saving}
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
          opacity: saving ? 0.7 : 1,
          pointerEvents: saving ? "none" : "auto",
        }}
      >
        <div
          onClick={goBack}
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
          onClick={goNext}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            color: THEME.accent,
            fontWeight: 700,
            cursor: "pointer",
          }}
          title={saving ? "Saving..." : "Save and continue"}
        >
          {saving ? (
            "Saving..."
          ) : (
            <>
              Next / <span style={{ color: "#3B5DD9" }}>Generate Plan</span>{" "}
              <span style={{ fontSize: 20 }}>→</span>
            </>
          )}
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

function Input({ value, onChange, placeholder, width = 180, disabled }) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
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

function Select({ value, onChange, placeholder, width = 180, disabled }) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder || "Select"}
      disabled={disabled}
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
