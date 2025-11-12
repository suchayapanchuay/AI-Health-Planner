// src/pages/SetupBudgetMeals.jsx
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
  activeChip: "#22335B",     // Budget/Meals tab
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
    if (!budget || Number(budget) <= 0) return "Daily budget must be greater than 0.";
    if (!mealsPerDay) return "Please select meals per day.";
    const m = Number(mealsPerDay);
    if (m < 2 || m > 6) return "Meals per day should be between 2–6.";
    return "";
  };

  const goNext = async () => {
    const err = validate();
    if (err) {
      setStatusMsg(err);
      return;
    }
    setSaving(true);
    setStatusMsg("Saving your budget & meal prefs...");

    try {
      const token = loadToken?.();
      const payload = {
        daily_budget_thb: Number(budget),
        meals_per_day: Number(mealsPerDay),
        snack_policy: snackPolicy || null,       // "None" | "Light snack (1/day)" | "Allow 2/day" | "Flexible"
        eat_out_ratio: eatOutRatio || null,      // ข้อความสรุปนิสัยทานข้าว
      };

      await api.saveBudgetMeals(payload, token); // ⬅️ POST /onboarding/budget_meals
      localStorage.setItem("onboarding_budget_meals", JSON.stringify({
        daily_budget_thb: Number(budget), meals_per_day: Number(mealsPerDay),
        snack_policy: snackPolicy, eat_out_ratio: eatOutRatio,
      }));

      setStatusMsg("Saved. Redirecting...");
      navigate("/safety");                 // ไปสเต็ปถัดไป
    } catch (e) {
      setStatusMsg("Save failed: " + (e?.message || "unknown error"));
    } finally {
      setSaving(false);
    }
  };

  const goBack = () => navigate("/diet");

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

      {/* bubble สถานะ */}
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
          <NumberInput value={budget} onChange={setBudget} placeholder="200" width={160} disabled={saving} />
          <span style={{ marginLeft: 12, color: THEME.muted, fontWeight: 600 }}>THB</span>
        </FormRow>

        <FormRow label="Meals per day">
          <NativeSelect value={mealsPerDay} onChange={setMealsPerDay} width={160} disabled={saving}>
            <option value="">Select…</option>
            {[2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </NativeSelect>
        </FormRow>

        <FormRow label="Snack policy">
          <NativeSelect value={snackPolicy} onChange={setSnackPolicy} width={200} disabled={saving}>
            <option value="">Select…</option>
            <option>None</option>
            <option>Light snack (1/day)</option>
            <option>Allow 2/day</option>
            <option>Flexible</option>
          </NativeSelect>
        </FormRow>

        <FormRow label="Eat out vs home">
          <NativeSelect value={eatOutRatio} onChange={setEatOutRatio} width={240} disabled={saving}>
            <option value="">Select…</option>
            <option>Mostly home-cooked</option>
            <option>Balanced (50/50)</option>
            <option>Mostly eat out</option>
            <option>Office canteen</option>
          </NativeSelect>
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

function NumberInput({ value, onChange, placeholder, width = 160, disabled }) {
  return (
    <input
      type="number"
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

function NativeSelect({ value, onChange, children, width = 180, disabled }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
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
