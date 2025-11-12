// src/app/SetupActivity.jsx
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
  activeChip: "#4A2E1E",
  activeChip2: "#243252",
  inputBg: "#EDE3D6",
  inputText: "#0B1A2D",
  border: "rgba(0,0,0,0.18)",
};

export default function SetupActivity() {
  const navigate = useNavigate();

  const [activity, setActivity] = useState("");      // sedentary | light | moderate | very
  const [resistDays, setResistDays] = useState("");  // 0-7
  const [cardio, setCardio] = useState("");          // HIIT / LISS / Run ...
  const [workType, setWorkType] = useState("");      // Desk / Field
  const [wakeTime, setWakeTime] = useState("");      // 06:30

  const [workDays, setWorkDays] = useState("");      // 5
  const [workHours, setWorkHours] = useState("");    // 8
  const [mealBreakfast, setMealBreakfast] = useState(""); // 07:30
  const [mealLunch, setMealLunch] = useState("");         // 12:30
  const [mealDinner, setMealDinner] = useState("");       // 18:30
  const [timeMorning, setTimeMorning] = useState("");     // None / 30m / 60m
  const [timeNoon, setTimeNoon] = useState("");
  const [timeEvening, setTimeEvening] = useState("");
  const [preferredType, setPreferredType] = useState(""); // Weights / Running / Yoga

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
    if (!activity) return "Please select activity level.";
    if (resistDays !== "" && (Number(resistDays) < 0 || Number(resistDays) > 7))
      return "Resistance training days must be 0–7.";
    if (workDays !== "" && (Number(workDays) < 0 || Number(workDays) > 7))
      return "Work days must be 0–7.";
    if (workHours !== "" && (Number(workHours) < 0 || Number(workHours) > 24))
      return "Work hours must be 0–24.";
    return "";
  };

  const goNext = async () => {
    const err = validate();
    if (err) {
      setStatusMsg(err);
      return;
    }
    setSaving(true);
    setStatusMsg("Saving your activity...");

    try {
      const token = loadToken?.();
      const payload = {
        activity_level: activity,              // sedentary | light | moderate | very
        resistance_days_per_week: resistDays ? Number(resistDays) : null,
        cardio_preference: cardio || null,
        work_type: workType || null,
        wake_time: wakeTime || null,

        work_days_per_week: workDays ? Number(workDays) : null,
        work_hours_per_day: workHours ? Number(workHours) : null,
        meal_times: {
          breakfast: mealBreakfast || null,
          lunch: mealLunch || null,
          dinner: mealDinner || null,
        },
        available_time: {
          morning: timeMorning || null,
          noon: timeNoon || null,
          evening: timeEvening || null,
        },
        preferred_exercise_type: preferredType || null,
      };

      await api.saveActivity(payload, token); // ⬅️ บันทึกไป backend
      localStorage.setItem("onboarding_activity", JSON.stringify({
        activity, resist_days: resistDays, cardio, work_type: workType, wake_time: wakeTime,
        work_days: workDays, work_hours: workHours,
        meal_breakfast: mealBreakfast, meal_lunch: mealLunch, meal_dinner: mealDinner,
        time_morning: timeMorning, time_noon: timeNoon, time_evening: timeEvening,
        preferred_type: preferredType,
      }));

      setStatusMsg("Saved. Redirecting...");
      navigate("/diet");                // ไปหน้าถัดไป
    } catch (e) {
      setStatusMsg("Save failed: " + (e?.message || "unknown error"));
    } finally {
      setSaving(false);
    }
  };

  const goBack = () => navigate("/body");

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
      <div style={{ display: "flex", gap: 10, marginTop: 12, marginBottom: 24 }}>
        {[
          { label: "Goals", active: false, color: THEME.activeChip2 },
          { label: "Body", active: false, color: THEME.activeChip2 },
          { label: "Activity", active: true, color: THEME.activeChip },
          { label: "Diet", active: false },
          { label: "Budget/Meals", active: false },
          { label: "Health/Safety", active: false },
          { label: "Review", active: false },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              background: s.active ? s.color || THEME.activeChip : THEME.chipBg,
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

      {/* สถานะมุมขวาบนของการ์ด */}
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

      {/* Two Columns */}
      <div style={{ width: 980, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Left Card */}
        <div style={cardStyle}>
          <h2 style={h2Style}>Tell us about your daily routine.</h2>

          {/* Activity Level */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 18 }}>
            {[
              { key: "sedentary", label: (<><b>Sedentary</b> Desk job, little exercise</>) },
              { key: "light", label: (<><b>Lightly active</b> Light exercise 1–3 days/week</>) },
              { key: "moderate", label: (<><b>Moderately active</b> Exercise 3–5 days/week</>) },
              { key: "very", label: (<><b>Very active</b> Hard exercise 6–7 days/week</>) },
            ].map((opt) => (
              <label key={opt.key} style={{ display: "flex", alignItems: "center", gap: 10, color: THEME.text }}>
                <input
                  type="radio"
                  name="activity"
                  value={opt.key}
                  checked={activity === opt.key}
                  onChange={(e) => setActivity(e.target.value)}
                  style={{ accentColor: "#1F3A93" }}
                  disabled={saving}
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>

          <FormRow label="Weekly resistance training days">
            <Select value={resistDays} onChange={setResistDays} placeholder="0-7" disabled={saving} />
            <span style={{ color: THEME.muted, marginLeft: 8 }}>days/week</span>
          </FormRow>
          <FormRow label="Cardio preference">
            <Select value={cardio} onChange={setCardio} placeholder="e.g., HIIT" disabled={saving} />
          </FormRow>
          <FormRow label="Type of Work">
            <Select value={workType} onChange={setWorkType} placeholder="Desk / Field" disabled={saving} />
          </FormRow>
          <FormRow label="Wake-up Time">
            <Select value={wakeTime} onChange={setWakeTime} placeholder="06:30" disabled={saving} />
          </FormRow>
        </div>

        {/* Right Card */}
        <div style={cardStyle}>
          <div style={{ color: THEME.text, marginBottom: 14, lineHeight: 1.6 }}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>
              How many days per week do you usually work?
            </div>
            <Select value={workDays} onChange={setWorkDays} placeholder="5 days" disabled={saving} />
          </div>

          <div style={{ color: THEME.text, marginBottom: 14, lineHeight: 1.6 }}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>
              How many hours per day do you work?
            </div>
            <Select value={workHours} onChange={setWorkHours} placeholder="8 hrs" disabled={saving} />
          </div>

          <div style={{ color: THEME.text, marginBottom: 16 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Meal Timing</div>
            <FormRowCompact label="Breakfast">
              <Select value={mealBreakfast} onChange={setMealBreakfast} placeholder="07:30" disabled={saving} />
            </FormRowCompact>
            <FormRowCompact label="Lunch">
              <Select value={mealLunch} onChange={setMealLunch} placeholder="12:30" disabled={saving} />
            </FormRowCompact>
            <FormRowCompact label="Dinner">
              <Select value={mealDinner} onChange={setMealDinner} placeholder="18:30" disabled={saving} />
            </FormRowCompact>
          </div>

          <div style={{ color: THEME.text, marginBottom: 16 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Available Time for Exercise</div>
            <FormRowCompact label="Morning">
              <Select value={timeMorning} onChange={setTimeMorning} placeholder="None / 30m / 60m" disabled={saving} />
            </FormRowCompact>
            <FormRowCompact label="Noon">
              <Select value={timeNoon} onChange={setTimeNoon} placeholder="None / 30m / 60m" disabled={saving} />
            </FormRowCompact>
            <FormRowCompact label="Evening">
              <Select value={timeEvening} onChange={setTimeEvening} placeholder="None / 30m / 60m" disabled={saving} />
            </FormRowCompact>
          </div>

          <FormRow label="Preferred Exercise Type">
            <Select
              value={preferredType}
              onChange={setPreferredType}
              placeholder="Weights / Running / Yoga"
              disabled={saving}
            />
          </FormRow>

          <p style={{ color: THEME.muted, marginTop: 8 }}>
            We'll build your health plan based on your work hours, meal times, and exercise schedule — so your plan truly fits your life.
          </p>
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
          onClick={goBack}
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

/* ---------- Reusable Bits ---------- */
const cardStyle = {
  background: THEME.card,
  borderRadius: 12,
  boxShadow: "0 2px 6px rgba(0,0,0,0.18)",
  border: `1px solid ${THEME.border}`,
  padding: "22px 26px 26px",
};

const h2Style = {
  color: THEME.text,
  fontSize: 20,
  fontWeight: 800,
  marginBottom: 12,
};

function FormRow({ label, children }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "220px 1fr",
        alignItems: "center",
        gap: 12,
        marginBottom: 12,
      }}
    >
      <div style={{ color: THEME.text, fontWeight: 600 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center" }}>{children}</div>
    </div>
  );
}

function FormRowCompact({ label, children }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "140px 1fr",
        alignItems: "center",
        gap: 12,
        marginBottom: 8,
      }}
    >
      <div style={{ color: THEME.text }}>{label}</div>
      <div>{children}</div>
    </div>
  );
}

function Select({ value, onChange, placeholder, disabled }) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder || "Select"}
      disabled={disabled}
      style={{
        width: 160,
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
