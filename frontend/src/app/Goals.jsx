// src/app/SetupGoals.jsx
import React, { useEffect, useState } from "react";
import Header from "./Header";
import { useNavigate } from "react-router-dom";
import { api, loadToken, saveToken } from "./api"; 
// --- ในไฟล์ api.js ควรมี wrapper แบบนี้ด้วย ---
// export const api = {
//   health: () => request("/health"),
//   startAnonSession: () => request("/session/anon", { method: "POST" }),
//   saveGoals: (payload, token) => request("/onboarding/goals", { method: "POST", body: payload, token }),
// };
// หมายเหตุ: ถ้ายังไม่มี endpoint /onboarding/goals ฝั่ง FastAPI
// ให้สร้างตามนี้:
// @app.post("/onboarding/goals")
// def save_goals(item: GoalsIn, user=Depends(auth_optional)): 
//     # บันทึกลง DB/Session แล้ว return {"ok": True}

const THEME = {
  bg: "#FAF7F2",
  card: "#FFFFFF",
  text: "#0B1A2D",
  accent: "#1F3A93",
  secondary: "#5C2C18",
  border: "rgba(0,0,0,0.12)",
  inputBg: "#F1E8DC",
  inputText: "#000000",
  selectionBg: "#C6D8FF",
  selectionText: "#0B1A2D",
};

export default function SetupGoals() {
  const navigate = useNavigate();
  const [goal, setGoal] = useState("");
  const [kgPerWeek, setKgPerWeek] = useState("");
  const [motivation, setMotivation] = useState("");

  // states สำหรับการเชื่อมต่อ/บันทึก
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  // เตรียม session token ให้พร้อมใช้งาน
  useEffect(() => {
    (async () => {
      try {
        let token = loadToken?.();
        if (!token) {
          const { token: t } = await api.startAnonSession();
          saveToken?.(t);
        }
      } catch (e) {
        // ไม่ต้องบล็อกการใช้งานหน้า แค่แสดงข้อความไว้
        setStatusMsg("Cannot start session: " + (e?.message || "unknown error"));
      }
    })();
  }, []);

  const validate = () => {
    if (!goal) return "Please select a goal.";
    if ((goal === "Lose weight" || goal === "Gain muscle") && !kgPerWeek) {
      return "Please enter kg/week for your goal.";
    }
    if ((goal === "Lose weight" || goal === "Gain muscle") && Number(kgPerWeek) <= 0) {
      return "kg/week must be greater than 0.";
    }
    return "";
  };

  const handleNext = async () => {
    const err = validate();
    if (err) {
      setStatusMsg(err);
      return;
    }
    setSaving(true);
    setStatusMsg("Saving your goal...");

    try {
      const token = loadToken?.();
      const payload = {
        goal,                       // "Lose weight" | "Maintain weight" | "Gain muscle"
        kg_per_week: kgPerWeek ? Number(kgPerWeek) : null,
        motivation: motivation || null,
      };
      await api.saveGoals(payload, token);
      setStatusMsg("Saved. Redirecting...");
      const handleNext = async () => {
  const err = validate();
  if (err) {
    setStatusMsg(err);
    return;
  }
  setSaving(true);
  setStatusMsg("Saving your goal...");

  try {
    const token = loadToken?.();
    const payload = {
      goal,                       // "Lose weight" | "Maintain weight" | "Gain muscle"
      kg_per_week: kgPerWeek ? Number(kgPerWeek) : null,
      motivation: motivation || null,
    };

    await api.saveGoals(payload, token);
    localStorage.setItem(
      "onboarding_goals",
      JSON.stringify({
        goal,
        kg_per_week: kgPerWeek ? Number(kgPerWeek) : null,
        motivation: motivation || null,
      })
    );
    setStatusMsg("Saved. Redirecting...");
    navigate("/body");
  } catch (e) {
    setStatusMsg("Save failed: " + (e?.message || "unknown error"));
  } finally {
    setSaving(false);
  }
};

      navigate("/body"); // ปรับเส้นทางตาม route ของโปรเจกต์คุณ
    } catch (e) {
      setStatusMsg("Save failed: " + (e?.message || "unknown error"));
    } finally {
      setSaving(false);
    }
  };

  const handleBackHome = () => {
    navigate("/");
  };

  return (
    <div
      style={{
        background: THEME.bg,
        width: "1440px",
        height: "1024px",
        margin: "0 auto",
        fontFamily: "Inter, system-ui",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <style>
        {`::selection { background: ${THEME.selectionBg}; color: ${THEME.selectionText}; }`}
      </style>

      <Header />

      {/* Progress Stepper */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginTop: 60,
          marginBottom: 40,
          gap: 8,
        }}
      >
        {["Goals", "Body", "Activity", "Diet", "Budget/Meals", "Health/Safety", "Review"].map(
          (step, idx) => (
            <div
              key={idx}
              style={{
                background: step === "Goals" ? THEME.secondary : "#EAE3DA",
                color: step === "Goals" ? "white" : THEME.text,
                padding: "10px 28px",
                borderRadius: "20px",
                fontWeight: 600,
                fontSize: 16,
                boxShadow:
                  step === "Goals" ? "0 2px 4px rgba(0,0,0,0.15)" : "none",
              }}
            >
              {step}
            </div>
          )
        )}
      </div>

      {/* Main Card */}
      <div
        style={{
          background: THEME.card,
          borderRadius: 12,
          boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
          width: 520,
          padding: "40px 36px",
          textAlign: "left",
          position: "relative",
        }}
      >
        {/* สถานะการบันทึก/แจ้งเตือนสั้น ๆ */}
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
              maxWidth: 280,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
            title={statusMsg}
          >
            {statusMsg}
          </div>
        )}

        <h2
          style={{
            fontSize: 22,
            color: THEME.text,
            marginBottom: 24,
            fontWeight: 700,
          }}
        >
          What’s your goal?
        </h2>

        {/* Goal Options */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {["Lose weight", "Maintain weight", "Gain muscle"].map((label) => (
            <label key={label} style={{ color: THEME.text, fontSize: 16 }}>
              <input
                type="radio"
                name="goal"
                value={label}
                checked={goal === label}
                onChange={(e) => {
                  setGoal(e.target.value);
                  // รีเซ็ต kg/week เมื่อเปลี่ยนเป็น Maintain
                  if (e.target.value === "Maintain weight") setKgPerWeek("");
                }}
                style={{ marginRight: 10 }}
                disabled={saving}
              />
              {label}
              {(label === "Lose weight" || label === "Gain muscle") && (
                <>
                  {" "}
                  <input
                    type="number"
                    value={goal === label ? kgPerWeek : ""}
                    onChange={(e) => setKgPerWeek(e.target.value)}
                    placeholder="0.5"
                    min="0"
                    step="0.1"
                    style={{
                      width: 100,
                      marginLeft: 12,
                      borderRadius: 6,
                      border: `1px solid ${THEME.border}`,
                      background: THEME.inputBg,
                      color: THEME.inputText,
                      padding: "6px 10px",
                      outline: "none",
                    }}
                    disabled={goal !== label || saving}
                  />{" "}
                  kg/week
                </>
              )}
            </label>
          ))}
        </div>

        {/* Motivation */}
        <div style={{ marginTop: 28 }}>
          <label
            style={{
              display: "block",
              fontWeight: 600,
              marginBottom: 8,
              color: THEME.text,
            }}
          >
            Primary motivation
          </label>
          <input
            type="text"
            placeholder="e.g., Improve stamina, boost confidence"
            value={motivation}
            onChange={(e) => setMotivation(e.target.value)}
            style={{
              width: "100%",
              borderRadius: 6,
              border: `1px solid ${THEME.border}`,
              background: THEME.inputBg,
              color: THEME.inputText,
              padding: "8px 10px",
              outline: "none",
            }}
            disabled={saving}
          />
        </div>
      </div>

      {/* Navigation Buttons */}
      <div
        style={{
          width: "90%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "absolute",
          bottom: 40,
        }}
      >
        <div
          onClick={handleBackHome}
          style={{
            display: "flex",
            alignItems: "center",
            color: THEME.accent,
            fontSize: 16,
            cursor: "pointer",
            fontWeight: 600,
            opacity: saving ? 0.6 : 1,
            pointerEvents: saving ? "none" : "auto",
          }}
        >
          <span style={{ fontSize: 20, marginRight: 8 }}>←</span> Back to Home
        </div>

        <div
          onClick={saving ? undefined : handleNext}
          style={{
            display: "flex",
            alignItems: "center",
            color: THEME.accent,
            fontSize: 16,
            fontWeight: 600,
            cursor: saving ? "not-allowed" : "pointer",
            opacity: saving ? 0.6 : 1,
          }}
          title={saving ? "Saving..." : "Save and continue"}
        >
          {saving ? "Saving..." : "Next / "}
          {!saving && (
            <span style={{ fontWeight: 700, color: "#3B5DD9", marginLeft: 4 }}>
              Generate Plan
            </span>
          )}
          <span style={{ fontSize: 20, marginLeft: 8 }}>→</span>
        </div>
      </div>
    </div>
  );
}
