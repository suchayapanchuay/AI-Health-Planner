// src/app/SetupBody.jsx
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
  activeStepBg: "#243252",
  chipBg: "#EAE3DA",
  inputBg: "#F1E8DC",
  inputText: "#0B1A2D",
  border: "rgba(0,0,0,0.18)",
};

export default function SetupBody() {
  const navigate = useNavigate();
  const [sex, setSex] = useState("");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [goalWeight, setGoalWeight] = useState("");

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
    if (!sex) return "Please select sex.";
    if (!age || Number(age) <= 0) return "Age must be greater than 0.";
    if (!height || Number(height) <= 0) return "Height must be greater than 0.";
    if (!weight || Number(weight) <= 0) return "Weight must be greater than 0.";
    if (goalWeight && Number(goalWeight) <= 0) return "Goal weight must be greater than 0.";
    return "";
  };

  const goNext = async () => {
    const err = validate();
    if (err) {
      setStatusMsg(err);
      return;
    }
    setSaving(true);
    setStatusMsg("Saving your body profile...");

    try {
      const token = loadToken?.();
      const payload = {
        sex,                                  // "male" | "female" | "na"
        age: Number(age),
        height_cm: Number(height),
        weight_kg: Number(weight),
        goal_weight_kg: goalWeight ? Number(goalWeight) : null,
      };
      await api.saveBody(payload, token);     // ⬅️ เรียก backend
      localStorage.setItem("onboarding_body", JSON.stringify({
        sex, age, height_cm: height, weight_kg: weight, goal_weight_kg: goalWeight,
      }));

      setStatusMsg("Saved. Redirecting...");
      navigate("/activity");            // ไปหน้าถัดไป (ปรับตาม route คุณ)
    } catch (e) {
      setStatusMsg("Save failed: " + (e?.message || "unknown error"));
    } finally {
      setSaving(false);
    }
  };

  const goBackGoal = () => navigate("/goal");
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
      {/* Custom selection color */}
      <style>{`::selection{background:#C6D8FF;color:#0B1A2D}`}</style>

      <Header />

      {/* Progress Title */}
      <h3 style={{ marginTop: 24, color: THEME.text, fontSize: 22, fontWeight: 800 }}>Progress Stepper</h3>

      {/* Stepper */}
      <div style={{ display: "flex", gap: 10, marginTop: 12, marginBottom: 28 }}>
        {[
          { label: "Goals", active: false },
          { label: "Body", active: true },
          { label: "Activity", active: false },
          { label: "Diet", active: false },
          { label: "Budget/Meals", active: false },
          { label: "Health/Safety", active: false },
          { label: "Review", active: false },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              background: s.active ? THEME.activeStepBg : THEME.chipBg,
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
          padding: "28px 36px 36px",
          textAlign: "left",
          position: "relative",
        }}
      >
        {/* status bubble */}
        {statusMsg && (
          <div
            style={{
              position: "absolute",
              top: 12,
              right: 16,
              fontSize: 12,
              fontWeight: 700,
              color: "#374151",
              background: "rgba(0,0,0,0.04)",
              border: `1px solid ${THEME.border}`,
              borderRadius: 999,
              padding: "4px 10px",
              maxWidth: 320,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
            title={statusMsg}
          >
            {statusMsg}
          </div>
        )}

        <h2 style={{ color: THEME.text, fontSize: 22, fontWeight: 800, marginBottom: 6 }}>
          Tell us about your body
        </h2>
        <p style={{ color: THEME.muted, marginBottom: 22 }}>
          This helps us estimate your daily calories and goals.
        </p>

        {/* Form grid */}
        <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", rowGap: 14, columnGap: 14 }}>
          {/* Sex */}
          <div style={{ color: THEME.text, fontWeight: 600, paddingTop: 4 }}>Sex</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, color: THEME.text }}>
            {[
              { label: "Male", value: "male" },
              { label: "Female", value: "female" },
              { label: "Prefer not to say", value: "na" },
            ].map((opt) => (
              <label key={opt.value} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input
                  type="radio"
                  name="sex"
                  value={opt.value}
                  checked={sex === opt.value}
                  onChange={(e) => setSex(e.target.value)}
                  style={{ accentColor: "#1F3A93" }}
                  disabled={saving}
                />
                {opt.label}
              </label>
            ))}
          </div>

          {/* Age */}
          <div style={{ color: THEME.text, fontWeight: 600, paddingTop: 8 }}>Age</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="25"
              style={inputStyle}
              disabled={saving}
              min="1"
            />
            <span style={{ color: THEME.muted }}>years</span>
          </div>

          {/* Height */}
          <div style={{ color: THEME.text, fontWeight: 600, paddingTop: 8 }}>Height</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input
              type="number"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              placeholder="170"
              style={inputStyle}
              disabled={saving}
              min="1"
            />
            <span style={{ color: THEME.muted }}>cm.</span>
          </div>

          {/* Weight */}
          <div style={{ color: THEME.text, fontWeight: 600, paddingTop: 8 }}>Weight</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input
              type="number"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="65"
              style={inputStyle}
              disabled={saving}
              min="1"
            />
            <span style={{ color: THEME.muted }}>kg.</span>
          </div>

          {/* Goal weight */}
          <div style={{ color: THEME.text, fontWeight: 600, paddingTop: 8 }}>Goal weight</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input
              type="number"
              value={goalWeight}
              onChange={(e) => setGoalWeight(e.target.value)}
              placeholder="60"
              style={inputStyle}
              disabled={saving}
              min="1"
            />
            <span style={{ color: THEME.muted }}>kg.</span>
          </div>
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
          opacity: saving ? 0.7 : 1,
          pointerEvents: saving ? "none" : "auto",
        }}
      >
        <div
          onClick={goBackGoal}
          style={{ display: "flex", alignItems: "center", gap: 8, color: THEME.accent, fontWeight: 700, cursor: "pointer" }}
        >
          <span style={{ fontSize: 20 }}>←</span> Back
        </div>

        <div
          onClick={goNext}
          style={{ display: "flex", alignItems: "center", gap: 8, color: THEME.accent, fontWeight: 700, cursor: "pointer" }}
          title={saving ? "Saving..." : "Save and continue"}
        >
          {saving ? "Saving..." : <>Next / <span style={{ color: "#3B5DD9" }}>Generate Plan</span> <span style={{ fontSize: 20 }}>→</span></>}
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  width: 140,
  background: THEME.inputBg,
  color: THEME.inputText,
  borderRadius: 10,
  border: `1px solid ${THEME.border}`,
  padding: "8px 12px",
  outline: "none",
  boxShadow: "inset 0 1px 2px rgba(0,0,0,0.12)",
};
